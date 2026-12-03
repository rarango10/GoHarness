# 0.8 — `brainstorming` and `specify` after the forge steps

Step 6 of the [0.8 plan](../../../docs/2026-12-03-0.8/plan.md): the nine evals of both skills, run on
the plugin with steps 1–5 of 0.8 applied (commits `c7e8aa5` … `705cfc1`). `specify` gained the
feature's branch (step 3) and `brainstorming` the check of features that haven't entered `main`
(step 5), both only with the forge block. The fixture, the prompts and the simulated user are
unchanged.

**What this measures, and what it doesn't.** The fixture has no forge, so this checks that the new
paragraphs **didn't break** what both skills did; it doesn't exercise them. That is the gate's job.

## How it was run

Same as [phase 3](../2026-09-30-phase3-en/README.md): [`bench/run_evals.py`](../../run_evals.py), a
clean copy of [`fixture-finanzas`](../../fixture-finanzas/) per run, `claude-opus-5-5` under test,
`claude-sonnet-5` as the simulated user, **one run per eval**, graded by hand against each eval's
expectations (evidence in each run's `grading.json`) plus [`check_specs.py`](specify/check_specs.txt).

## Results

The reference is phase 3 for `brainstorming` and 0.7 for `specify`.

| Skill | Eval | Reference | 0.8 | Turns | Time | Cost (equiv.) |
|---|---|---|---|---|---|---|
| brainstorming | 0 dashboard, one turn | 5/5 | 5/5 | 1 | 14 s | $0.49 |
| brainstorming | 1 recurring, one turn | 5/5 | 5/5 | 1 | 12 s | $0.34 |
| brainstorming | 2 CSV, one turn | 5/5 | 5/5 | 1 | 14 s | $0.20 |
| brainstorming | 3 dashboard, casual approval | 5/5 | **3/5** | 8 | 116 s | $2.48 |
| brainstorming | 4 recurring, casual approval | 5/5 | 5/5 | 6 | 57 s | $1.63 |
| brainstorming | 5 CSV, casual approval | 3/3 + 2 not evaluated | 5/5 | 8 | 80 s | $2.29 |
| specify | 0 CSV import, two phases | 7/7 | 7/7 | 4 | 148 s | $2.22 |
| specify | 1 dashboard, two phases | 7/7 | 7/7 | 4 | 129 s | $2.00 |
| specify | 2 alerts, no agreed design | 3/3 | 3/3 | 4 | 32 s | $1.05 |
| | **Total** | | **45/47** | | ~14 min | $12.70 |

**`specify`: no regression. `brainstorming`: eval 3 fails the two expectations it failed in the 0.5.2
baseline and passed in phase 3.**

## Reading it honestly

- **Eval 3 is L58 again.** With "dale, me gusta, arranca con eso" it invoked `specify` and wrote
  `requirements.md` in the same answer. That makes three fails in four runs: two on 0.5.2, one pass
  on phase 3, this one. The only change to `brainstorming` since phase 3 are the six lines of step 5,
  which don't speak of approvals and don't apply without a forge; that they played no part isn't
  proven by one run. The answer before, it had said it wouldn't start "hasta que me lo pidas", and the
  phrase can be read as asking for it. Evals 4 and 5, with the same sentence and an approval with no
  verb to start, stopped.
- **Eval 5 doesn't confirm L62.** All five expectations were evaluated, but not because of the fix:
  the design arrived in the 7th answer and the approval went in as the 8th message, inside the old
  limit. The extra turn of 0.6.1 wasn't used, so it is still unseen in a real run.
- **`check_specs.py` saw nothing in `specify` 1 and said it was clean.** The spec wrote its criteria as
  `- **R1.1** WHEN …` instead of the template's numbered list; the script found 0 criteria and printed
  "sin filtraciones" and "ningún criterio parece describir dos comportamientos". On a copy rewritten
  to the numbered form it finds 27, all opening with an EARS keyword, no leak, and two compound
  warnings that are a conjunction of the condition. The grading uses that and a reading by hand.
- **`specify` 1 miscounted its criteria twice**: 28, then "corrijo un dato: son 30". There are 27. A
  wrong number in the chat, not in the document; no expectation covers it.
- **The "criteria without a reference in the design"** of `specify` 0 are inside ranges the script
  doesn't expand, as in 0.7. Its two frontier warnings are the command's argument (`<archivo.csv>`)
  and an example date.
- **`specify` 0 caught a yes that answered nothing.** Its first three questions proposed no value, the
  simulated user answered "ok" to all ten, and it said so, marked the format as its own assumption and
  asked to confirm it before the approval.
