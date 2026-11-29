# Evolution plan — from 0.6 to 1.0

The next real uses of the harness are bigger than the calculator of phase 6: applications with a
database and containers, data pipelines on a data lake (Trino, Airflow, Superset), deploying from a
corporate GitLab or from GitHub, and later a team instead of one person. A design proposal written
by the maintainer (private) laid out how to get there without touching the nine-step cycle: per-feature
configuration, contract rules and living documentation, in four versions.

This plan merges that proposal with the open backlog of [`LESSONS.md`](../../LESSONS.md) into **one
plan of evolution**, and records the decisions taken on 2026-11-29. Each version opens with its own
plan in `docs/<date>-<version>/`; this one isn't reopened.

## How to work

- **One change at a time.** Explain it to the maintainer in Spanish, plainly, without assuming a
  developer background: what it is, why, what changes, what you need decided. Wait for the yes.
- **After each change to the plugin:** the five checks of
  [`MAINTAINING.md`](../../MAINTAINING.md#the-checks), then one commit. **No push** until the
  maintainer says so.
- **Parity on every commit, never at the end.** A new template is born in `assets/en/` and
  `assets/es/`; a new keyword enters the glossary of `task-format` before any agent uses it.
- **Evals only for what you touched.** If `brainstorming` or `specify` change, run that skill's evals,
  one run per eval, results in `bench/results/<date>-<name>/` with their README.
- **Fewer rules, not more.** If a fix starts growing into a new section, stop and ask.
- **Nothing is edited with a real run in flight.** What a run finds goes into `LESSONS.md` (L73 on)
  before anything is applied.
- **A version doesn't start until the previous one passed its gate.** If the real run finds
  something, it is fixed there, not carried over.

## What the proposal was missing

The proposal holds: its five principles, the two axes (what a feature touches / how much ceremony it
needs), one closing for GitLab and GitHub through a table of equivalent commands, "seed only what is
used", and its method for data pipelines. Checked against the plugin, eleven things were missing or
contradicted it:

1. **A prerequisite.** [L69] — a feature that needs to change the contract has no route — is exactly
   what a database, a forge or a staging environment does to `CLAUDE.md`.
2. **The existing backlog** (L60–L63, L69, L70, L72) wasn't in the roadmap.
3. **Names in Spanish** (`docs/sistema/`, `docs/INDICE.md`, a `perfiles` skill) against the rule that
   instructions are in English; it also cited `formato-de-tareas`, today `task-format`.
4. **The persistence rules went into every contract**, a calculator's too — against its own "seed only
   what is used".
5. **The short path left `tasks.md` without its single producer**, and without a folder: closed
   feature folders are history and aren't edited.
6. **Its first version bundled three big changes** (environments, forge, short path) on the same files,
   so its real run couldn't tell what caused what.
7. **`close-feature` overloaded, and "closed" ambiguous against the CI.** The closing mark is what the
   next `brainstorming` reads ([L66]); written before the CI answers, the next feature can start on a
   red base.
8. **Owners in the wrong place.** A container's `/health` criterion is written by `specify`, not
   `planning-tasks`. "Migrations apply from scratch" is a leg of the hygiene command, not logic of
   `close-feature`. The Docker check belongs to step 0, like Playwright's, not to `e2e-doctor` in step 7:
   with Testcontainers the services are needed from step 5 on.
9. **Parity and the bench postponed to 1.0**, when the repo requires them on every commit.
10. **A gate of five real features** for living documentation — expensive in quota.
11. **A squash merge** would erase the per-task commits from `main`, the record `git log` keeps.

Items 8, 9 and 11 are adopted as plain fixes inside each version. The rest are the decisions below.

## Decisions (2026-11-29)

- **D1 · Where the work happens.** On `main`, as in the earlier phases, with no worktree: the only
  user today is the maintainer, and real runs use the installed copy, which editing the repo doesn't
  change. **When a teammate installs the plugin**, work moves to one branch per version, with a PR.
- **D2 · One plan.** The roadmap below replaces the proposal's four versions. Each version closes with
  a real run and doesn't start until the previous one passed its gate.
- **D3 · Persistence rules are conditional.** Immutable migrations, a known database state per test,
  and secrets out of the repo live in a separate block of the contract template (en/es, with marks).
  `harness-init` adds it only if the project has a database or secrets: when seeding, or in review
  mode through the route of L69 when a feature brings the first database.
- **D4 · With a forge, the closing has two times.** Local hygiene → push → review opened → the
  `tasks.md` header gains `· in review (date, link)`, and the step stops. When the person comes back
  and asks, it reads the CI: green → `· closed (date)`; red → treated as a red hygiene, classified,
  and the task reopened. The CI is never awaited inside the session. `in review` enters the glossary
  (`en revisión`).
- **D5 · New names are English.** `docs/system/` and `docs/INDEX.md` are fixed paths in every project,
  like `end2end/`; what they hold is written in the project's language. The reference skill is
  `profiles`. New marks are born in English (`slot: environment`, `slot: forge`), since 0.6.1 moves
  the old ones (L63). New section titles get a canonical form and an alias in the glossary.
- **D6 · One project carries the gates of 0.7, 0.8 and 0.9.** The application with a database
  accumulates the features of each real run until it has five or more, and then it is frozen as a
  second bench fixture, one with history. Consequence for 0.9: `docs/INDEX.md` has to be buildable
  from folders that already exist, not only grow one closing at a time.
- **D7 · The short path keeps the single producer.** Each short change gets its own folder
  (`docs/YYYY-MM-DD-<change>/`) with a `requirements.md` citing the affected criteria, and
  `tasks-fanout` writes its single task in a light mode (scout + writer, no reviewers). Closed folders
  aren't reopened. The detail is designed in 0.10.
- **D8 · Where this plan lives.** Here, in English, naming the tools as the target stack. The private
  proposal gets a section with the same decisions, in Spanish.

## The backlog, mapped

| Lesson | Status | Goes into | Why there |
|---|---|---|---|
| [L61] compound-criterion detector, Spanish only | `ready to apply` | 0.6.1 | the bench measures `specify`, and almost every version touches it |
| [L62] eval cut before the approval | `ready to apply` | 0.6.1 | same, for `brainstorming` |
| [L69] a contract change has no route | `open` | 0.6.1 | 0.7, 0.8 and 0.11 change `CLAUDE.md` from a feature |
| [L63] contract marks in Spanish | `open` | 0.6.1 | new marks come in 0.7 and 0.8; changing the fixture means one new baseline, once |
| [L72] approvals asked in prose | `open` | 0.10 | it is the team's need; the bench runner is adapted first |
| [L58] "go ahead with that" starts the next step | `watching` | closed by L72 | a click on *Approve* carries no verb to start |
| [L70] guard tasks | `open` | 0.10 | same theme as the short path: ceremony that buys nothing |
| [L60] old spec gaps carried over | `open` | 0.10 | it touches `tasks-fanout`, like the short path |
| [L50] a domain skill in the contract | `open` | 0.11 | the lesson says it is decided on the next iteration of a dashboard |
| [L29] / [L12] the order of TDD has no evidence | `partially resolved` | after 0.8 | with a branch per feature, a red commit no longer breaks `main`: the ruled-out strong proof becomes possible |
| [L53] the audit ignores the transitive tree | `partially resolved` | 0.11 | revisited with `pip-audit` |
| [L6] Playwright selectors | `watching` | unchanged | waits for a real `causa: test` failure |
| [L8] gates are instructions | `accepted limit` | unchanged | L72 doesn't reopen it: no hooks |
| L49, L51, L55, the mid-step-5 half of L56 | applied, never exercised | the 0.7 gate | the gate feature is designed to exercise them |

## Roadmap

### 0.6.1 · The base

| # | Change | Files | How it is checked |
|---|---|---|---|
| 1 | **[L61]** the compound detector understands English: `and` followed by a second verb after `shall` | `plugin/goharness/skills/specify/evals/check_specs.py` | an English spec with a compound criterion planted on purpose goes red |
| 2 | **[L62]** the runner doesn't cut while the last reply waits for an approval the script gives | `bench/run_evals.py` | brainstorming eval 5 alone (~2 USD) evaluates all five expectations |
| 3 | **[L63]** marks become `<!-- slot: … -->` and `<!-- rule: … -->` (whether slot ids move to English too is decided in the step); contracts seeded before are read in both forms | both `CLAUDE.template.md`, `checks/check-rules-parity.cjs`, `harness-init/SKILL.md`, the router, `bench/fixture-finanzas/CLAUDE.md`, mentions in `README.md`, `MAINTAINING.md` and this repo's `CLAUDE.md` — old plans and `LESSONS.md` are history and aren't touched | parity green; the guard red with an old mark planted; `harness-init` in review mode on a contract with old marks proposes only the marks |
| 4 | **[L69]** a ninth class of change, "the contract has to change", whose path is `harness-init` in review mode; whoever implements never edits `CLAUDE.md`. When it happens —after the design, or before the step that needs it— is decided in the step | the router's table of classes, `implement-task/SKILL.md`, `harness-init/SKILL.md`; maybe the design template | exercised for real by the 0.7 gate |
| 5 | **A 0.6.1 baseline** of the bench, both skills, one run per eval (~13–15 USD), because the fixture's `CLAUDE.md` changed | `bench/results/<date>-baseline-0.6.1/` | no regression against `2026-09-30-phase3-en` |
| 6 | The status of L61, L62, L63 and L69 | `LESSONS.md` | index up to date |

**Gate:** the five checks green, the baseline without regressions, a real install showing 0.6.1.

### 0.7 · Persistence

- **Contract template** (en/es): `slot: environment` —which services the tests need, who brings them
  up, whether they are ephemeral— and the **conditional block of D3**: a self-sufficient correctness
  command (Testcontainers, or a global setup of the runner that brings services up and down), a known
  database state per test, migrations that are never edited once committed, secrets out of the repo
  (`.env` in `.gitignore`, a versioned `.env.example`).
- **`harness-init`** asks about persistence; proposes "migrations apply from scratch" as a leg of the
  hygiene command; if there are services, checks at step 0 that Docker answers, the way the Playwright
  doctor does. `e2e-doctor` doesn't change.
- **Design template** (en/es): the testing strategy says which criteria run against the real
  database — a mock doesn't enforce a constraint.
- **`specify`**: a container that is part of the deliverable gets its own criterion (`/health`
  answers 200 on start).
- **`dod-checker`**: no change expected — `unverifiable` with its `blockedReason` already covers
  "Docker is down"; confirm by reading the agent.
- **Stack configs for the database**: only if the real run shows they are needed.
- **Evals:** `specify` (three evals, ~7 USD).
- **Gate:** the new application of D6, with Postgres: a uniqueness criterion, and an amendment that
  changes the schema in the middle of the feature (the unexercised half of L56, and the route of
  L69). If it has a screen with client-side JavaScript, it exercises L51, L12, L49 and L55 too.

### 0.8 · The forge

- **`slot: forge`**: `gitlab`, `github` or `none`; the branch convention; **a merge convention without
  squash**, so per-task commits survive in `main`; which CI jobs count as hygiene. `harness-init`
  proposes it from `git remote -v`.
- **`specify`** creates `feature/YYYY-MM-DD-<feature>` when it creates the folder, only with a forge.
- **`close-feature`**: the two-time closing of D4, with its commands taken from a table of `glab` / `gh`
  equivalents in a reference file of the skill itself (a new skill only if another step needs it). The
  rules say "review", never MR or PR.
- **The router**: a red CI is a red hygiene; findings after deploying enter through the way back; what
  belongs to another feature goes to the forge's issues (the backlog slot already accepts a tracker).
  Credentials are the person's CLI session; the plugin neither stores nor asks for tokens.
- **Before starting:** may the agent push and open merge requests on the corporate GitLab?
- **Evals:** `specify`.
- **Gate:** on the application of D6, one feature closed with a merge request on GitLab and a green CI,
  and one with a pull request on GitHub — switching forge goes through `harness-init` in review mode,
  which exercises L69 again.
- **After the gate:** decide [L29] with evidence.

### 0.9 · Living documentation

- **`docs/system/`**, one file per area with a size cap, and **`docs/INDEX.md`**, one line per
  feature: date, name, areas it touched, what it replaced, which section it affected. `data.md` points
  to the canonical schema or migrations and keeps one line per evolution.
- **The design template** gains "Changes to the current architecture", written by `specify` in
  phase 2: the proposed diff, not the whole document.
- **`close-feature`** applies that diff after verification, with the yes; adds the index line; and
  rereads the state sentences of `docs/system/` against the repo, as it already does with `CLAUDE.md`.
- **A project with history** (D6): the index is built from the existing folders. Who does it is
  decided in the version's plan.
- **Reading rule** for `brainstorming` and `spec-scout`: `docs/system/` first, then `docs/INDEX.md`,
  then only the folders the index points to. `docs/` is never walked whole.
- **Evals:** `brainstorming` and `specify`.
- **Gate:** on the application of D6, with five or more features, an improvement is evaluated reading
  only `docs/system/`, the index and up to three folders. Then the project is frozen as a fixture with
  history, its results through `bench/scrub.py`.

### 0.10 · The team

- **The short path** of D7, with an explicit entry criterion and a reclassification to a feature if a
  design change shows up midway. What it keeps: the red test first, `dod-checker`'s verdict and the
  closing with hygiene.
- **[L72]**: the gates of `brainstorming`, `specify` and the approval of `tasks.md` asked with
  `AskUserQuestion` —*Approve*, whose description names the next step, and *Request changes*; *Other*
  for a yes with conditions—, without hooks. The bench runner learns to answer structured questions
  first. It closes [L58].
- **[L70]**: the reviewers merge a guard task into the task that completes its criterion.
- **[L60]**: the writer keeps only the spec gaps the reducer of the current round reports.
- **If a teammate is using the plugin by then**, D1 applies: one branch per version.
- **Gate:** a short change on the fixture with history, and the evals of the skills touched.

### 0.11 · Profiles and data

- **It starts when the team answers:** is there a staging Airflow and Trino reachable from the team's
  machines? Which SQL lint? Is Superset already versioned as code?
- `## Surfaces` as a combinable list; the `profiles` reference skill, preloaded like `task-format`;
  the `python-airflow-trino` stack, with versions pinned against the platform and asked in the
  interview; a data variant of step 7; source profiling, output expectations as EARS criteria and data
  checks inside the DAG, as the proposal describes.
- [L50] with the iteration of a Superset dashboard; [L53] with `pip-audit`.
- **Gate:** a bounded pipeline —one source, one transformation, one output table— deployed from
  GitLab and verified in staging.

### 1.0 · Infrastructure

- An infrastructure profile: plan and policies; applying stays outside the cycle. Before: Terraform,
  Helm, or something else?
- **Gate:** a real infrastructure feature, and the bench without regressions against 0.6.

## Checks

- **Every change:** the five checks green before its commit.
- **Every version:** the evals of the skills touched, without regressions against the latest
  baseline; the real run of its gate, reviewed by reading its `docs/` and its `git log`; new lessons
  in `LESSONS.md`; a real install whose `installPath` ends in the new version.
- **Estimated bench quota:** 0.6.1 ~15 USD (a full baseline); 0.7 and 0.8 ~7 USD each (`specify`);
  0.9 ~15 USD (both skills); 0.10 depends on adapting the runner.

[L6]: ../../LESSONS.md#l6--playwrights-mcp-could-pick-better-selectors--watching
[L8]: ../../LESSONS.md#l8--gates-are-instructions-not-mechanisms--accepted-limit
[L12]: ../../LESSONS.md#l12--dod-checker-trusts-that-a-passing-test-proves-what-it-claims--partially-resolved
[L29]: ../../LESSONS.md#l29--the-evidence-that-there-was-tdd-is-self-reported-prose--partially-resolved
[L50]: ../../LESSONS.md#l50--a-requested-domain-skill-wasnt-invoked-the-contract-pointed-to-its-copy--open
[L53]: ../../LESSONS.md#l53--dependency-security-has-no-step-it-was-seen-by-accident--partially-resolved
[L58]: ../../LESSONS.md#l58--an-approval-that-carries-a-verb-to-start-starts-the-next-step--watching
[L60]: ../../LESSONS.md#l60--the-task-writer-carries-over-spec-gaps-already-resolved--open
[L61]: ../../LESSONS.md#l61--the-compound-criterion-detector-only-knows-spanish--ready-to-apply
[L62]: ../../LESSONS.md#l62--an-eval-script-shorter-than-the-conversation-leaves-expectations-unevaluated--ready-to-apply
[L63]: ../../LESSONS.md#l63--the-contract-marks-are-still-in-spanish--open
[L66]: ../../LESSONS.md#l66--a-closing-with-nothing-to-commit-leaves-no-trace--resolved
[L69]: ../../LESSONS.md#l69--a-feature-that-needs-to-change-the-contract-has-no-route--open
[L70]: ../../LESSONS.md#l70--the-plan-creates-guard-tasks--open
[L72]: ../../LESSONS.md#l72--approvals-between-steps-are-asked-in-prose-ai-dlc-asks-them-as-a-choice--open
