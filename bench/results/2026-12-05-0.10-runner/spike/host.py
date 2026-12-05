"""Spike B: `claude -p` in stream-json, with this script as the host that answers prompts.

Usage: [OTHER="free text"] python3 host.py <out.jsonl> <permission-mode> [extra claude args...]
Runs 2-4 of this folder: `default`, then `bypassPermissions --permission-prompt-tool stdio`.
"""
import json
import os
import subprocess
import sys

out_path, mode, *extra = sys.argv[1:]
PROMPT = ("Usá la herramienta AskUserQuestion para preguntarme qué color prefiero, con dos opciones: "
          "Rojo y Azul. Después decime en una línea qué elegí.")

cmd = ["claude", "-p", "--input-format", "stream-json", "--output-format", "stream-json", "--verbose",
       "--model", "claude-haiku-5-5", "--setting-sources", "project", "--strict-mcp-config",
       "--permission-mode", mode, "--permission-prompts", "host", *extra]
proc = subprocess.Popen(cmd, stdin=subprocess.PIPE, stdout=subprocess.PIPE, stderr=subprocess.PIPE,
                        text=True, bufsize=1)


def send(obj):
    proc.stdin.write(json.dumps(obj, ensure_ascii=False) + "\n")
    proc.stdin.flush()


send({"type": "control_request", "request_id": "init-1",
      "request": {"subtype": "initialize", "hooks": None}})
send({"type": "user", "message": {"role": "user", "content": PROMPT},
      "parent_tool_use_id": None, "session_id": ""})

with open(out_path, "w") as out:
    for line in proc.stdout:
        out.write(line)
        if not line.strip().startswith("{"):
            continue
        e = json.loads(line)
        if e.get("type") == "control_request":
            req = e["request"]
            if req.get("subtype") == "can_use_tool":
                inp = req.get("input", {})
                if req.get("tool_name") == "AskUserQuestion":
                    # The last option, so the answer visibly comes from the host; OTHER= sends free text.
                    other = os.environ.get("OTHER")
                    answers = {q["question"]: other or q["options"][-1]["label"] for q in inp.get("questions", [])}
                    inp = {**inp, "answers": answers}
                reply = {"behavior": "allow", "updatedInput": inp}
            else:
                reply = {}
            send({"type": "control_response",
                  "response": {"subtype": "success", "request_id": e["request_id"], "response": reply}})
            out.write("# HOST SENT " + json.dumps(reply, ensure_ascii=False) + "\n")
        elif e.get("type") == "result":
            break
proc.stdin.close()
proc.wait(timeout=60)
sys.stderr.write(proc.stderr.read()[-1500:])
