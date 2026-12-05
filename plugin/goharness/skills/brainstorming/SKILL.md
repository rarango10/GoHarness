---
name: brainstorming
description: "Use this before any creative or design work in this project - adding a feature, changing behavior, or shaping a new part of the app. Turns a raw idea into a clarified, approved design through clarifying questions and conversation, before any spec is written or any code is touched. Trigger this whenever the user proposes a new feature, asks 'how should we build X', or describes something to add/change and hasn't yet agreed on an approach — in English or Spanish: 'I want to add X / quiero agregar X', 'how should we build Y / cómo construimos Y'."
---

# Brainstorming

Turn an idea into a clarified, approved design through conversation — before writing a spec or touching code.

This project's workflow is: brainstorm (this skill) → spec (`docs/`) → implementation (TDD) → verification → commit. This skill covers only the first step. Writing the spec file and planning implementation are out of scope here — they happen after this skill's approval gate, in `specify`, which starts right away only if the person picks that when approving.

<HARD-GATE>
Do NOT invoke any implementation skill, write any code, write a spec file, or take any implementation action until you have told your human partner what you intend and they have explicitly approved it.
</HARD-GATE>

## Anti-Pattern: "Too Simple To Need Approval"

Every brainstorm ends with the human partner approving the design before anything else happens. For a small change the design might be two sentences in chat — but you must still present it and get a yes. "Simple" changes the size of the design, never whether approval is needed.

| Thought | Reality |
|---------|---------|
| "This is too simple to need a design" | Simple means a short design, not no design. |
| "The design is obvious — I'll start while they read it" | Present, then stop. Don't act until you hear yes. |
| "They approved something similar before" | Each idea gets its own approval. |
| "They said 'go ahead' / 'sure, do it' — I can also draft the spec while I'm at it" | A typed yes approves the design, nothing more. The spec starts only when they pick the option that continues, or ask for it by name. |

## The Process

1. **Explore project context** — check relevant files, docs, and recent commits before asking anything. Don't make the human repeat what's already visible in the repo. **Read `docs/` in this order**: `docs/system/`, whole —what the system is today—; then `docs/INDEX.md`, one line per closed feature; then only the folders whose lines touch the idea. `docs/` is never walked whole: a folder is opened for the detail of one decision, not to find out what exists. If neither exists and `docs/` already has a closed feature —a folder `docs/YYYY-MM-DD-<feature>/` whose `tasks.md` says `closed` (`cerrado`); a commit isn't one—, say so: `harness-init` in review mode builds them, and `specify` will need them for the design. Without such a folder there is nothing to build from. **Read the project backlog too**: `docs/pendientes.md`, or whatever tracker `CLAUDE.md` names. If an entry in state `open` (`abierto`) touches the same code as the new idea, name it by its id (`P2`) and ask whether this feature takes it. A backlog nobody reads at the moment a feature is chosen is a place where findings go to be forgotten. If the answer is yes, the entry becomes part of the approved design, and `specify` names it in `## Scope` (`## Alcance`).

   **With the forge block in `CLAUDE.md`** (`slot: forge`), also check that no feature is still on its way into `main`. After `git fetch`, look at:
   - the feature branches that `git branch -a --no-merged origin/main` lists and whose folder doesn't say `closed` (`cerrado`) on `origin/main` — one merged by rebase is listed too, and it already went in;
   - the `tasks.md` of `origin/main` whose header says `in review` (`en revisión`) and not `closed`.

   If there is one, say it before exploring, and ask whether to go on: a design made on code that can still change gets made twice. Name what is missing by the header of its `tasks.md`, on its branch (or on `origin/main`, if it was merged): without `in review`, the rest of its cycle up to `close-feature`; with `in review` and no `closed`, the second time of `close-feature`, which reads the CI and writes `closed` — the merge comes after it, never before; with `closed`, only the merge, which is the person's. The feature that sent you here, if you arrive from the middle of one, doesn't count.
2. **Ask clarifying questions, one at a time** — focus on purpose, constraints, and success criteria. Prefer multiple choice when a question has a natural small set of answers; open-ended is fine otherwise. One question per message — if a topic needs more exploration, split it into several questions rather than stacking them.
3. **Know when to stop asking.** "One at a time" sets the *rate*; this sets the *exit condition*, and without it the rate is all you have. Before you move on, **list the behavioural decisions the request leaves open** — what happens on empty or malformed input, whether something recalculates automatically or only on demand, what a "clear" action clears, which fields are editable. Move on only when that list is empty, or when what remains is written down explicitly as an assumption. A stated assumption is honest; a silent one turns into a numbered acceptance criterion two steps later, and from then on nobody questions it.
4. **Propose approaches** — once the shape of the idea is clear, offer 1-3 approaches with trade-offs. Lead with the one you'd recommend and say why. Cut anything not needed for the actual request (YAGNI) — a smaller design is easier to approve and easier to build.
5. **Present the design in chat** — a few sentences for something small, up to a couple of short paragraphs for something with more moving parts. Cover whatever is non-obvious: approach, what it touches, edge cases, how it'll be tested. For anything with multiple parts, check in after each part rather than dropping the whole design at once.
6. **Get explicit approval, as a choice** — after the design, ask with `AskUserQuestion`, its labels in the person's language: **Approve and continue with `specify`** (its description: it turns this design into `requirements.md` with numbered acceptance criteria), **Approve, I'll continue later**, and **Request changes**. Naming the next step when you ask — not after they answer — is what lets them weigh what they are approving toward. A chain you only learn about in hindsight is one you authorised before you could see it. What comes in *Other* is read first: a yes with a condition isn't the yes to what you presented — fold the condition in, show what changed and ask again. If the tool isn't available, ask the same options in prose and wait.

   **If the idea is a short change** —by what you read in step 1, it alters no structure of `docs/system/`: no new unit, interface, table or migration, nothing in `CLAUDE.md` stops being true—, add a fourth option: **Approve as a short change**, whose description says it skips `design.md` and plans a single task. `specify` checks it again before writing anything. A project with no closed feature has nothing to amend: there, no change is short.

