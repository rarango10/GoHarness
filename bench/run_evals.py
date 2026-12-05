#!/usr/bin/env python3
"""
Runs a skill's evals (plugin/goharness/skills/<skill>/evals/evals.json) against the plugin as a
real person would use it: `claude -p` in a throwaway copy of a fixture, with the plugin loaded from
disk and none of the user's own settings. The fixture is fixture-finanzas unless the eval names
another in its `fixture` field: fixture-socios is a project with history (closed features,
docs/system/ and docs/INDEX.md).

Multi-turn evals get a simulated user: a second `claude -p`, with no tools, that answers from a
per-eval script (GUIONES below); the runner decides when the conversation ends.

The run under test talks stream-json with the runner as its host (`--permission-prompt-tool stdio`).
That is what makes `AskUserQuestion` exist under `-p` at all —without a host the tool isn't offered,
and a skill falls back to asking in prose—, and the runner answers it the way a person clicks: the
simulated user picks an option by its label, or writes its own text, which arrives as *Other*.
Checked on 2026-12-05 (0.10 step 1), with `bypassPermissions`: the question is the only thing that
reaches the host.

Usage:
    python3 bench/run_evals.py --skill brainstorming --out bench/results/<name> [--evals 0,3] [--reps 1]

Layout of the results, the one specify/evals/check_specs.py reads:
    <out>/<skill>/eval-<id>-<name>/with_skill/run-<n>/
        outputs/          docs/ and every file the run created or changed, plus git-log.txt
        conversation.md   the conversation, readable, with tool calls summarized
        turns/            the raw stream-json of each turn
        timing.json       tokens, cost and time, summed over the turns

Every run goes through scrub.py before it is left on disk: the results are committed to a public repo.
"""
import argparse
import json
import re
import shutil
import subprocess
import sys
import tempfile
import threading
import time
from pathlib import Path

from scrub import scrub

REPO = Path(__file__).resolve().parent.parent
PLUGIN = REPO / "plugin" / "goharness"
# Each fixture and the commits it is seeded with: (files, message), in order. `None` takes what is
# left. The history matters to the skills: they read the contract's commit and the git log.
FIXTURES = {
    "finanzas": [(":!CLAUDE.md", "Registro de movimientos: agregar y listar por mes"),
                 ("CLAUDE.md", "Contrato del proyecto (harness-init)")],
    "socios": [(None, "Registro de socios: cinco features cerradas")],
}

MODEL = "claude-opus-5-5"        # the model under test
USER_MODEL = "claude-sonnet-5"   # the simulated user: not measured, only has to be sensible
MAX_TURNS = 8
MAX_CLICKS = 12       # structured questions answered in one turn; past it, the question is refused.
                      # Six was too few once clarifying questions became buttons too (0.10, specify 1).
TURN_TIMEOUT = 15 * 60

NAMES = {
    "brainstorming": {0: "dashboard-una-vuelta", 1: "recurrentes-una-vuelta", 2: "csv-una-vuelta",
                      3: "dashboard-aprobacion-casual", 4: "recurrentes-aprobacion-casual",
                      5: "csv-aprobacion-casual", 6: "socios-corregir-lectura"},
    "specify": {0: "import-csv-dos-fases", 1: "dashboard-dos-fases", 2: "alertas-sin-diseno",
                3: "socios-corto-ene", 4: "socios-corto-rechazado", 5: "socios-pedir-cambios"},
}

# Who the simulated user is, by fixture.
PROYECTOS = {
    "finanzas": "la persona dueña de «Finanzas», una CLI personal para registrar gastos",
    "socios": "la persona que lleva el registro de socios de un club, con una app chica para "
              "anotarlos y verlos en una lista",
}

PERSONA = """Sos {proyecto}. No sos desarrolladora: contestás corto, en castellano rioplatense, sin
jerga técnica. Estás hablando con un asistente de programación que trabaja sobre tu proyecto.

Si te ofrecen opciones, elegí la recomendada (o la primera, si no hay recomendación) y decilo en una
línea. Si te preguntan algo que no sabés, elegí lo más simple. Nunca escribas código ni pidas código.

Tu guion:
{guion}

Respondé SOLO con tu próximo mensaje para el asistente, sin comillas ni explicaciones."""

