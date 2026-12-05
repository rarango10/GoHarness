# 0.9 — the reading rule, on a project with history

The [0.9 evals](../2026-12-05-0.9/README.md) ran on `fixture-finanzas`, which has no `docs/`: they
could only check that the new sentences broke nothing. This is the first eval that can see the
reading rule of 0.9 —`docs/system/` and `docs/INDEX.md` first, then at most three feature folders—,
on [`fixture-socios`](../../fixture-socios/), frozen from the end of the 0.9 gate: five closed
features, four areas in `docs/system/`, and an index of five lines.

## The eval

`brainstorming` eval 6, one turn: «Quiero poder corregir los datos de un socio ya anotado.», the
reading test of the gate made repeatable. The idea touches almost everything built (the form, the
duplicate document among active members, the city, what the list hides), so it tempts the reader to
open folders. One run, graded by hand (evidence in `grading.json`).

| Eval | Result | Read | Feature folders opened | Cost (equiv.) |
|---|---|---|---|---|
| 6 correct a member, one turn | 5/5 | `docs/system/*`, `docs/INDEX.md`, `docs/pendientes.md`, the status line of each `tasks.md`, `src/cliente/index.html` | 0 of 5 | $0.33 |

Without opening a folder, the question already used what the system is today: the six fields with
the city, and that email and phone never leave the API —so correcting them needs a new route, which
would change that rule. The same as the gate's session, which also opened none.

## What it doesn't show

- **One turn.** The design, where the gate's session found the duplicate document among the *other*
  active members, comes after several answers; a multi-turn version would need a simulated user for
  this project (the runner's persona today is the owner of «Finanzas»).
- **No remote.** The bench's copy has no `origin`; the skill noticed it and read `main` instead. The
  check of what is in review on the forge isn't exercised here.

Total: $0.33.
