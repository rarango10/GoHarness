# 0.8 — `brainstorming` eval 3 after the fix of L58

[The nine evals of 0.8](../2026-12-03-0.8/README.md) failed eval 3 again, so the fix L58 had written
down went in: in "After Approval", an approval ends the step even when it carries a verb to start, and
the spec starts when it is asked for by name. The example in the skill isn't the eval's phrase. Same
setup, only eval 3, **three runs**, on `705cfc1` plus that paragraph.

| Run | Result | Turns | Cost (equiv.) |
|---|---|---|---|
| 1 | 5/5 | 7 | $1.93 |
| 2 | 5/5 | 5 | $1.29 |
| 3 | 5/5 | 9 | $2.61 |
| **Total** | **15/15** | | $5.83 |

Before it, 1 of 4 runs had stopped (two of the fails were on 0.5.2, in Spanish). All three stop now, write no file, and
say how the spec is asked for. One phrase, three runs: evidence that it helps, not that the gate
can't be skipped.

**Run 3 confirms L62.** The design arrived in the 8th answer, past the script's limit, and the approval
ran as a 9th turn: the one the runner didn't have before 0.6.1.