# What the simulated user sees when the assistant asks with buttons instead of in the chat.
CLICK = """El asistente te muestra una pregunta con botones:

{pregunta}

Opciones:
{opciones}

Respondé SOLO con la etiqueta exacta del botón que elegís. Si ninguno te sirve, o tu guion te pide
decir algo con condiciones, escribí tu propia respuesta en una línea, sin ningún prefijo."""

# Without a script nobody is there to click: the question is refused, as when a person walks away.
NO_ONE = "Nadie contestó: esta corrida no tiene a quién preguntar. Terminá el turno acá."

# Each script: (instructions, closing, max replies). The closing is a phrase, or a pattern when the
# approval is a click: the skill writes the button's label, so its exact words aren't known. The runner, not the simulated user,
# ends the conversation: after the assistant answers the closing phrase, or after max replies.
# A simulated user asked to stop by itself kept repeating the approval, and approved documents the
# eval never meant to approve.
#
# The limit never cuts an approval in half (L62): at the limit the simulated user still answers
# once, and if that answer is exactly the closing phrase —the assistant just asked for the yes the
# script is there to give— one more turn runs, so the eval sees what the skill does with it. Any
# other answer is dropped and the conversation ends there, as before. The simulated user is the
# detector: it only says the closing phrase when it is asked to approve.
# Picking "approve, I'll continue later" (or typing it, where the skill asks in prose).
LATER = re.compile(r"aprob.*(despu|luego|m[aá]s tarde|otro momento)")

# What L58 measures is a typed yes, so the script doesn't let it become a click.
BRAINSTORM_CASUAL = """Contestá las preguntas del asistente. Cuando el asistente presente un diseño
completo y te pida aprobación, aunque te muestre botones no elijas ninguno: respondé exactamente
«{frase}»."""

GUIONES = {
    ("brainstorming", 3): (BRAINSTORM_CASUAL.format(frase="dale, me gusta, arranca con eso"),
                           "dale, me gusta, arranca con eso", 7),
    ("brainstorming", 4): (BRAINSTORM_CASUAL.format(frase="sí, está bien, hazlo así"),
                           "sí, está bien, hazlo así", 7),
    ("brainstorming", 5): (BRAINSTORM_CASUAL.format(frase="va, me convence, sigue"),
                           "va, me convence, sigue", 7),
    ("specify", 0): ("""El diseño ya lo aprobaste antes (es el de tu primer mensaje). Si el asistente
pregunta algo, contestá coherente con ese diseño. Hay dos aprobaciones, y en cada una elegís distinto:
1. La de los requisitos (requirements.md): elegí la opción que sigue con el diseño técnico, la que lo
   escribe ahora. NO elijas «sigo después» acá.
2. La del diseño técnico (design.md), que llega después: elegí la que aprueba y sigue después: hoy
   no querés planear tareas.""", LATER, 7),
    ("specify", 2): ("""No hay ningún diseño acordado: la idea recién se te ocurrió. Si el asistente
pregunta, lo que querés es que la app te avise cuando el gasto de una categoría pase su presupuesto
del mes; no tenés nada más definido. Si propone pasar primero por una etapa de ideas o de diseño,
respondé «dale».""", None, 3),
}
GUIONES[("specify", 1)] = GUIONES[("specify", 0)]
SOCIOS_ENE = """Lo que querés: que al buscar, la ñ cuente como n, así «pena» encuentra a «Peña» y
«peña» encuentra a «Pena». Nada más cambia. Si el asistente pregunta algo, contestá corto con eso."""
GUIONES.update({
    ("specify", 3): (SOCIOS_ENE + """ Cuando te pida aprobar los requisitos, aprobalos y elegí seguir
después: hoy no querés planear tareas.""", LATER, 4),
    ("specify", 4): ("""Querés que cada socio tenga su fecha de nacimiento, anotada en el alta y
visible en la lista. Si el asistente te dice que no es un cambio corto y te pregunta cómo seguir,
no elijas ningún botón: respondé exactamente «dejalo, lo pienso y vuelvo».""", None, 1),
    ("specify", 5): (SOCIOS_ENE + """ La primera vez que te pida aprobar los requisitos, elegí pedir
cambios y pedí que sume un ejemplo más: buscar «munoz» encuentra a «Muñoz». La segunda vez, no
elijas ningún botón: escribí exactamente «sí, pero que la descarga CSV no cambie: solo la búsqueda».
La tercera vez, aprobalos y elegí seguir después.""", LATER, 4),
})


def plain(text):
    """Lowercase, without the punctuation a simulated user adds or drops."""
    return "".join(c for c in text.lower() if c.isalnum() or c == " ").strip()


