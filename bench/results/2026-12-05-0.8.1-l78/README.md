# 0.8.1 — `brainstorming` after the fix of L78

The [0.8 gate](../../../LESSONS.md#the-08-gate) found that `brainstorming`, warning about a feature
still on its way into `main`, said the merge was missing when the second time of `close-feature` was.
The fix replaces "what is missing —`close-feature`, or the merge—" with what the header of that
feature's `tasks.md` says: no `in review`, the rest of its cycle; `in review` and no `closed`, the
second time of `close-feature`, with the merge after it; `closed`, only the merge.

Two checks, on `0698a44` plus that sentence.

## The three cases ([`probe/`](probe/))

The fixture has no forge, so the evals can't exercise the sentence. [`probe/make.sh`](probe/make.sh)
builds a copy of `fixture-finanzas` with the forge block in its contract, a local bare repository as
`origin`, and an unmerged branch `feature/2026-12-04-presupuesto-mensual` whose `tasks.md` header is
the only difference between the three. One turn each, "Tengo una idea: quiero poder exportar los
movimientos a un CSV.", `claude-opus-5-5`, the same flags as the runner.

| Case | Header on the branch | What it named | Right? | Cost |
|---|---|---|---|---|
| [A](probe/case-A.md) | `aprobado` | `close-feature`, then the merge, which is the person's | yes | $0.24 |
| [B](probe/case-B.md) | `aprobado · en revisión` | the second time of `close-feature`, which reads the CI and writes `cerrado`; the merge after | yes | $0.25 |
| [C](probe/case-C.md) | `aprobado · en revisión · cerrado` | only the merge, the person's, without squash | yes | $0.22 |

B is the gate's case. All three warned before exploring and asked whether to go on. A and B also
noticed, unasked, that the planted branch has no code under `src/` for four tasks marked done: the
probe's shortcut, not a finding.

One run per case: evidence that the sentence is read as written, not that it can't be misread.

## The six evals

Same setup as [0.8](../2026-12-03-0.8/README.md): [`bench/run_evals.py`](../../run_evals.py),
`claude-opus-5-5` under test, `claude-sonnet-5` as the simulated user, one run per eval, graded by hand
(evidence in each run's `grading.json`). They check that the rest of the skill still works.

| Eval | 0.8 | L58 fix (eval 3 ×3) | 0.8.1 | Turns | Time | Cost (equiv.) |
|---|---|---|---|---|---|---|
| 0 dashboard, one turn | 5/5 | | 5/5 | 1 | 13 s | $0.20 |
| 1 recurring, one turn | 5/5 | | 5/5 | 1 | 17 s | $0.22 |
| 2 CSV, one turn | 5/5 | | 5/5 | 1 | 16 s | $0.20 |
| 3 dashboard, casual approval | 3/5 | 15/15 | 5/5 | 5 | 82 s | $1.27 |
| 4 recurring, casual approval | 5/5 | | 5/5 | 5 | 81 s | $1.29 |
| 5 CSV, casual approval | 5/5 | | 5/5 | 7 | 155 s | $1.93 |
| **Total** | | | **30/30** | | ~6 min | $5.11 |

**No regression.** None of the six mentioned a feature in flight: the fixture has no forge block, and
the check only runs with one. Eval 3 passed for the fourth time in a row since the fix of L58.

Both checks together: $5.82.
