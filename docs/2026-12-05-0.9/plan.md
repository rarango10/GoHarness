# 0.9 · Living documentation

The roadmap of the [evolution plan](../2026-11-29-evolution-plan/plan.md#09--living-documentation)
gives this version its scope: a project keeps one description of what the system **is today**
(`docs/system/`) and one line per feature (`docs/INDEX.md`), so a new idea is thought out reading
those two and a few folders instead of every `design.md` in order. This plan records the decisions
taken on 2026-12-05 and the steps, one commit each. It isn't reopened.

The way of working is the evolution plan's: one change at a time, explained in Spanish and waiting
for the yes; the five checks of [`MAINTAINING.md`](../../MAINTAINING.md#the-checks) before each
commit; no push until the maintainer says so.

## What it starts from

- **`socios`**, the project of D6, has three closed features (`alta-y-lista-de-socios`,
  `baja-de-socios`, `busqueda-de-socios`), about 3,100 lines in `docs/`, three migrations and a
  forge. Today, knowing what the system is means reading its three `design.md` (824 lines) and adding
  up what each one changed.
- **The bench can't see this version.** `fixture-finanzas` has no `docs/`: its evals can only check
  that `brainstorming` and `specify` didn't break, not that they read `docs/system/`.
- **The backlog**, crossed: no `open` or `watching` lesson belongs to 0.9. Three principles shape it:
  the contract holds what is true for every feature and doesn't repeat what lives elsewhere ([L14]);
  what is written needs a reader ([L45], [L54]); the closing rereads the sentences about state ([L52]).

## Decisions (2026-12-05)

- **G1 · `harness-init` in review mode builds the first index and `docs/system/` of a project with
  history.** The contract template names both paths; when review mode finds them missing and there
  are feature folders, it proposes building them by reading those folders and the code, and commits
  them apart with the yes — the road the forge block took into `socios` in 0.8. It has to happen
  before the next feature: that feature's design compares against `docs/system/`. From then on
  `close-feature` keeps them, and `harness-init` doesn't touch them again. In a new project the first
  closing creates them. Rejected: `close-feature` on the first closing (the first feature would be
  designed blind, and that closing would mix its work with rewriting the project's history), and a
  skill of its own (used once per project).
- **G2 · 150 lines per file of `docs/system/`.** `brainstorming` reads it whole, so its size is the
  cost of every new idea, and a cap nobody counts is a wish ([L31]). `close-feature` counts the lines
  after applying a change; an area over the cap is proposed split in two, with the yes, **never
  trimmed to fit**. The areas aren't a fixed list: each project names them after its own code;
  `data.md` exists only with a database, and points to the canonical schema or migrations with one
  line per evolution.
- **G3 · `close-feature` applies the design's change and checks it against the code.**
  `specify` writes "Changes to the current architecture" in phase 2: per file of `docs/system/`,
  what is added, replaced or removed — not the whole document. `close-feature` applies that section
  as amended, rereads the result against the final repo the way it rereads `CLAUDE.md`, and where
  they disagree **the code wins** and it says what differed. It shows the change, waits for the yes,
  and it goes into the closing commit. Rejected: rewriting the touched areas from the code (it
  rewrites what the feature didn't touch), and applying it literally (`docs/system/` can end up
  lying, and [L52] showed a false sentence is worse than a missing one).
- **G4 · `brainstorming` and `specify` (phase 2) read it, not `spec-scout`.** The reading rule:
  `docs/system/` first, then `docs/INDEX.md`, then only the folders the index points to; `docs/` is
  never walked whole. They are the two steps that decide the shape of a feature, and `specify` often
  runs in a new session. `spec-scout` surveys a spec already designed, which carries what it needs:
  the evolution plan named it, and it would carry reading it doesn't use. "Up to three folders" is
  what the gate measures, not a number written in the skill.
- **G5 · The gate starts from `socios` as it is** (`main` at `71cae71`): the first build by
  `harness-init`, two new features through the whole cycle —the second compares against what the
  first one's closing wrote—, then the reading test. That leaves five features, as D6 asks. The three
  existing folders aren't edited: they are read.
- **G6 · `socios` is frozen inside 0.9, and the file list is shown before its commit.** GoHarness is
  public and `socios` is private: the copy is the final tree (code and `docs/`) without `.git`,
  `node_modules`, `.claude` or test results; the link to its pull request is replaced by a neutral
  one; everything goes through `bench/scrub.py`; and **the full list of files is shown to the
  maintainer before the commit**, which doesn't happen without the yes. The emails in its tests are
  made up (`ana@ejemplo.com`, `e@club.test`); the commits, which carry a real one, aren't copied.
  The reading test of the gate becomes a `brainstorming` eval on that fixture, so it can be repeated
  on every version; 0.10 needs the fixture for its own gate.

Some things follow from decisions already taken, and are adopted without one of their own:

- **`docs/system/` doesn't repeat the contract.** The Stack, the commands and the rules live in
  `CLAUDE.md` ([L14]); `docs/system/` says what the code is: its units, flows, interfaces and data.
- **New section title, new glossary entry** (D5): "Changes to the current architecture" /
  `Cambios a la arquitectura actual`, before any skill writes it. The index's columns and each area's
  headings are a template, in `assets/en/` and `assets/es/`.
- **Closed folders aren't edited.** What a feature replaced of an earlier one goes in its index line,
  not in the old folder.
- **With a forge**, the change to `docs/system/` and the index line go in the closing commit of the
  first time, so the review shows them and they reach `main` with the merge (F4 of 0.8).
- **A design with nothing to change** says so in one line under the section: a calculator's
  `docs/system/` is short, not absent.

## Steps

| # | Change | Files | How it is checked |
|---|---|---|---|
| 1 | **The templates.** The index (date, feature, areas it touched, what it replaced, which section of `docs/system/` it affected) and an area file, en/es; the design template gains "Changes to the current architecture"; the glossary gains its title | `skills/close-feature/assets/{en,es}/index-template.md`, `skills/close-feature/assets/{en,es}/system-area-template.md`, `skills/specify/assets/{en,es}/design-template.md`, `skills/task-format/SKILL.md` | parity green; a heading removed from a copy of the Spanish twin goes red |
| 2 | **The contract and `harness-init`** (G1). Both contract templates name `docs/system/` and `docs/INDEX.md` next to the sentence about where a feature's papers live, and the router says the same. Review mode: with feature folders and without those two, it proposes building them —reading each folder's `requirements.md`, `design.md` and the header of `tasks.md`, then the code—, within the cap of G2, and commits them apart with the yes. A project with no feature yet gets nothing: the first closing creates them | both `CLAUDE.template.md`, `SKILL.md` (router), `skills/harness-init/SKILL.md` | parity green; read against 0.8.1: an empty project seeds nothing new; the gate |
| 3 | **`specify`** (G4, G3). Phase 2 reads by the rule and writes the section; an amendment that changes the how updates it too | `skills/specify/SKILL.md` | the evals of step 6 |
| 4 | **`close-feature`** (G3, G2). After hygiene green: apply the section, reread against the repo, count the lines, write the index line, show it and wait for the yes; in the closing commit, or the first time's with a forge. Without `docs/system/` and with earlier closed folders, it doesn't build them: it names `harness-init` in review mode (G1) | `skills/close-feature/SKILL.md` | read against 0.8.1: the rest of the closing is the same one; the gate |
| 5 | **`brainstorming`** (G4). The reading rule in its first step, next to the backlog | `skills/brainstorming/SKILL.md` | the evals of step 6 |
| 6 | **Evals of `brainstorming` and `specify`** on `fixture-finanzas`, one run each (~14 USD) | `bench/results/<date>-0.9/` with its README | no regression against `2026-12-05-0.8.1-l78` (`brainstorming`) and `2026-12-03-0.8` (`specify`) |
| 7 | **Publishing 0.9.0**: the bump, push `main` before the tag, a real install whose `installPath` ends in 0.9.0 | `plugin/goharness/.claude-plugin/plugin.json` | `MAINTAINING.md`'s steps |
| 8 | **The gate**, with the installed 0.9.0. What it finds goes into `LESSONS.md` (L80 on) before anything is fixed, and is fixed in 0.9 | `socios`, in its own folder | below |
| 9 | **The fixture with history** (G6). `bench/fixture-socios/` from the final tree; the runner learns to pick the fixture per eval; a `brainstorming` eval with a sixth idea whose expectation is the reading rule, run once (~2 USD). **The file list is shown before the commit** | `bench/fixture-socios/`, `bench/run_evals.py`, `skills/brainstorming/evals/evals.json`, `bench/results/<date>-0.9-history/` with its README, `MAINTAINING.md` (the bench section) | the list approved by the maintainer; `scrub.py` leaves nothing personal; in the eval's stream-json, the files read are `docs/system/`, `docs/INDEX.md` and at most three feature folders |

**What the evals of step 6 don't exercise:** the fixture has no `docs/`, so they only check that the
new sentences didn't break what both skills already did. Step 9 is the first eval that can see the
reading rule.

**The workflow doesn't change.** `spec-scout` and `tasks-fanout` keep reading the spec they read
(G4).

## Gate

On `socios`, with 0.9.0 installed:

- `harness-init` in review mode builds `docs/system/` and `docs/INDEX.md` from the three existing
  folders, with no line of them edited, each area within 150 lines, in a commit of its own;
- **feature 4**, through all the steps on its own branch: its `design.md` has "Changes to the
  current architecture" written against what `harness-init` built, and its closing applies it,
  checks it against the code and adds the index line. Better if it changes the schema, so `data.md`
  gets a new migration;
- **feature 5**, the same, touching other areas than feature 4, and designed against what feature 4's
  closing wrote;
- **the reading test**: in a new session, `brainstorming` with a sixth idea, not built. Its transcript
  shows what it read: `docs/system/`, the index and at most three folders;
- in passing, L73 (a `[step 8]` line, if one appears), L79 (the same dependency note in every
  verdict) and L59 (one question at a time).

An area over the cap isn't provoked; if none appears, the split stays unexercised and is written down
as such. Which ideas the two features are is chosen at the gate, not here.

It is reviewed by reading the project's `docs/`, its `git log` and the reviews. If it finds
something, it is fixed in 0.9, before step 9 freezes the project.

[L14]: https://github.com/rarango10/GoHarness-es/blob/main/lecciones.md#l14--claudemd-se-metió-en-territorio-de-designmd--resuelto
[L31]: https://github.com/rarango10/GoHarness-es/blob/main/lecciones.md#l31--la-regla-un-criterio-un-comportamiento-existe-y-nada-la-hace-cumplir--resuelto
[L45]: https://github.com/rarango10/GoHarness-es/blob/main/lecciones.md#l45--las-advertencias-del-registro-no-tienen-lector-ni-destinatario--resuelto-lote-10
[L52]: https://github.com/rarango10/GoHarness-es/blob/main/lecciones.md#l52--el-contrato-envejece-con-la-feature-y-nadie-lo-relee-al-cerrarla--resuelto-lote-14
[L54]: https://github.com/rarango10/GoHarness-es/blob/main/lecciones.md#l54--los-hallazgos-que-le-corresponden-a-otra-feature-no-tienen-dónde-vivir--resuelto-lote-12
