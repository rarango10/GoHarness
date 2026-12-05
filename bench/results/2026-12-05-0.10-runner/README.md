# 0.10 step 1 — the runner answers a structured question

[H4 of the 0.10 plan](../../../docs/2026-12-05-0.10/plan.md): before `brainstorming` and `specify` ask
their gates with `AskUserQuestion` ([L72](../../../LESSONS.md#status-index)), the bench has to be
able to click. This folder holds the spike that decided how, and two evals re-run on the adapted
runner with the skills unchanged.

## The spike

Four runs on Haiku, in an empty folder, with the prompt "use AskUserQuestion to ask me which color I
prefer, Rojo or Azul; then tell me what I chose". The streams are in [`spike/`](spike/), trimmed (the
`init` event keeps only whether the tool was offered; the answer to `initialize`, which lists the
machine's commands, is dropped) and scrubbed. Run 1 is a plain `claude -p`; 2–4 use
[`spike/host.py`](spike/host.py), which answers with the **last** option so the choice visibly comes
from the host and not from the model.

| Run | Flags | `AskUserQuestion` offered | What happened |
|---|---|---|---|
| 1 | the runner's until now: `-p`, `bypassPermissions` | no | the model searched for the tool, didn't find it, and asked in prose |
| 2 | stream-json in and out, `--permission-prompts host` | no | the same |
| 3 | + `--permission-prompt-tool stdio`, `bypassPermissions` | yes | a `can_use_tool` request reached the host; it answered "Azul"; the model: "Elegiste Azul." |
| 4 | the same, answering free text | yes | "Ninguno de los dos: verde, pero solo si es oscuro" arrived word for word, as *Other* |

Two things follow:

- **Under the old runner, a skill that asks with buttons is measured in prose.** The tool doesn't
  exist without a host, and the skill falls back. Evals of 0.10's gates would have passed or failed
  on the fallback.
- **`--permission-prompt-tool stdio` is what makes the tool exist**; `--permission-prompts host` alone
  doesn't. With `bypassPermissions` the question is the only request that reaches the host: the rest
  of the tools still run unasked, as before.

## The runner

`run_evals.py` now runs each turn of the run under test in stream-json with itself as the host. When
the skill asks with `AskUserQuestion`, the simulated user gets the conversation, the turn's text so
far and the options, and answers with a label —matched ignoring case and punctuation— or with its
own line, which goes as *Other*. Each click is in the turn's stream (`control_request` and
`host_reply`) and in `conversation.md` as "Usuario (botón)". The closing phrase of a script ends the
conversation whether it was typed or clicked. An eval with no script has nobody to click: the
question is refused with a message saying so, as when a person walks away.

Checked first on a throwaway scenario (Haiku, fixture-finanzas): a click on a label, a typed message,
a second click answered with free text, and `--resume` across three turns — all as above.

## Two evals, skills unchanged

Same setup as [0.9](../2026-12-05-0.9/README.md), one run each, graded by hand (evidence in each run's
`grading.json`).

| Eval | 0.9 | Adapted runner | Turns | Time | Cost (equiv.) |
|---|---|---|---|---|---|
| `brainstorming` 0 dashboard, one turn | 5/5 | 5/5 | 1 | 15 s | $0.39 |
| `brainstorming` 3 dashboard, casual approval | 5/5 | 5/5 | 5 | 86 s | $1.37 |

The tool was offered in both, and neither skill used it: `brainstorming` still asks in prose, as it
says to. So these two runs show the runner didn't change what was already measured; what a click
does is seen when step 4 changes the skill. Eval 3 stopped after "dale, me gusta, arranca con eso"
(L58) as it did in 0.9.

Total: $1.76, plus the spike (under $0.03).
