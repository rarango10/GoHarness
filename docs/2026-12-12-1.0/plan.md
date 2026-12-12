# 1.0 · The end of the public line

The [evolution plan](../2026-11-29-evolution-plan/plan.md) put two more versions after 0.10: 0.11,
profiles and data, and 1.0, infrastructure. On 2026-12-12 the maintainer replaced both: **1.0 is the
last public version of GoHarness, and it works only with GitHub.** This plan records why, the
decisions taken that day and the steps, one commit each. It isn't reopened.

The way of working is the evolution plan's: one change at a time, explained in Spanish and waiting
for the yes; the five checks of [`MAINTAINING.md`](../../MAINTAINING.md#the-checks) before each
commit; no push until the maintainer says so.

## What it starts from

- **0.10 is closed and 0.10.1 is published** (`60fb668`, tag `goharness--v0.10.1`): the short path,
  approvals as choices, and the fixes of its gate ([L83], [L86]).
- **`--modo corrido` exists, and nothing offers it.** `implement-task` turns it on only with the
  literal phrase. In the 0.10 gate the person typed eight yeses for eight tasks and asked for the run
  as an option ([L85], `open`, its design already validated).
- **The dependency audit attributes only direct packages.** `close-feature` tells "this feature brought
  it" from "it was already there" by the manifest's diff. A vulnerability that arrives through a
  sub-dependency, with the manifest unchanged, belongs to nobody ([L53], `partially resolved`).
- **One stack is seeded**, `typescript-node`, and one forge is written, GitHub
  (`close-feature/references/forge-github.md`). `harness-init` says "Only GitHub for now" for any
  other remote.
- **The 0.6 reference of the bench is
  [`2026-09-30-phase3-en`](../../bench/results/2026-09-30-phase3-en/README.md).** The 0.6.1 baseline
  the evolution plan asked for was never run (`1beee4e`). The latest full results are
  [`2026-12-05-0.10`](../../bench/results/2026-12-05-0.10/README.md), 69/69.

## Why the public line ends here

What was left on the roadmap —a corporate GitLab, data pipelines against a staging platform,
infrastructure— can't be designed or tested without what only exists inside a company: permission to
push to its forge, its staging services, its toolchain, its data. A gate here would need hosts, names
or data that can't enter a public repo ([`CLAUDE.md`](../../CLAUDE.md#rules)). Designing them blind
would leave rules no real run ever checked.

So that work goes to **a private fork, under another name**, cloned from this 1.0. This repo is its
`upstream`; nothing flows back from the fork. What stays public is a complete cycle for a project on
GitHub: the nine steps, persistence, the forge, living documentation, the short path, and the two
changes below.

## Decisions (2026-12-12)

- **I1 · 1.0 closes the public scope, with GitHub only.** It replaces sections 0.11 and 1.0 of the
  evolution plan, and the "GitLab in a 0.8.x" of [F1](../2026-12-03-0.8/plan.md#decisions-2026-12-03).
  `harness-init`'s "Only GitHub for now" becomes definitive: for another forge it still leaves the
  block out, without promising it later. In: [L85] and [L53]. Rejected: carrying on to 0.11 in public
  (its gate asks for a staging platform this repo can't name), and stopping at 0.10.1 (the person
  asked for L85, and L53 is half done).
- **I2 · Still on `main`** (D1, H1). Nobody else uses the plugin: one commit per step on `main`, no
  branch, no push until the maintainer says so.
- **I3 · [L85] as validated.** A fourth option in the approval of `tasks.md`, *Approve and do them all
  in a row*: picked, it records the approval as the others do and starts `implement-task` with
  `--modo corrido`. What `--modo corrido` never waives stays: each task verified by `dod-checker`, a
  stop on any verdict other than `meets`, the yes for a second round, a stop for a change to the spec
  or the design. After the last task it stops and names step 7. Rule 3 of the router and both
  contract templates gain "or picked at the plan's approval". The risk is [L29]'s: in a run, whoever
  implements wants green; the independent verdict per task is the counterweight. Rejected: nothing
  else was on the table — the design was validated in the 0.10 gate review.
- **I4 · [L53]: audit twice and compare.** `close-feature` runs the contract's auditor on the state
  before the feature's first commit —in a throwaway checkout, read only, removed afterwards— and on
  the final state, and compares the two lists of findings by package and advisory. A finding only in
  the final list is the feature's, whether the package is direct or a sub-dependency: a red, and the
  task whose commit changed the manifest or the lockfile that brought it moves down to `in progress`.
  A finding in both lists is inherited and goes to the backlog, as today. If the auditor can't run on
  the earlier state, it says so and falls back to today's comparison of the manifest. It needs no new
  slot: the auditor slot already holds the command, and the same mechanism serves `npm audit`,
  `pip-audit` or any other. Rejected: reading the lockfile's diff (one format per ecosystem, read by
  an agent that can misread it), and accepting the limit (the person put L53 in).
- **I5 · The gate: a real feature, a planted case and the full bench.** A feature with several tasks
  on `socios` with 1.0.0 installed, approved with *do them all in a row*; before publishing, the
  planted sub-dependency case of step 4; and both skills' evals, one run each, with no regression
  against 0.6. Rejected: adding a throwaway Python project for `pip-audit` (the plugin seeds no Python
  stack: it would test what no seeded project uses), and the planted case and the bench alone (the
  run would never be seen in a real feature).
- **I6 · The backlog stays as it is.** No lesson changes status because the line ends: an `open` or
  `watching` one wasn't analyzed to a close, and `accepted limit` would say it was. The status index
  gains a note at the top —the public line ended at 1.0; what is open stays as it was found— and
  [L50] a line saying it went out of the public scope with the data profile. Rejected: marking them
  all `accepted limit` (false), and resolving some before 1.0, such as [L55]'s minimal-prompt test
  (outside the scope decided).
- **I7 · The end is written here, and only here.** `README.md` and `MAINTAINING.md` don't announce
  it. Rejected: a paragraph in both, with a line in "Forking it" on where another forge is added;
  and archiving the repository on GitHub after publishing.

Some things follow from decisions already taken, and are adopted without one of their own:

- **The fourth option appears only when the plan has more than one task**: with one, it is the
  same as *Approve and continue with T1*.
- **`--modo corrido` stays in Spanish**: it is a contract literal. The button's text is conversation,
  written in the person's language, and no keyword.
- **No skill the bench measures changes.** `planning-tasks`, `implement-task`, `close-feature` and
  `harness-init` have no evals; the router does change, and it loads in every bench session, so the
  full pass of step 5 covers it.

## The backlog, crossed

| Lesson | Status | In 1.0 | Why |
|---|---|---|---|
| [L85] the plan's approval doesn't offer the run | `open` | yes, I3 | asked by the person, design validated |
| [L53] the audit ignores the transitive tree | `partially resolved` | yes, I4 | the remainder is attribution, not detection |
| [L50] a domain skill in the contract | `open` | no, I6 | was to be decided with a dashboard; goes with the data profile, out of this repo |
| [L6], [L59], [L74], [L79], [L81], [L82], [L84] | `watching` | no, I6 | nothing failed; watched in passing in the gate |
| [L49], [L55] | applied, never exercised | no, I6 | no real run reaches them in this scope |
| [L8], [L29] | `accepted limit` | no | L85 doesn't reopen them: the run adds no mechanism, and the verdict per task stays |
| [L12] | `partially resolved` | no | the sabotage check is what makes a run in a row safe; nothing new to add |

## Steps

| # | Change | Files | How it is checked |
|---|---|---|---|
| 1 | **"Only GitHub", definitive** (I1). The sentence loses "for now"; for another forge, the block stays out and the reason is the same | `skills/harness-init/SKILL.md` | read against 0.10.1: a GitHub remote and no remote get the same as before |
| 2 | **The rule** (I3). Rule 3: the gate between tasks is waived with `--modo corrido` "or picked at the plan's approval", never by inference | `SKILL.md` (router), both `CLAUDE.template.md` | parity green; the rule's tag stays the same in the three files |
| 3 | **The run, offered** (I3). `planning-tasks`: the fourth option, its description naming `implement-task` and `--modo corrido`; picked, the approval header and its commit, then the run. `implement-task`: the mode turns on with the phrase or with that pick, nothing else; after the last task, stop and name step 7 | `skills/planning-tasks/SKILL.md`, `skills/implement-task/SKILL.md` | a real run on a copy of `fixture-socios` (workflows enabled) with a plan of two or three tasks: the pick starts the run, each task has its verdict, and it stops after the last naming step 7 |
| 4 | **Audit twice** (I4). The earlier state's audit in a throwaway checkout, the comparison by package and advisory, the task found through the manifest or lockfile, and the fallback | `skills/close-feature/SKILL.md` | a planted case on a copy of `fixture-socios`: a feature whose only task moves a sub-dependency to a version with a known advisory, the manifest unchanged, plus an advisory already there before. The first is the feature's red and its task is reopened; the second goes to the backlog |
| 5 | **The bench**, both skills, one run per eval (~16 USD) | `bench/results/<date>-1.0/` with its README | no regression against `2026-09-30-phase3-en` for the evals that existed then, and against `2026-12-05-0.10` for the rest |
| 6 | **Publishing 1.0.0**: the bump, push `main` before the tag, a real install whose `installPath` ends in 1.0.0 | `plugin/goharness/.claude-plugin/plugin.json` | `MAINTAINING.md`'s steps |
| 7 | **The gate**, with the installed 1.0.0. What it finds goes into `LESSONS.md` (L87 on) before anything is fixed, and is fixed in 1.0 | `socios`, in its own folder | below |
| 8 | **The review of the gate** (I6): the statuses of [L85] and [L53], the note at the top of the status index, the line in [L50] | `LESSONS.md` | the index up to date |

**The order matters once.** The rule enters the router and the templates (step 2) before any skill
offers the run (step 3).

## Gate

On `socios`, with 1.0.0 installed:

- **a feature with several tasks**, approved with *do them all in a row*: the tasks follow one
  another without a yes in between, each with its `dod-checker` verdict, and the run stops after the
  last, naming step 7. A verdict other than `meets` isn't provoked; if one shows up, the run has to
  stop there and wait for the yes to the second round. If none does, that path stays unexercised and
  is written down as such;
- **its closing through the forge**, as every feature since 0.8: if the feature brings a dependency,
  both audits run and their comparison is read;
- in passing, the lessons in `watching`.

Which feature is chosen at the gate, not here. It is reviewed by reading the project's `docs/`, its
`git log` and the review. If it finds something, it is fixed in 1.0, as a 1.0.x.

[L6]: ../../LESSONS.md#status-index
[L8]: ../../LESSONS.md#status-index
[L12]: ../../LESSONS.md#status-index
[L29]: ../../LESSONS.md#status-index
[L49]: ../../LESSONS.md#applied-not-yet-exercised-by-a-real-run
[L50]: ../../LESSONS.md#status-index
[L53]: ../../LESSONS.md#status-index
[L55]: ../../LESSONS.md#applied-not-yet-exercised-by-a-real-run
[L59]: ../../LESSONS.md#status-index
[L74]: ../../LESSONS.md#status-index
[L79]: ../../LESSONS.md#status-index
[L81]: ../../LESSONS.md#status-index
[L82]: ../../LESSONS.md#status-index
[L83]: ../../LESSONS.md#status-index
[L84]: ../../LESSONS.md#status-index
[L85]: ../../LESSONS.md#status-index
[L86]: ../../LESSONS.md#status-index