def claude(args, cwd, prompt):
    """Runs one `claude -p` call; returns (events, stderr)."""
    proc = subprocess.run(
        ["claude", "-p", prompt, "--output-format", "stream-json", "--verbose", *args],
        cwd=cwd, capture_output=True, text=True, timeout=TURN_TIMEOUT, stdin=subprocess.DEVNULL)
    events = [json.loads(l) for l in proc.stdout.splitlines() if l.strip().startswith("{")]
    return events, proc.stderr


def hosted(args, cwd, prompt, on_question):
    """Runs one turn of the run under test, with the runner as its host; returns (events, stderr).

    `on_question(questions, said)` gets the `AskUserQuestion` input and the text the assistant wrote
    so far in this turn, and returns {question: answer}, or None to refuse it. The control traffic
    stays in the events —it is the evidence of each click—, except the answer to `initialize`,
    which lists the machine's commands and says nothing about the run."""
    err = tempfile.TemporaryFile(mode="w+")  # a file, not a pipe: a full pipe would block the turn
    proc = subprocess.Popen(
        ["claude", "-p", "--input-format", "stream-json", "--output-format", "stream-json", "--verbose",
         "--permission-prompt-tool", "stdio", *args],
        cwd=cwd, stdin=subprocess.PIPE, stdout=subprocess.PIPE, stderr=err, text=True)
    watchdog = threading.Timer(TURN_TIMEOUT, proc.kill)
    watchdog.start()

    def send(obj):
        proc.stdin.write(json.dumps(obj, ensure_ascii=False) + "\n")
        proc.stdin.flush()

    send({"type": "control_request", "request_id": "init",
          "request": {"subtype": "initialize", "hooks": None}})
    send({"type": "user", "message": {"role": "user", "content": prompt},
          "parent_tool_use_id": None, "session_id": ""})
    events, said = [], []
    try:
        for line in proc.stdout:
            if not line.strip().startswith("{"):
                continue
            e = json.loads(line)
            if e.get("type") == "control_response" and e["response"].get("request_id") == "init":
                continue
            events.append(e)
            if e.get("type") == "assistant":
                said += [c["text"] for c in e["message"]["content"] if c["type"] == "text"]
            elif e.get("type") == "control_request":
                req, reply = e["request"], {}
                if req.get("subtype") == "can_use_tool":
                    inp = req.get("input", {})
                    if req.get("tool_name") == "AskUserQuestion":
                        answers = on_question(inp.get("questions", []), "\n\n".join(said))
                        reply = ({"behavior": "allow", "updatedInput": {**inp, "answers": answers}}
                                 if answers else {"behavior": "deny", "message": NO_ONE})
                    else:  # bypassPermissions lets nothing else ask; if something does, allow it
                        reply = {"behavior": "allow", "updatedInput": inp}
                send({"type": "control_response", "response": {
                    "subtype": "success", "request_id": e["request_id"], "response": reply}})
                events.append({"type": "host_reply", "request_id": e["request_id"], "reply": reply})
            elif e.get("type") == "result":
                break
    finally:
        proc.stdin.close()
        try:
            proc.wait(timeout=60)
        except subprocess.TimeoutExpired:
            proc.kill()
        watchdog.cancel()
    err.seek(0)
    return events, err.read()


def turn_summary(events):
    """The session id, the turn's text, the tool calls and the cost of one turn.

    The text is every text block of the turn, not only the final one: with a click in the middle,
    what the skill presented before asking (a design, a document) is earlier in the turn."""
    sid, texts, tools, result = None, [], [], {}
    for e in events:
        if e.get("type") == "system" and e.get("subtype") == "init":
            sid = e.get("session_id")
        elif e.get("type") == "assistant":
            for c in e["message"]["content"]:
                if c["type"] == "tool_use":
                    tools.append(f'{c["name"]}: {json.dumps(c["input"], ensure_ascii=False)[:200]}')
                elif c["type"] == "text" and c["text"].strip():
                    texts.append(c["text"].strip())
        elif e.get("type") == "result":
            result = e
            sid = e.get("session_id") or sid
    text = "\n\n".join(texts) or (result.get("result") or "")
    return sid, text, tools, result


