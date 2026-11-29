# 0.7 · Persistence

The roadmap of the [evolution plan](../2026-11-29-evolution-plan/plan.md#07--persistence) gives this
version its scope: a project whose tests need a database —or another running service— gets the
rules that make those tests trustworthy, and the cycle knows how to check that the service answers.
This plan records the decisions taken on 2026-11-29 and the steps, one commit each. It isn't
reopened.

The way of working is the evolution plan's: one change at a time, explained in Spanish and waiting
for the yes; the five checks of [`MAINTAINING.md`](../../MAINTAINING.md#the-checks) before each
commit; no push until the maintainer says so.

## Decisions (2026-11-29)

- **E1 · The persistence rules live in a file of their own.** `persistence-block.md`, in
  `skills/harness-init/assets/en/` and `assets/es/`, not inside `CLAUDE.template.md`. The contract
  template is what review mode reads as "what every contract must have" (its check 5): a conditional
  block inside it would make every review of a calculator propose rules for a database it doesn't
  have. A separate file keeps that reading intact, the same way the Playwright config is seeded only
  when there is an interface.
- **E2 · `slot: environment` goes inside that block.** Which services the tests need, who brings
  them up, whether they are ephemeral. In the general template it would be "none" for most projects,
  and review mode would propose adding it to every contract seeded before. So the block is pasted
  when **the tests need a running service** (a database, almost always; a queue or a cache too) **or
  the project has secrets** — D3 of the evolution plan, widened from "a database" to "a service".
- **E3 · Docker is checked with `docker info`, not a new doctor.** `harness-init` runs it at the end,
  next to the unfilled-slots check, when the environment slot says the services run on Docker. The
  command's own exit is the proof; there is nothing to interpret, unlike the Playwright case (L47),
  where everything looked installed and wasn't. Whatever else is missing (the Testcontainers
  package) fails on the first test of step 5, early and with a clear error. If the gate shows the
  command isn't enough, the doctor is written there, with a real case.
- **E4 · The gate is a members' registry for a club.** A screen to register members and list them,
  in `typescript-node` (the only stack the plugin seeds) with Postgres and Testcontainers. It gives
  the gate what it asks for: a uniqueness criterion (no two members with the same email, which only
  the real database enforces), an amendment midway that changes the table (a phone column, which
  needs a new migration and exercises the unexercised half of L56), and a screen with client-side
  JavaScript (L51, L12, L49, L55). It lives in its own folder outside this repo, with the plugin
  installed from the marketplace, and carries the gates of 0.8 and 0.9 too (D6). The language of its
  documents is asked by `harness-init`, as in any project.

## Steps

| # | Change | Files | How it is checked |
|---|---|---|---|
| 1 | **The block.** `persistence-block.md` en/es: a section with `slot: environment` and the rules of D3, each with its `rule:` mark — a self-sufficient correctness command (Testcontainers, or the runner's global setup bringing services up and down), a known database state per test, migrations never edited once committed, secrets out of the repo (`.env` in `.gitignore`, a versioned `.env.example`). Its section title enters the glossary of `task-format` (D5). The parity guard compares the `rule`/`slot` marks of **every** twin pair, not only the contract templates' — today the skeleton only counts comments, so a slot renamed in one language would pass | `skills/harness-init/assets/{en,es}/persistence-block.md`, `skills/task-format/SKILL.md`, `checks/check-rules-parity.cjs` | parity green; a mark renamed on a copy of the Spanish block goes red, and went green with the previous guard |
| 2 | **`harness-init`.** The interview asks whether the tests will need a running service or the project has secrets, proposing the answer from the repo (a `docker-compose.yml`, a driver in `package.json`, a `migrations/` folder). If yes: paste the block after "Verification commands", fill its slot, propose "migrations apply from scratch" as a leg of the hygiene command, and run `docker info` at the end when Docker brings the services up. In review mode: if the contract has the block, its marks are checked against `persistence-block.md` like the template's (check 5); a feature that brings the first database arrives through the route of L69 and gets the block pasted, not the whole template reread | `skills/harness-init/SKILL.md` | read against the 0.6.1 text: a project without services sees no new question beyond the first one, and review mode on the three old contracts proposes nothing new |
| 3 | **The design template.** Its testing strategy says which criteria run against the real database, and why: a mock doesn't enforce a constraint | `skills/specify/assets/{en,es}/design-template.md` | parity green |
| 4 | **`specify`.** A container that is part of the deliverable gets its own criterion (`/health` answers 200 on start) | `skills/specify/SKILL.md` | the evals of step 6 |
| 5 | **`dod-checker`: no change.** Read on 2026-11-29: `unverifiable` with `testRun.blockedReason` already covers "Docker is down" | — | — |
| 6 | **Evals of `specify`**, the three of them, one run each (~7 USD), against the 0.6.1 state of the skill | `bench/results/<date>-0.7-specify/` with its README | no regression against `2026-09-30-phase3-en` |
| 7 | **Publishing 0.7.0**: the bump, push `main` before the tag, a real install whose `installPath` ends in 0.7.0 | `plugin/goharness/.claude-plugin/plugin.json` | `MAINTAINING.md`'s steps |
| 8 | **The gate** (E4), with the installed 0.7.0. What it finds goes into `LESSONS.md` (L73 on) before anything is fixed | the members' registry, in its own folder | below |

Stack configs for the database are not seeded: only if the gate shows they are needed.

The real check of L62 (brainstorming eval 5) isn't part of this version: 0.7 doesn't touch
`brainstorming`. It runs with the next evals of that skill, in 0.9.

## Gate

On the members' registry, one feature through all the steps, with:

- **step 0 seeded without the block**: the contract is written before the database is chosen, so
  the first feature's design is what brings Postgres. That is the case D3 names, and the only way
  the gate exercises the route of L69: `harness-init` in review mode pastes the block, fills its
  slot, runs `docker info`, and commits it on its own; the feature resumes at the step that was
  waiting;
- a uniqueness criterion whose test runs against the real Postgres, with a correctness command that
  brings the database up by itself;
- an amendment in the middle of step 5 that changes the schema: it enters through `specify`, a new
  migration is written (the committed one isn't edited), and the `meets` that relied on the old
  schema go back to `in progress` with the yes;
- a screen with client-side JavaScript, which exercises L51, L12, L49 and L55.

The block pasted at step 0, the other path of step 2, stays unexercised by this gate; it is the
simpler one, and the next project with a database from the start will walk it.

It is reviewed by reading the project's `docs/` and its `git log`. If it finds something, it is
fixed in 0.7, not carried over to 0.8.