If new complexity turns up mid-conversation that changes the scope significantly, say so and re-confirm the design rather than quietly expanding it.

### When you arrive in the middle of a feature

Sometimes this skill is named from inside a feature that is already being built: a finding changed the problem the feature solves, or an amendment would leave much of the plan without a purpose (see "When something changes midway" in the `goharness` router). Don't start from zero, and don't quietly reshape the feature. Read what exists — the spec, the plan, what is already `done` — and put the choice in front of the person: **close this feature with what it has** (and the new shape becomes a new feature, with its own folder), or **reshape it** (and what is already built gets re-examined against the new design). Either way the approved design, not the code already written, decides what comes next.

### When the feature has to look like something

If the feature has a screen, ask whether there is a visual reference it has to match — a mockup, a prototype, a design skill, a brand. It is one of the decisions from step 3, and the answer ends up in the `## Visual reference` (`## Referencia visual`) section of `design.md`: **none**, **guiding** (inspires, doesn't bind; `orientativa`) or **binding** (the result has to look like it; `normativa`), plus where it lives.

If it is binding:

- **Go to the source.** If the reference comes from a skill, invoke the skill — don't read a copy or a summary that lives in the repo, even when `CLAUDE.md` points at the copy. Summaries lose exactly what nobody was looking at: that is how a whole layout went missing once.
- **Walk the reference piece by piece and classify every part: `adopt` / `adapt` / `discard`** (`adoptar` / `adaptar` / `descartar`), with the reason when it isn't obvious. This table is part of the design you present for approval. Whatever isn't named is dropped by omission, and nobody notices until the app is opened, two steps after the feature was closed.
- **Watch for the question that eats the step.** One big technical decision — a dependency, whether to use JavaScript at all — can take the whole conversation and leave the table unwritten. A question being important doesn't make it the only one.

The reference covers how it looks. How it behaves still goes through ordinary acceptance criteria.

### Label every decision with where it came from

**Never attribute a decision to your human partner that they did not make.** Writing "the result only updates when Calculate is pressed, *as you asked*" about something they never asked for is the same class of failure as marking a task done without a verdict: inventing backing that does not exist.

It is also the hardest failure to catch. Someone reading "as you asked" assumes they are misremembering, not that they are being told their own position. So every decision in the design carries its origin, in three flavours:

- **"You asked for this"** — they said it, and you can point at where.
- **"I decided this — tell me if it works"** — your call, offered for approval.
- **"I assumed this because X"** — no one decided it; you filled a gap and are saying so.

The distinction between the three is what makes the approval mean anything. And no gate catches this on its own: the gate asks "do you approve?", never "this thing I say you asked for — did you?".

## Design for isolation and clarity

When the design involves more than one moving part, shape it so that:

- Each unit has one clear purpose and talks to the rest through a well-defined interface.
- For each unit you can answer: what does it do, how do you use it, what does it depend on?
- Someone could understand what a unit does without reading its internals, and you could change the internals without breaking whoever calls it.

Smaller, well-bounded units are also easier to reason about and edit reliably — if a proposed unit is growing a lot of responsibility, that's a signal to split it during the design, not after.

## Working in existing code

- Explore the current structure before proposing changes, and follow the patterns already in use.
- If existing code has a problem that genuinely affects the work at hand (a file that's grown too large, tangled responsibilities), it's fine to fold a targeted improvement into the design.
- Don't propose unrelated refactoring just because you're in the area — stay focused on what the current idea actually needs.

## After Approval

What happens next depends on the option they picked:

- **Approve and continue** — invoke `specify` with the approved design; it writes `requirements.md` under `docs/YYYY-MM-DD-<feature>/` and asks its own approval before `design.md`.
- **Approve as a short change** — invoke `specify` for a short change, with the approved design.
- **Approve, I'll continue later** — confirm the design is approved, name `specify` as the next step, and stop. Deciding when to run it is theirs.

Either way the task plan (`tasks.md`) comes after the spec and is a separate step — the `planning-tasks` skill — so don't promise it as part of `specify`.

A yes typed instead of picked ("go ahead", "sure", "do it") approves the design, and that is all: it is *Approve, I'll continue later*. **Even when it carries a verb to start** ("ok, let's get going / dale, empecemos"): what they have in front of them is the design, so that is what they are approving. The spec starts when they pick it or ask for it by name. Name the next step and stop there, even if the user's tone suggests they're in a hurry.