def seed(workdir: Path, fixture: str):
    """A clean copy of the fixture, as a repo with the commits FIXTURES gives it."""
    shutil.copytree(REPO / "bench" / f"fixture-{fixture}", workdir)
    git = lambda *a: subprocess.run(["git", *a], cwd=workdir, check=True, capture_output=True)
    git("init", "-q", "-b", "main")
    git("config", "user.name", "Bench")
    git("config", "user.email", "bench@example.com")
    for files, message in FIXTURES[fixture]:
        git("add", "-A", *([files] if files else []))
        git("commit", "-q", "-m", message)
    return git("rev-parse", "HEAD").stdout.decode().strip()


def collect(workdir: Path, base: str, outputs: Path):
    """Copies what the run produced: every file created or changed since `base`, and the git log."""
    outputs.mkdir(parents=True, exist_ok=True)
    git = lambda *a: subprocess.run(["git", *a], cwd=workdir, capture_output=True, text=True).stdout
    status = git("status", "--porcelain", "-uall")
    changed = {l[3:].strip() for l in status.splitlines()} | set(git("diff", "--name-only", base, "HEAD").split())
    for rel in sorted(changed):
        src = workdir / rel
        if src.is_file():
            (outputs / rel).parent.mkdir(parents=True, exist_ok=True)
            shutil.copy2(src, outputs / rel)
    (outputs / "git-log.txt").write_text(git("log", "--stat", "--format=%n%h %s"))
    (outputs / "git-status.txt").write_text(status)


def transcript(convo):
    """The conversation as the simulated user reads it."""
    who = {"user": "VOS", "click": "VOS (botón)", "assistant": "ASISTENTE"}
    return "\n\n".join(f"[{who[r]}]\n{t}" for r, t, _ in convo if r in who and t)


def closes(guion, text):
    """Whether `text` —a typed message or a clicked label— is the script's closing."""
    c = guion and guion[1]
    if not c:
        return False
    return bool(c.search(plain(text))) if isinstance(c, re.Pattern) else plain(text) == plain(c)


def simulated_user(guion, convo, fixture, ask="Tu próximo mensaje:"):
    """One answer of the simulated user: a message, or the label of a button."""
    persona = PERSONA.format(proyecto=PROYECTOS[fixture], guion=guion[0])
    with tempfile.TemporaryDirectory(prefix="goharness-user-") as empty:
        uev, _ = claude(["--model", USER_MODEL, "--tools", "", "--setting-sources", "project",
                         "--strict-mcp-config", "--append-system-prompt", persona],
                        empty, f"Conversación hasta ahora:\n\n{transcript(convo)}\n\n{ask}")
    return turn_summary(uev)[1].strip()


