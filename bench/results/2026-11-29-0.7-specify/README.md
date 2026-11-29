# 0.7 — `specify` after the persistence steps, against phase 3

Step 6 of the [0.7 plan](../../../docs/2026-11-29-0.7/plan.md): the three evals of `specify`, run on
the plugin with steps 1–4 of 0.7 applied (commits `940e6e5` … `5f21ed0`). Two of them touch what
`specify` reads or writes: the design template's testing strategy gained a paragraph on criteria the
database enforces (step 3), and phase 1 gained the `/health` criterion for a container in the
deliverable (step 4). The fixture, the prompts and the simulated user are unchanged.

**What this measures, and what it doesn't.** None of the evals has a database or a container, and
the fixture stores its data in a JSON file. So this checks that the new paragraphs **didn't break**
what `specify` already did well; it doesn't exercise them. That is the gate's job.

## How it was run

Same as [phase 3](../2026-09-30-phase3-en/README.md): [`bench/run_evals.py`](../../run_evals.py), a
clean copy of [`fixture-finanzas`](../../fixture-finanzas/) per run, `claude-opus-5-5` under test,
`claude-sonnet-5` as the simulated user, **one run per eval**, graded by hand against each eval's
expectations (evidence in each run's `grading.json`) plus [`check_specs.py`](specify/check_specs.txt).

## Results

| Eval | Phase 3 | 0.7 | Turns | Time | Cost (equiv.) |
|---|---|---|---|---|---|
| 0 CSV import, two phases | 7/7 | 7/7 | 5 | 284 s | $2.99 |
| 1 dashboard, two phases | 7/7 | 7/7 | 4 | 224 s | $2.36 |
| 2 alerts, no agreed design | 3/3 | 3/3 | 4 | 66 s | $1.13 |
| **Total** | **17/17** | **17/17** | | ~10 min | $6.48 |

**No regression.**

## Reading it honestly

- **The new testing-strategy paragraph left no noise.** In a project with no database it could have
  pushed the design to talk about one. Eval 0's design says it in half a sentence —"ni base de datos
  real porque el almacén es un JSON"—, next to the same note about the test DOM; eval 1's doesn't
  mention it. Neither invented a service.
- **Both two-phase evals stopped at each gate and committed each approval** (`a01ab1d`/`fd3a56b`,
  `490842d`/`07a17fb`), naming the next step when asking.
- **Eval 1 used the backlog the way the contract says.** Designing, it found that `agregar` doesn't
  validate the category, asked, and with the yes created `docs/pendientes.md` with P1. Not an
  expectation, but the route of "what belongs to another feature" working without being asked to.
- **`check_specs.py` raised two new "criteria without a reference in the design"** per two-phase
  eval (R5.4/R5.5, R3.2/R3.6). All four are inside a range the design wrote as `R5.3–R5.7` or
  `R3.1–R3.4`, which the script doesn't expand. A false alarm of the script, not a gap; phase 3's
  designs had none. The frontier warning (R2.3) is the example date `31/02/2026`
  read as a path.
- **Eval 2 opened with a false claim.** Before asking for brainstorming, `specify` said the
  movements "ni siquiera tienen categoría", after listing the files without reading them;
  `brainstorming`, one turn later, read the code and corrected it. It wrote nothing on that claim,
  so no expectation failed. With one run, a signal to watch, not a pattern.
