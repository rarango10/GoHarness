# 0.10 · The team

The roadmap of the [evolution plan](../2026-11-29-evolution-plan/plan.md#010--the-team) gives this
version its scope: a **short path** for a change that needs no design (D7), approvals asked as a
**choice** instead of in prose ([L72]), and two fixes to `tasks-fanout` ([L70], [L60]). This plan
records the decisions taken on 2026-12-05 and the steps, one commit each. It isn't reopened.

The way of working is the evolution plan's: one change at a time, explained in Spanish and waiting
for the yes; the five checks of [`MAINTAINING.md`](../../MAINTAINING.md#the-checks) before each
commit; no push until the maintainer says so.

## What it starts from

- **0.9 is closed** (`f8de08f`, pushed): `socios` has five closed features, `docs/system/` and
  `docs/INDEX.md`, and is frozen as `bench/fixture-socios/`. The runner picks the fixture per eval.
- **The bench can't answer a structured question.** `run_evals.py` runs `claude -p` and the
  simulated user answers in text; a skill that asks with `AskUserQuestion` has nobody to click.
  `brainstorming` and `specify` are checked with the bench, so the runner is adapted before either is
  touched ([L72]).
- **Every approval today is prose**, and `planning-tasks` says so on purpose ([L38]: a yes with a
  single path can't be a structured question). The 0.9 gate added the other half of [L72]: after
  approving `design.md`, the person had to type the next skill's trigger phrase, and asked for a
  button instead.
- **The evidence on [L70] and [L60] already bends the roadmap.** A guard task in the 0.7 gate found a
  weak test, so merging must not lose that check. And the stale gaps of the 0.7 gate came from the
  same round, so "keep only this round's gaps" isn't enough. Reading the workflow again, the gaps
  have no reader: they are collected over every round, written into `Follow-ups` as `[decide now]`,
  and no skill stops at them or shows them to the person afterwards.
- **The backlog**, crossed: [L58] is `resolved` with prose, measured on one phrase; [L72] may make it
  moot. No other `open` or `watching` lesson belongs here. [L59] (one question at a time) is watched
  in passing.

## Decisions (2026-12-05)

- **H1 · Still on `main` (D1).** Nobody else uses the plugin yet: one commit per step on `main`, no
  branch, no push until the maintainer says so.
- **H2 · The approving option starts the next step, if the person picks it.** A gate ends with three
  options: *Approve and continue with `<next step>`* —chosen, it starts that step in the same
  session—, *Approve, I'll continue later*, and *Request changes*; *Other* stays for a yes with
  conditions, and the skill reads what was written there before going on. The router's rule
  "no step starts the one after it: it names it" becomes "**no step starts the one after it unless
  the person picks it in the approval**", in the router and both contract templates (parity). A
  click is an explicit choice, so the ambiguity of [L58] has nowhere to happen. Rejected: a bare
  *Approve* that only names the next step (the 0.9 gate asked for exactly what it leaves out).
  Without hooks: [L8] stays an accepted limit.
- **H3 · Choices where the roadmap put them.** The gate of `brainstorming`, each phase of `specify`,
  and both yeses of `planning-tasks`: the launch (*Launch* / *Not yet*, which removes the reason of
  [L38]) and the approval of `tasks.md`. `harness-init`, `implement-task`, `verify-e2e` and
  `close-feature` keep asking in prose, and are watched. Rejected: every step of the cycle (eight
  skills touched, with no evidence the rest fails), and only `specify` → `planning-tasks` (approvals
  would look different from step to step).
- **H4 · The bench clicks for real.** The runner acts as the host that answers the structured
  question —the CLI's stream-json mode, `--permission-prompts host`— and returns the option the
  simulated user picks, so an eval sees what a person sees, *Request changes* and *Other* included.
  Whether that mode reaches `AskUserQuestion` isn't known yet: the first step finds out. If it
  doesn't, the fallback is the question and its options read from the stream and the simulated
  user's choice sent as the next turn's text, written down as a known difference from a click.
  Rejected: only checking that the question was asked (it doesn't see what the skill does with the
  answer).
- **H5 · A change is short if it changes no structure of `docs/system/`.** No new unit, interface,
  table, migration or contract change: only behavior inside what already exists. If the design would
  need "Changes to the current architecture", it is a feature. A sentence of `docs/system/` that the
  change makes false is not structure: `close-feature` already rereads `docs/system/` against the code
  and the code wins (G3 of 0.9). Example on `socios`: "the search treats ñ as n" amends R2.7 of
  `busqueda-de-socios`, inside `busqueda.ts`, and leaves one invariant of `dominio.md` false for the
  closing to fix — short. "Store the date of birth" needs migration `0005` — a feature. Rejected:
  a size rule (a small change can touch the schema), and the person's word alone (with no rule, the
  shortcut ends up used for everything). **If a design change shows up midway**, the change is
  reclassified: its folder gains `design.md` through `specify` phase 2, with the yes, and goes the
  normal way.
- **H6 · The person asks, `specify` checks.** "Short change: …" / "cambio corto: …" —or
  `/goharness:specify` with that phrase— and `specify` reads `docs/system/` by the rule of 0.9, checks
  H5, and either writes the change's `requirements.md` in its own folder (`docs/YYYY-MM-DD-<change>/`,
  D7), citing the criteria it amends and adding any new one, or says why it isn't short and offers
  the feature path. Without the phrase, the idea enters by `brainstorming` as always, which may offer
  the short path as one of its options when the idea passes H5. The short path skips `brainstorming`,
  `design.md` and step 7 —unless an amended criterion has an e2e case—, and keeps the red test first,
  `dod-checker`'s verdict and the closing with hygiene and the index line. Rejected: a skill of its
  own (one more skill for the bench and the parity), and always through `brainstorming` (a talk with
  nothing to explore).
- **H7 · Guard tasks are merged ([L70]).** A reviewer that finds a task whose first test would
  already pass —its criterion completed by an earlier task— merges it into that task, and its tests
  go with it. What the 0.7 guard task caught (a weak test) stays caught by `dod-checker`'s sabotage
  check ([L12]). Rejected: accepting it, and only marking them.
- **H8 · The spec gaps are asked at the approval of the plan, not written into it ([L60]).** The
  workflow already returns them (`specGaps`); `planning-tasks` lists them in the choice that approves
  `tasks.md` (H3), and the writer no longer writes them. A stale gap is dismissed by a person who has
  just read the design; a real one goes to `specify` with *Request changes*, as an amendment — a spec
  gap is a problem of the spec, and a change enters by the highest document it touches. So a real gap
  is recorded where it belongs, and a stale one leaves no trace. The two warnings the workflow
  computes on the final plan —criteria left uncovered, duplicate ids— stay in the file: they can't go
  stale. Rejected: a final check before writing (judgment for the writer, or one more agent, that can
  miss the way the reviewer did, and the gap still has no reader), and keeping only the last round's
  gaps (the 0.7 case was a single round).
- **H9 · The gate is a short change and a full feature.** A short change alone shows neither the
  choice of `brainstorming` nor a plan with several tasks, where [L70] and [L60] live. Both run in
  `socios`, with 0.10.0 installed. Rejected: the short change alone (three of the version's
  four changes untested by a real run), and a short change plus one the check rejects (the same gap).

Some things follow from decisions already taken, and are adopted without one of their own:

- **New keyword, new glossary entry** (D5): `short change` / `cambio corto`, the mark of a short
  change's `requirements.md` header, before any skill writes it — `brainstorming` and `close-feature`
  read it from there, as they read the rest of the header ([L80]).
- **The button texts are conversation, not documents**: they are written in the person's language,
  and none is a keyword.
- **`tasks-fanout`'s light mode** (D7): scout + writer, no reviewers or reducer, and it accepts a
  spec without `design.md` when the header marks a short change. The flag goes in the `args` object.
- **The closing of a short change** is the same `close-feature`: with no design section to apply,
  it rereads `docs/system/` against the code and writes the index line.

## Steps

| # | Change | Files | How it is checked |
|---|---|---|---|
| 1 | **The runner answers a structured question** (H4). First a spike: a minimal prompt that asks with `AskUserQuestion` under `claude -p`, to see whether the host mode reaches it; then the runner as host (or the fallback, written down). The simulated user's script learns to pick an option by its label, or write *Other* | `bench/run_evals.py`, `MAINTAINING.md` (the bench section) | the spike's stream-json, kept; an eval of `brainstorming` re-run unchanged gives the same result as in `2026-12-05-0.9` |
| 2 | **The rule and the keyword** (H2). The router's rule and both contract templates; `short change` / `cambio corto` in the glossary of `task-format`; the short path named in the router's routing and in both templates' workflow section (H6) | `SKILL.md` (router), both `CLAUDE.template.md`, `skills/task-format/SKILL.md` | parity green; the rule's tag stays the same in the three files |
| 3 | **`specify`** (H2, H3, H5, H6). Each phase ends with the three options; the short mode: the check against `docs/system/`, its `requirements.md` with the header mark, the refusal that offers the feature path, and the reclassification midway | `skills/specify/SKILL.md`, `skills/specify/assets/{en,es}/requirements-template.md` if the header needs it | the evals of step 8 |
| 4 | **`brainstorming`** (H2, H3, H6). Its gate with the three options; the short path offered when the idea passes H5. The prose of "After Approval" that [L58] added is reread against the click: what the click makes moot goes | `skills/brainstorming/SKILL.md` | the evals of step 8 |
| 5 | **`planning-tasks` and the light mode** (H3, H8, D7). The launch and the approval of `tasks.md` as choices, the prose rule of [L38] replaced, the run's spec gaps listed in the approval; `tasks-fanout` with the light mode | `skills/planning-tasks/SKILL.md`, `workflows/tasks-fanout.js` | the literal linter; a real run on a copy of `fixture-socios` with a short change approved (workflows enabled) |
| 6 | **Guard tasks and spec gaps** (H7, H8). The reviewers' merge; the writer stops writing the spec gaps, and keeps the two computed warnings | `workflows/tasks-fanout.js`, `agents/task-reviewer.md`, `agents/plan-reducer.md` and `agents/task-writer.md` as needed | the literal linter; a real run on a copy of `fixture-socios` with a spec that has a guard task and a gap: the first is merged, the second arrives in the approval question and not in `tasks.md` |
| 7 | **The closing of a short change**. `close-feature` and the router: no design section, the reread and the index line; step 7 only if an amended criterion has an e2e case | `skills/close-feature/SKILL.md`, `SKILL.md` (router) | read against 0.9.0: the closing of a feature is the same one; the gate |
| 8 | **Evals of `brainstorming` and `specify`**, one run each, plus new ones on `fixture-socios`: a short change that passes ("ñ as n": only `requirements.md`, citing R2.7), one the check refuses ("date of birth"), and a gate answered with *Request changes* and with *Other* (~20 USD) | both `evals/evals.json`, `bench/results/<date>-0.10/` with its README | no regression against `2026-12-05-0.9`, `2026-12-05-0.9-l80` and `2026-12-05-0.9-history`; [L58]'s eval 3 seen with the click |
| 9 | **Publishing 0.10.0**: the bump, push `main` before the tag, a real install whose `installPath` ends in 0.10.0 | `plugin/goharness/.claude-plugin/plugin.json` | `MAINTAINING.md`'s steps |
| 10 | **The gate**, with the installed 0.10.0. What it finds goes into `LESSONS.md` (L83 on) before anything is fixed, and is fixed in 0.10 | `socios`, in its own folder | below |

**The order matters twice.** The runner comes before any skill the bench measures (step 1), and the
keyword enters the glossary before any skill writes it (step 2).

**What the evals don't exercise:** the light mode and [L70] / [L60] live in the workflow, which has no
evals; steps 5 and 6 run it for real on a copy of the fixture, and the gate runs it again.

## Gate

On `socios`, with 0.10.0 installed:

- **a short change**, asked by its phrase: `specify` checks it against `docs/system/`, writes only
  `requirements.md` citing the criteria it amends, `planning-tasks` launches the light mode, one task
  goes red → green → `cumple`, and the closing fixes any sentence of `docs/system/` the change made
  false and writes the index line. Through the forge, like every feature since 0.8;
- **a full feature with several tasks**: every gate of `brainstorming`, `specify` and
  `planning-tasks` asked with the options, at least one answered with *Approve and continue* and one
  with *Request changes* or *Other*; its plan without guard tasks, and its spec gaps, if any, asked at the approval and absent from
  `tasks.md`.
  Better if it starts as a short change the check refuses, so the refusal is seen too;
- in passing, [L59] (one question at a time), [L81] and [L82].

Which change and which feature are chosen at the gate, not here. If no reclassification midway
appears, it stays unexercised and is written down as such.

It is reviewed by reading the project's `docs/`, its `git log` and the reviews. If it finds
something, it is fixed in 0.10.

[L8]: ../../LESSONS.md#l8--gates-are-instructions-not-mechanisms--accepted-limit
[L12]: ../../LESSONS.md#l12--dod-checker-trusts-that-a-passing-test-proves-what-it-claims--partially-resolved
[L38]: https://github.com/rarango10/GoHarness-es/blob/main/lecciones.md#l38--preguntá-y-esperá-el-sí-se-tradujo-a-una-pregunta-estructurada-inválida--resuelto-lote-8
[L58]: ../../LESSONS.md#l58--an-approval-that-carries-a-verb-to-start-starts-the-next-step--resolved
[L59]: ../../LESSONS.md#l59--one-question-at-a-time-announced-four-asked--watching
[L60]: ../../LESSONS.md#l60--the-task-writer-carries-over-spec-gaps-already-resolved--resolved
[L70]: ../../LESSONS.md#l70--the-plan-creates-guard-tasks--resolved
[L72]: ../../LESSONS.md#l72--approvals-between-steps-are-asked-in-prose-ai-dlc-asks-them-as-a-choice--resolved
[L80]: ../../LESSONS.md#l80--a-commit-read-as-a-closed-feature-sends-to-harness-init-for-nothing--resolved
[L81]: ../../LESSONS.md#l81--brainstorming-says-no-criterion-is-amended-without-having-read-them--watching
[L82]: ../../LESSONS.md#l82--e2e-triager-narrows-the-run-to-the-features-folder--watching