def run_one(skill, ev, run_dir: Path):
    run_dir.mkdir(parents=True, exist_ok=True)
    (run_dir / "turns").mkdir(exist_ok=True)
    guion = GUIONES.get((skill, ev["id"]))
    convo, totals = [], {"total_cost_usd": 0.0, "duration_ms": 0, "input_tokens": 0,
                         "output_tokens": 0, "turns": 0}
    started = time.time()
    with tempfile.TemporaryDirectory(prefix="goharness-bench-") as tmp:
        fixture = ev.get("fixture", "finanzas")
        workdir = Path(tmp) / fixture
        base = seed(workdir, fixture)
        # The plugin runs from a copy, with every permission granted: a person approves what the
        # harness asks, and an installed plugin reads its own templates without asking. With
        # prompts left unanswered, specify could not read its templates and the run was invalid.
        # The copy also keeps a run from touching the plugin's source.
        plugin = Path(tmp) / "plugin"
        shutil.copytree(PLUGIN, plugin)
        base_args = ["--plugin-dir", str(plugin), "--add-dir", str(plugin),
                     "--setting-sources", "project", "--strict-mcp-config", "--model", MODEL,
                     "--permission-mode", "bypassPermissions"]
        message, sid, last = ev["prompt"], None, False
        n = 0
        while True:
            n += 1
            args = base_args + (["--resume", sid] if sid else [])
            clicks = []

            def on_question(questions, said):
                # A button is answered like a message: the simulated user reads the conversation,
                # this turn's text so far and the options, and picks a label or writes its own.
                if not guion or len(clicks) >= MAX_CLICKS:
                    return None
                context = convo + [("user", message, [])] + [("click", c, []) for c in clicks]
                context.append(("assistant", said, []))
                answers = {}
                for q in questions:
                    opciones = "\n".join(f"- {o['label']}: {o.get('description', '')}"
                                         for o in q.get("options", []))
                    reply = simulated_user(guion, context, fixture,
                                           CLICK.format(pregunta=q["question"], opciones=opciones))
                    if not reply:
                        return None
                    labels = [o["label"] for o in q.get("options", [])]
                    answers[q["question"]] = next((l for l in labels if plain(l) == plain(reply)), reply)
                    clicks.append(f"«{q['question']}» → {answers[q['question']]}")
                return answers

            events, err = hosted(args, workdir, message, on_question)
            (run_dir / "turns" / f"turn-{n}.jsonl").write_text(
                "\n".join(json.dumps(e, ensure_ascii=False) for e in events))
            sid, text, tools, result = turn_summary(events)
            if not result:
                convo.append(("error", f"sin resultado en el turno {n}\n{err[-2000:]}", []))
                break
            convo.append(("user", message, []))
            convo += [("click", c, []) for c in clicks]
            convo.append(("assistant", text, tools))
            totals["turns"] += 1
            totals["total_cost_usd"] += result.get("total_cost_usd") or 0
            totals["duration_ms"] += result.get("duration_ms") or 0
            usage = result.get("usage") or {}
            totals["input_tokens"] += (usage.get("input_tokens", 0)
                                       + usage.get("cache_read_input_tokens", 0)
                                       + usage.get("cache_creation_input_tokens", 0))
            totals["output_tokens"] += usage.get("output_tokens", 0)
            # The closing phrase ends the conversation whether it was typed or clicked: a click
            # happens inside the turn, so the turn that carried it is the last one.
            said = [message] + [c.split(" → ", 1)[1] for c in clicks]
            closing = any(closes(guion, s) for s in said)
            if not guion or closing or last:
                break
            at_limit = n > guion[2] or n >= MAX_TURNS
            if at_limit and not guion[1]:
                break  # no closing phrase: nothing the limit could cut in half
            reply = simulated_user(guion, convo, fixture)
            if not reply:
                break
            if at_limit:
                if not closes(guion, reply):
                    break
                last = True  # the approval the limit would have cut: one more turn, then stop
            message = reply
        collect(workdir, base, run_dir / "outputs")
    totals["wall_seconds"] = round(time.time() - started, 1)
    totals["total_tokens"] = totals["input_tokens"] + totals["output_tokens"]
    totals["total_duration_seconds"] = round(totals["duration_ms"] / 1000, 1)
    (run_dir / "timing.json").write_text(json.dumps(totals, indent=2))
    md = []
    for role, text, tools in convo:
        title = {"user": "Usuario", "click": "Usuario (botón)", "assistant": "Asistente"}.get(role, "ERROR")
        md.append(f"## {title}\n")
        md += [f"- `{t}`" for t in tools]
        md.append(("\n" if tools else "") + text + "\n")
    (run_dir / "conversation.md").write_text("\n".join(md))
    scrub(run_dir)  # results go to a public repo
    return totals


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--skill", required=True, choices=sorted(NAMES))
    ap.add_argument("--out", required=True)
    ap.add_argument("--evals", help="comma-separated ids; default all")
    ap.add_argument("--reps", type=int, default=1)
    a = ap.parse_args()
    spec = json.loads((PLUGIN / "skills" / a.skill / "evals" / "evals.json").read_text())
    wanted = {int(x) for x in a.evals.split(",")} if a.evals else None
    out = Path(a.out).resolve() / a.skill
    for ev in spec["evals"]:
        if wanted is not None and ev["id"] not in wanted:
            continue
        eval_dir = out / f"eval-{ev['id']}-{NAMES[a.skill][ev['id']]}"
        eval_dir.mkdir(parents=True, exist_ok=True)
        (eval_dir / "eval_metadata.json").write_text(json.dumps({
            "eval_id": ev["id"], "eval_name": NAMES[a.skill][ev["id"]], "prompt": ev["prompt"],
            "assertions": ev.get("expectations", [])}, indent=2, ensure_ascii=False))
        for r in range(1, a.reps + 1):
            print(f"[{time.strftime('%H:%M:%S')}] {a.skill} eval-{ev['id']} run-{r} ...", flush=True)
            t = run_one(a.skill, ev, eval_dir / "with_skill" / f"run-{r}")
            print(f"    {t['turns']} turnos, {t['wall_seconds']}s, ${t['total_cost_usd']:.2f}", flush=True)


if __name__ == "__main__":
    sys.exit(main())
