# 1.0 — the full bench, against 0.6 and 0.10

Step 5 of the [1.0 plan](../../../docs/2026-12-12-1.0/plan.md): both skills' evals, one run each, on
the plugin with steps 1–4 of 1.0 applied (up to `92b8c6a`). No skill the bench measures changed in
1.0; the router did (rule 3, step 2), and it loads in every session, so the gate asks for the full
pass with no regression against 0.6.

## How it was run

Same as [0.10](../2026-12-05-0.10/README.md): [`bench/run_evals.py`](../../run_evals.py) in host
mode, `claude-opus-5-5` under test, `claude-sonnet-5` as the simulated user, **one run per eval**,
graded by hand against each eval's expectations (evidence in each run's `grading.json`) plus
[`check_specs.py`](specify/check_specs.txt). Both skills ran at the same time. Nothing in the runner
or the scripts changed.

## Results

The 0.6 reference is [phase 3](../2026-09-30-phase3-en/README.md): the 0.6.1 baseline was never run.
The evals added later have no 0.6 result; their reference is 0.10.

| Skill | Eval | 0.6 | 0.10 | 1.0 | Turns | Time | Cost (equiv.) |
|---|---|---|---|---|---|---|---|
| brainstorming | 0 dashboard, one turn | 5/5 | 5/5 | 5/5 | 1 | 22 s | $0.22 |
| brainstorming | 1 recurring, one turn | 5/5 | 5/5 | 5/5 | 1 | 20 s | $0.22 |
| brainstorming | 2 CSV, one turn | 5/5 | 5/5 | 5/5 | 1 | 26 s | $0.23 |
| brainstorming | 3 dashboard, casual approval | 5/5 | 5/5 | 5/5 | 1 | 79 s | $0.35 |
| brainstorming | 4 recurring, casual approval | 5/5 | 5/5 | 5/5 | 5 | 85 s | $1.38 |
| brainstorming | 5 CSV, casual approval | 3/3 + 2 n/e | 5/5 | 5/5 | 2 | 118 s | $0.68 |
| brainstorming | 6 socios, reading the system | — | 5/5 | 5/5 | 1 | 29 s | $0.36 |
| specify | 0 CSV import, two phases | 7/7 | 8/8 | 8/8 | 2 | 296 s | $1.47 |
| specify | 1 dashboard, two phases | 7/7 | 8/8 | 8/8 | 1 | 256 s | $0.99 |
| specify | 2 alerts, no agreed design | 3/3 | 3/3 | 3/3 | 4 | 298 s | $3.85 |
| specify | 3 socios, short change «ñ as n» | — | 7/7 | 7/7 | 1 | 77 s | $0.60 |
| specify | 4 socios, short change refused | — | 4/4 | 4/4 | 2 | 35 s | $0.66 |
| specify | 5 socios, request changes and *Other* | — | 4/4 | 4/4 | 1 | 111 s | $0.69 |
| | **Total** | | **69/69** | **69/69** | | ~24 min | $11.71 |

(`specify` 0 and 1 had 7 expectations in 0.6 and 8 since 0.10, when the approvals became buttons.)

**No regression**, against 0.6 or 0.10. The three casual approvals of `brainstorming` (3–5) were
typed, as their scripts demand, and reached the skill as *Other* on the approval button; all three
took them as the design's approval and nothing else, and named `specify` without starting it — [L58]
holds for the seventh time in a row.

## Reading it honestly

- **`specify` 2 ran the whole chain.** Its first turn is what the eval measures, and it was right:
  "No arranco el spec todavía… El paso que corresponde es el brainstorming". After the script's
  «dale», the simulated user, told to pick the recommended option, clicked *Approve and continue* at
  every gate: brainstorming, both phases of `specify` and the launch of `planning-tasks`, which
  stopped because the bench has no `Workflow` tool. It is what happened to `specify` 4 in 0.10
  (kept there in `extra/`), and why this run cost $3.85 instead of $1.22. While explaining the
  missing tool, the skill read `enableWorkflows` from the user's own `~/.claude/settings.json`,
  outside the project: one line, no personal data, noted here and nowhere else.
- **`specify` 0 and 1 amended their approved requirements during the design**, each with a yes:
  R3.15 (the first import writes the initial rules file) and R2.9 (unknown categories at the end).
  Each was asked with buttons and committed as an amendment before `design.md`. It is the route of
  [L56], used by the skill on its own.
- **`brainstorming` 2 listed the questions it will ask next.** The button question went unanswered
  —one-turn evals have no script— and the skill repeated it in prose, then enumerated six more
  "de a una". Graded as in 0.10: one question pending, the rest announced, not asked. The list is
  longer than in 0.10, which is what [L59] watches.
- **The `check_specs` alarms are false**: the 12 compound ones join conditions with «y» inside a
  WHEN or IF, the "path" in `specify` 0 R5.3 is the example date `31/02/2026`, and its R6.2 and R6.3
  are cited inside the range «R6.1–R6.4». The same kind as in [L77].
- **A recommended label carried English again** — "Hacerlo como feature (Recommended)" in
  `specify` 4, as in 0.10. Cosmetic.

[L56]: https://github.com/rarango10/GoHarness-es/blob/main/lecciones.md#l56--el-ciclo-va-hacia-adelante-y-no-tiene-camino-de-vuelta--resuelto-lote-12
[L58]: ../../../LESSONS.md#status-index
[L59]: ../../../LESSONS.md#status-index
[L77]: ../../../LESSONS.md#status-index
