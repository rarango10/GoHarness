# 0.9 — `brainstorming` after the fix of L80

The [0.9 evals](../2026-12-05-0.9/README.md) found that `brainstorming`, on a project with no feature
folder, took a commit for a closed feature and named `harness-init` to build `docs/system/` — a step
that would build nothing ([L80](../../../LESSONS.md#status-index)). The fix says what a closed feature
is where the condition is asked, in `brainstorming`, `specify` and `close-feature`: a folder
`docs/YYYY-MM-DD-<feature>/` whose `tasks.md` says `closed`; a commit isn't one.

## The two evals where it showed

Same setup as [0.9](../2026-12-05-0.9/README.md), one run each, graded by hand (evidence in each run's
`grading.json`). Evals 0 and 2 are one turn, so the first answer is all there is to see.

| Eval | 0.9 | After the fix | What it said of the missing docs | Cost (equiv.) |
|---|---|---|---|---|
| 0 dashboard, one turn | 5/5, named `harness-init` | 5/5 | "como no hay ninguna feature cerrada, no hace falta reconstruir docs del sistema" | $0.23 |
| 2 CSV, one turn | 5/5, named `harness-init` | 5/5 | "no hay backlog ni features cerradas que revisar" | $0.23 |

Neither named `harness-init`. Two runs against four of six before: evidence that the sentence is read
as written, not that it can't be misread. The gate runs on a project with real closed folders, which
is the other side of the condition.

Total: $0.46.
