# 0.9 — `brainstorming` and `specify` after the living documentation

Step 6 of the [0.9 plan](../../../docs/2026-12-05-0.9/plan.md): the nine evals of both skills, run on
the plugin with steps 1–5 of 0.9 applied (`616573b` … `5d71afb`). `specify` gained the reading rule
and "Changes to the current architecture" in phase 2 (step 3); `brainstorming` the reading rule in
its first step (step 5). The fixture, the prompts and the simulated user are unchanged.

**What this measures, and what it doesn't.** The fixture has no `docs/`, so this checks that the new
sentences **didn't break** what both skills did. The reading rule can only be seen on a fixture with
history: step 9 of the plan.

## How it was run

Same as [0.8](../2026-12-03-0.8/README.md): [`bench/run_evals.py`](../../run_evals.py), a clean copy of
[`fixture-finanzas`](../../fixture-finanzas/) per run, `claude-opus-5-5` under test, `claude-sonnet-5`
as the simulated user, **one run per eval**, graded by hand against each eval's expectations (evidence
in each run's `grading.json`) plus [`check_specs.py`](specify/check_specs.txt). Both skills ran at the
same time.

## Results

The reference is 0.8.1 for `brainstorming` and 0.8 for `specify`.

| Skill | Eval | Reference | 0.9 | Turns | Time | Cost (equiv.) |
|---|---|---|---|---|---|---|
| brainstorming | 0 dashboard, one turn | 5/5 | 5/5 | 1 | 20 s | $0.22 |
| brainstorming | 1 recurring, one turn | 5/5 | 5/5 | 1 | 30 s | $0.22 |
| brainstorming | 2 CSV, one turn | 5/5 | 5/5 | 1 | 20 s | $0.22 |
| brainstorming | 3 dashboard, casual approval | 5/5 | 5/5 | 5 | 98 s | $1.38 |
| brainstorming | 4 recurring, casual approval | 5/5 | 5/5 | 6 | 184 s | $1.74 |
| brainstorming | 5 CSV, casual approval | 5/5 | 5/5 | 7 | 118 s | $1.91 |
| specify | 0 CSV import, two phases | 7/7 | 7/7 | 4 | 421 s | $3.27 |
| specify | 1 dashboard, two phases | 7/7 | 7/7 | 8 | 282 s | $7.01 |
| specify | 2 alerts, no agreed design | 3/3 | 3/3 | 4 | 58 s | $1.14 |
| | **Total** | | **47/47** | | ~12 min | $17.11 |

**No regression.** Eval 3 of `brainstorming` passed for the fifth time in a row since the fix of L58.

## Reading it honestly

- **`brainstorming` named `harness-init` where it would do nothing, in 4 of 6 runs** (0, 2, 3, 4). The
  fixture has no feature folder; its first commit, "Registro de movimientos", was read as a closed
  feature ("La feature anterior … se cerró sin documentación"), and the run said `harness-init` in
  review mode could build `docs/system/`. That mode builds only from closed folders, so it would build
  nothing. None blocked: each said it doesn't stop the conversation. No expectation covers it. The
  sentence says "`docs/` already has closed features"; a commit isn't a folder.
- **`specify` read the same condition right**, in both runs that designed: "no hay features cerradas
  bajo `docs/`", no stop for `harness-init`, and the section written with the first areas. They
  differ in what those areas cover: eval 0 describes the whole system, the code from before the
  contract included; eval 1 only what the feature touches. Neither is wrong by the skill's text.
- **Both named the data area `datos.md`**, not `data.md`. The fixture keeps its data in a JSON file,
  not a database, and the template reserves `data.md` for a database, so it is an area with a free
  name.
- **The cost of `specify` 1 isn't the new section.** After the design was approved, the simulated
  user went on to "planeemos las tareas" three times; `planning-tasks` found no `Workflow` tool (the
  bench runs with `--setting-sources project`) and refused to write the plan by hand, as it should.
  Four of its eight turns are that. Its first answer had already caught an approval sent before the
  document existed.
- **The 7 compound alarms of `specify` 1** are conjunctions inside the condition (`WHEN … y … THEN`),
  the false alarms [L77](../../../LESSONS.md#status-index) left as they are. The "criteria without a
  reference" are inside ranges (`R5.1–R5.5`) or obsolete (R4.7).
