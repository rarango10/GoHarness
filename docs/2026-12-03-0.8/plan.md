# 0.8 · The forge

The roadmap of the [evolution plan](../2026-11-29-evolution-plan/plan.md#08--the-forge) gives this
version its scope: in a project whose code lives on a forge, each feature gets its own branch, closes
through a review, and isn't closed until the CI is green. This plan records the decisions taken on
2026-12-03 and the steps, one commit each. It isn't reopened.

The way of working is the evolution plan's: one change at a time, explained in Spanish and waiting
for the yes; the five checks of [`MAINTAINING.md`](../../MAINTAINING.md#the-checks) before each
commit; no push until the maintainer says so.

## Decisions (2026-12-03)

- **F1 · GitHub first; GitLab in a 0.8.x.** The rules say "review" and name no forge, but only
  GitHub's commands are written and tried. `glab` isn't installed, and whether the agent may push and
  open reviews on the corporate GitLab has no answer yet: waiting for it would hold 0.9 back. This
  changes the gate of the evolution plan, which asked for both. Until then, `harness-init` offers no
  forge block for a GitLab remote, and says why.
- **F2 · `harness-init` seeds the CI when it is missing.** No step produced it, and the gate asks for
  a green one. If the project already has a CI, the contract names which jobs count as hygiene; if
  not, and there is a forge, a single job that runs the hygiene command is proposed. It is the path
  of `playwright.config.ts`: seeded with a yes, or later in review mode. The cost is the hygiene
  command written in two places, so review mode compares them.
- **F3 · `brainstorming` reads the mark.** No skill was told to read `closed`: in L66 the session
  noticed it on its own, in the last commits. `in review` would be a mailbox nobody opens, like the
  one of L73. So before exploring an idea, `brainstorming` says whether a feature is still unclosed
  or its branch unmerged, and names `close-feature` or the merge.
- **F4 · `closed` is written on the branch, before the merge.** It is the branch's last commit and
  reaches `main` with the merge, so it works with a protected `main`. The CI runs once more for that
  line and the session doesn't wait for it. The person merges, without squash, when it is green. For
  a while the branch says `closed` without being merged: that is why F3 looks at the branches too.
- **F5 · A branch per feature only with a forge.** Without one, nothing changes: on `socios` one
  feature was done on `main` and the next on a branch merged at the closing, and both worked.

Two things follow from decisions already taken, and are adopted without one of their own:

- **The forge slot goes in a block of its own**, `forge-block.md`, as E1 and E2 of
  [0.7](../2026-11-29-0.7/plan.md) did with the services: a `none` in the general template would make
  review mode propose it to every contract seeded before. A contract without the block has no forge.
- **Pushing and opening the review wait for the yes**, every time: the closing already says that
  publishing to an external service isn't done without it. Credentials are the person's CLI session;
  the plugin neither stores nor asks for tokens.

## Steps

| # | Change | Files | How it is checked |
|---|---|---|---|
| 1 | **The block.** `forge-block.md` en/es: `slot: forge` (which forge, the branch convention, which CI jobs count as hygiene) and the rule that reviews are merged without squash, so the per-task commits survive in `main` | `skills/harness-init/assets/{en,es}/forge-block.md` | parity green; a mark renamed on a copy of the Spanish block goes red |
| 2 | **`harness-init`.** The interview looks at `git remote -v` and proposes the answer; with no remote, it proposes "no" (L74). With a yes: paste the block, fill its slot, and F2 — read the existing CI, or propose `ci.github.yml` copied to `.github/workflows/ci.yml`. In review mode: the block's marks, like the services', and the CI's command against the hygiene slot | `skills/harness-init/SKILL.md`, `skills/harness-init/assets/stacks/typescript-node/ci.github.yml` | read against 0.7.1: a project without a remote gets nothing new seeded, and review mode on the old contracts proposes nothing new; the workflow file runs green on the gate's project |
| 3 | **`specify`.** With a forge, it creates `feature/YYYY-MM-DD-<feature>` from an up-to-date `main` when it creates the folder | `skills/specify/SKILL.md` | the evals of step 6 |
| 4 | **`close-feature`.** The two-time closing of D4, only with a forge. First time: hygiene green → yes → push → review opened → the closing commit, whose header gains `· in review (date, link)` → push, and stop. Second time, when the person comes back: the CI **of the branch's last commit** is read. Pending → say so and stop. Green → `· closed (date)`, commit, push, and the person merges. Red → a red hygiene with the routing it already has, plus one case: if the same command is green locally, the cause is the CI file or its machine, and it belongs to `harness-init`, not to a task. A red on the commit that carries `closed` takes that mark back out. Commands live in a reference file | `skills/close-feature/SKILL.md`, `skills/close-feature/references/forge-github.md`, `skills/task-format/SKILL.md` (glossary: `in review` / `en revisión`), `skills/task-format/assets/{en,es}/tasks-template.md` | read against 0.7.1: without the block, the closing is the same one; the gate |
| 5 | **`brainstorming`** reads the mark and the unmerged branches (F3) | `skills/brainstorming/SKILL.md` | the evals of step 6 |
| 6 | **Evals of `specify` and `brainstorming`**, one run each (~14 USD). Brainstorming eval 5 is the real check of L62, which never ran | `bench/results/<date>-0.8/` with its README | no regression against `2026-11-29-0.7-specify` and `2026-09-30-phase3-en` |
| 7 | **Publishing 0.8.0**: the bump, push `main` before the tag, a real install whose `installPath` ends in 0.8.0 | `plugin/goharness/.claude-plugin/plugin.json` | `MAINTAINING.md`'s steps |
| 8 | **The gate**, with the installed 0.8.0. What it finds goes into `LESSONS.md` (L76 on) before anything is fixed | `socios`, in its own folder | below |

**The router doesn't change.** The evolution plan gave it two sentences. A red CI is already a red
hygiene once step 4 says so, and a finding after deploying already fits its classes; 0.8 deploys
nothing. If the gate shows one is missing, it is written there. The backlog slot doesn't change
either: it already accepts a tracker.

**What the evals don't exercise:** the fixture has no forge, so they only check that the new
sentences didn't break what both skills already did.

## Gate

On `socios`, pushed to a **private** GitHub repository (its commits carry an email):

- `harness-init` in review mode brings the block and the CI into a project that has neither: the
  contract changes outside a feature, with its yes;
- one feature through all the steps, on its own branch, with a review opened by `close-feature`, a
  green CI and a merge without squash — `git log main` keeps one commit per task;
- a new `brainstorming` started while that feature is `in review`: it has to say so before exploring;
- L73 and L75, applied in 0.7.1 and not yet seen: the feature shows whether `dod-checker` stopped
  noting uncommitted work, and a `[step 8]` line if one appears.

A red CI isn't provoked. If none shows up on its own, that path stays unexercised and is written down
as such.

It is reviewed by reading the project's `docs/`, its `git log` and the review. If it finds something,
it is fixed in 0.8, not carried over to 0.9. **After the gate:** decide L29 with evidence.
