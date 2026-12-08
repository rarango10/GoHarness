# Lessons

A record of what we learn using the harness, so it isn't lost between sessions. Each entry says
**what happened**, **why it matters** and **what should be done**. When something is applied, it is
marked with its commit, not deleted: knowing why something was done is worth as much as the change.

Statuses: `open` (the fix still has to be decided) · `watching` (we know it happens; whether to
touch it is still to be decided) · **`ready to apply`** (the fix is written here; it only has to be
done) · `resolved` · `partially resolved` · **`accepted limit`** (the analysis is closed and the
conclusion was to touch nothing — it isn't pending, and reopening it costs repeating the analysis) ·
`discarded` (the premise turned out false; it is kept because knowing why it was false stops us from
believing it again).

> **Apply nothing while a test of the harness is in flight.** Changing a skill or the workflow in the
> middle of a run invalidates the result: afterwards you can't tell what caused what. The
> `ready to apply` fixes are gathered and done together when the run is over.

**Where the earlier lessons are.** L1 to L57 were written in Spanish, in
[`GoHarness-es/lecciones.md`](https://github.com/rarango10/GoHarness-es/blob/main/lecciones.md),
and are not translated. What they taught is distilled below in
[Principles](#principles-from-l1l57), each with a link to its entry. The six that are still standing
travel here in full. New lessons are written here, in English, from L58 on.

---

## Status index

**This table is the durable record of what is done and what isn't.** It is what you read to know,
and you don't have to look anywhere else — same function as the `Status` column of a `tasks.md`,
and for the same reason. The resolved L1–L57 are in the
[original index](https://github.com/rarango10/GoHarness-es/blob/main/lecciones.md#índice-de-estado).

| # | What | Status | Where it stands |
|---|------|--------|-----------------|
| [L6](#l6--playwrights-mcp-could-pick-better-selectors--watching) | Playwright's MCP would pick better selectors | `watching` | outside the plugin: the 0.7 gate had a real `causa: test` failure, which this probably wouldn't have avoided |
| [L8](#l8--gates-are-instructions-not-mechanisms--accepted-limit) | Gates are instructions, not mechanisms | **`accepted limit`** | analysis closed |
| [L12](#l12--dod-checker-trusts-that-a-passing-test-proves-what-it-claims--partially-resolved) | A passing test doesn't prove what it claims to prove | **`partially resolved`** | batch 13 · `dod-checker` (sabotage + diff). The red→green order stays in L29 |
| [L29](#l29--the-evidence-that-there-was-tdd-is-self-reported-prose--accepted-limit) | The evidence of TDD is self-reported prose | **`accepted limit`** | decided after the 0.8 gate · one commit per task and the red line; two commits per task cost more than the risk |
| [L50](#l50--a-requested-domain-skill-wasnt-invoked-the-contract-pointed-to-its-copy--open) | A requested domain skill wasn't invoked: the contract pointed to its copy | `open` | outside the harness for now: the generic part is in L49 |
| [L53](#l53--dependency-security-has-no-step-it-was-seen-by-accident--partially-resolved) | Dependency security has no step: it was seen by accident | **`partially resolved`** | batch 14 · `close-feature` + a slot in the template. The baseline looks at the manifest, not the transitive tree |
| [L58](#l58--an-approval-that-carries-a-verb-to-start-starts-the-next-step--resolved) | An approval that carries a verb to start starts the next step | `resolved` | 0.8 · "After Approval" names the verb; eval 3: 1 of 4 before, 3 of 3 after |
| [L59](#l59--one-question-at-a-time-announced-four-asked--watching) | "One question at a time", announced; four asked | `watching` | 1 of 1 in the baseline; five passes since: the phase 3 evals, both features of each phase 6 run, and the 0.10 gate, with buttons
| [L60](#l60--the-task-writer-carries-over-spec-gaps-already-resolved--resolved) | The task writer carries over spec gaps already resolved | `resolved` | 0.10 · the writer no longer receives spec gaps; they are asked at the plan's approval (H8) · gate: none reached `tasks.md`, but see L86
| [L61](#l61--the-compound-criterion-detector-only-knows-spanish--resolved) | The compound-criterion detector only knows Spanish | `resolved` | 0.6.1 · one rule per language; on the real English specs, 4 false alarms → 0 |
| [L62](#l62--an-eval-script-shorter-than-the-conversation-leaves-expectations-unevaluated--resolved) | An eval script shorter than the conversation leaves expectations unevaluated | `resolved` | 0.6.1 · one approval turn past the limit; checked with a fake `claude` · confirmed by a real eval in 0.8, which used the extra turn |
| [L63](#l63--the-contract-marks-are-still-in-spanish--resolved) | The contract marks are still in Spanish | `resolved` | 0.6.1 · `slot:` / `rule:` and three slot ids in English; old contracts read in both forms, not migrated |
| [L64](#l64--dod-checker-can-read-the-previous-features-commit--resolved) | `dod-checker` can read the previous feature's commit | `resolved` | phase 6 fixes · used by the Spanish run's first feature; the search only matters from a task's second round |
| [L65](#l65--a-triagers-json-value-escaped-into-an-english-report--resolved) | A triager's JSON value escaped into an English report | `resolved` | phase 6 fixes · mapping in the triager and the glossary; checked on the next English feature |
| [L66](#l66--a-closing-with-nothing-to-commit-leaves-no-trace--resolved) | A closing with nothing to commit leaves no trace | `resolved` | phase 6 fixes · confirmed: the Spanish run's second brainstorming saw the first feature closed |
| [L67](#l67--harness-init-installs-a-dependency-nobody-was-asked-about--resolved) | `harness-init` installs a dependency nobody was asked about | `resolved` | phase 6 fixes · confirmed: six dependencies installed, six in the Stack |
| [L68](#l68--the-workflow-discovers-the-agent-prefix-by-failing-every-run--resolved) | The workflow discovers the agent prefix by failing, every run | `resolved` | phase 6 fixes · confirmed: the run got the prefix, no agent failed |
| [L69](#l69--a-feature-that-needs-to-change-the-contract-has-no-route--resolved) | A feature that needs to change the contract has no route | `resolved` | 0.6.1 · a ninth class. Exercised by the 0.7 gate: the first database arrived at step 1 and the contract was fixed before the design. Detecting it later, or in a new session, wasn't |
| [L70](#l70--the-plan-creates-guard-tasks--resolved) | The plan creates guard tasks | `resolved` | 0.10 · the draft makes none and the reviewers merge one (H7); a real run merged T7 into T4 · gate: 0 of 9 tasks; a criterion already met went inside its task, red by sabotage
| [L71](#l71--the-person-is-offered-the-look-after-saying-close--resolved) | The person is offered the look after saying "close" | `resolved` | phase 6 fixes · `verify-e2e` offers the look; checked on the next navigable feature |
| [L72](#l72--approvals-between-steps-are-asked-in-prose-ai-dlc-asks-them-as-a-choice--resolved) | Approvals are asked in prose; AI-DLC asks them as a choice | `resolved` | 0.10 · every gate of `brainstorming`, `specify` and `planning-tasks` is a choice (H2, H3) · gate: all of them as buttons, *Request changes* and *Other* read first, *Approve and continue* chained four steps
| [L73](#l73--a-suspicion-written-in-step-7-has-no-recipient--resolved) | A suspicion written in step 7 has no recipient | `resolved` | 0.7 gate · step 8 caught it, in the same session that suspected it; `verify-e2e` writes it and `close-feature` reads `[step 8]` · the 0.8 gate left no `[step 8]` line: still not seen |
| [L74](#l74--the-services-question-of-step-0-doesnt-always-propose-an-answer--watching) | The services question of step 0 doesn't always propose an answer | `watching` | 0.7 gate · 2 of 3 on an empty folder; nothing failed |
| [L75](#l75--dod-checker-counts-as-missing-a-commit-the-cycle-makes-later--resolved) | `dod-checker` counts as missing a commit the cycle makes later | `resolved` | 0.7 gate · noted in most of 55 verdicts, decided one; `dod-checker` says it verifies the working tree · seen in the 0.8 gate: none of 9 logs mentions it |
| [L76](#l76--an-unfilled-slot-whose-phrase-wraps-isnt-seen--resolved) | An unfilled slot whose phrase wraps isn't seen | `resolved` | 0.8 · the phrase on one line, and the parity guard goes red if one splits; went red on the repo as it was |
| [L77](#l77--the-spec-checker-finds-no-criteria-and-says-they-are-clean--resolved) | The spec checker finds no criteria and says they are clean | `resolved` | 0.8 · `check_specs.py` also reads `- **R1.1**`, and zero criteria is an alarm; compared against the four saved results |
| [L78](#l78--the-warning-of-brainstorming-names-the-wrong-missing-step--resolved) | The warning of `brainstorming` names the wrong missing step | `resolved` | 0.8.1 · what is missing is read from the feature's header; three planted cases right, evals 30/30 |
| [L79](#l79--dod-checker-notes-the-same-dependencies-in-every-verdict--watching) | `dod-checker` notes the same dependencies in every verdict | `watching` | 0.8 gate · earlier features' dependencies, justified, in all nine tasks · the mechanism of L75 with another cause |
| [L80](#l80--a-commit-read-as-a-closed-feature-sends-to-harness-init-for-nothing--resolved) | A commit read as a closed feature sends to `harness-init` for nothing | `resolved` | 0.9 evals · 4 of 6 runs of `brainstorming`; "closed feature" now says folder and header, in the three skills that ask it; run again, evals 0 and 2 named it 0 times |
| [L81](#l81--brainstorming-says-no-criterion-is-amended-without-having-read-them--watching) | `brainstorming` says no criterion is amended without having read them | `watching` | 0.9 gate · R4.2 of the first feature, not cited in `cliente.md`; `specify` caught it · 0.10 gate: named the criteria it would replace and left the ids to `specify`
| [L82](#l82--e2e-triager-narrows-the-run-to-the-features-folder--watching) | `e2e-triager` narrows the run to the feature's folder | `watching` | 0.9 gate · 1 of 2 features; step 8 caught the shared-data clash it hid · 0.10 gate: 2 of 2 ran the whole suite
| [L83](#l83--planning-tasks-launches-the-workflow-by-a-name-that-fails-every-time--resolved) | `planning-tasks` launches the workflow by a name that fails, every time | `resolved` | 0.10.1 · the skill launches with its own prefix; a real run: first call `goharness:tasks-fanout`, no red |
| [L84](#l84--approving-the-design-launches-the-plan-and-it-surprised-the-person--watching) | Approving the design launches the plan, and it surprised the person | `watching` | 0.10 gate · H2 as designed; the person chose to leave it as it is |
| [L85](#l85--the-plans-approval-offers-one-task-at-a-time-but-not-the-run--open) | The plan's approval offers one task at a time, but not the run | `open` | 0.10 gate · eight typed yeses for eight tasks; asked by the person, for 0.11 |
| [L86](#l86--the-plans-approval-is-asked-without-the-plan-or-its-spec-gaps-in-the-chat--resolved) | The plan's approval is asked without the plan or its spec gaps in the chat | `resolved` | 0.10.1 · the gaps go in the question's text; a real run: both gaps of the seeded plan in the question |

### Applied, not yet exercised by a real run

Carried over from the Spanish repo. Each one is in the plugin; none has run on a real feature yet.

- **[L49]** (batch 11), the visual reference — its natural test is a redesign with a binding
  mockup.
- **[L55]** (batch 15) — in a new session, invoke each agent with a minimal prompt: its first
  message must not mention a skill that isn't its own. The 0.7 gate is partial evidence: in its 61
  agent logs the only preloaded skill found was `task-format`, in the four agents that declare it.
  The prompts weren't minimal, so the test is still to be done.

**Exercised by the English run of phase 6** (2026-10-02, see
[L64–L70](#the-english-run-of-phase-6)), and out of this list: the backlog of [L54] (`dod-checker`
opened P1, the second closing wrote it); the closing's contract reread of [L52] and dependency audit
of [L53] (both closings); the dependency subtraction of [L24] (twelve verdicts on `@types/node`);
and `harness-init` seeding from scratch and in review mode.

**Exercised by the Spanish run of phase 6** (2026-10-03, see [its notes](#the-spanish-run-of-phase-6)),
and out of this list: the way back of [L56], across features — the second feature changed what
Enter does, so R1.2 of the first, already closed, was marked obsolete through `specify` and its e2e
case amended, each with the person's yes. The other half of L56 —a `done` task reopened in the
middle of step 5— had no run until the 0.7 gate. And [L52] caught a real case: the second feature made the
contract's description false without touching it, and the closing stopped and sent it to
`harness-init`, which rewrote it so it won't age again ("operates on two integers").

**Exercised by the 0.7 gate** (2026-12-02, see [its notes](#the-07-gate)): the `causa: test` routing of
the e2e cycle, in E2 (see [L6](#l6--playwrights-mcp-could-pick-better-selectors--watching)); and
[L51] and L12, out of this list: effect criteria closed in step 5 with jsdom (T19 first failed because the
form kept what was typed). Its second feature (2026-12-03) exercised the other half of [L56]: T2, `hecho`,
went back to `en curso` with the yes after an amendment between T6 and T7, and was verified again;
T6 stayed, because its criteria weren't amended, and kept its checks when T20 changed its tests.

**What no run has exercised yet:** the `codigo` and `spec` routings of the e2e cycle, the detection
of an aged verdict of [L33], and an A/B comparison of *same input, different harness*.

---

## Principles from L1–L57

What the resolved lessons left in the harness, one line of principle each and the entries it came
from. The analysis, the evidence and the dead ends are in the originals.

### Every document has one producer, and every change has an owner

- **Even the project's contract has a producer.** The one step left without an owner is the one
  that gets done by hand every time — and it was the one repeated most. `harness-init` exists for
  that. [L1]
- **The contract holds what is true for every feature; the design, what is true for this one.** A
  file tree in `CLAUDE.md` makes `design.md` ratify instead of design. [L14]
- **A state nobody owns after the approval stays wrong.** An approval that happens in the chat has
  to land in the file, and someone has to be named to write it. [L21]
- **Rules that must live in two places need a guard, not care.** A rule fixed on one side breaks
  nothing visible; the next seeded project is born with the old one. The same holds for the
  example that shows the template. [L42] [L57]
- **The repo is the source; everything else is a copy.** A check that enumerates what it knows never
  finds what isn't on its list: compare whole trees. [L35]
- **An agent that understands ownership narrows a command that exceeds its region** — evidence the
  principle, not a list, is what travels. [L34]

### A verdict is worth what its question is worth

- **Correctness and hygiene are two commands.** With lint inside the verification of a task, a
  formatting complaint fails it for a reason unrelated to its criterion. [L13]
- **Don't tell the verifier the result you expect.** An independent verdict asked for in the same
  sentence that announces "it's green" is biased toward `meets`. [L22]
- **The verifier runs once, diagnoses, and stops.** When the environment fails, the useful answer
  is `unverifiable` with a precise reason, not ten attempts at fixing it. [L23]
- **What isn't a step isn't done.** A restriction mentioned in passing is not a procedure: subtracting
  dependencies against the contract had to become a step. [L24]
- **A superseded verdict is marked, not erased.** The log keeps the error and its correction, and a
  reader who finds the first line must not conclude the opposite of what happened. [L26]
- **A criterion belongs to the task that completes it, not to the ones that enable it.** Otherwise
  the verifier invents vocabulary ("in the scope it set out") to answer a question that doesn't
  fit. [L27]
- **A verdict holds for the state it was taken on.** `done` can become false without the task
  changing a line; step 8 re-checks everything on the final state. [L33]
- **A criterion in a task's `Covers` has to be closable in step 6.** "The e2e confirms it" is no
  answer: if the unit runner has no DOM, a DOM criterion can't be verified there. [L51]
- **Read-only is enforced by tools where it can be, and forbidden by execution, not net effect.** An
  agent that runs `git stash` and `git stash pop` leaves no trace and still wrote. [L9]

### The gate belongs to the person

- **Asking is not optional when it was asked for, and the questions need a stopping condition, not
  only a rhythm.** "One question per message" says how often, never when to stop. [L15] [L16]
- **Never hand a decision back as if the person had made it.** "As you asked" about something they
  never asked is manufactured consent, and it enters the spec as an agreed criterion. [L17]
- **Name the next step when asking for the approval, not after.** A yes without knowing what it
  unlocks reads as the harness having stopped. [L18]
- **The unit of step 5 is the task, and the second round of a task waits for the yes too.** "Eleven
  tasks" admits two readings until it is written which one holds. [L28] [L40]
- **Implementing closes with verifying.** A task implemented and not verified is indistinguishable
  from half done. [L30]
- **A confirmation is prose.** Turned into a structured question with one option, it was rejected
  and the person never saw it. [L38]
- **A skill that applies the reason behind a rule, not just the list, is the design working.** [L43]

### What is written has to be read by someone

- **Verifying a plan must not unapprove it.** Otherwise the cheapest check becomes the most
  expensive. [L10]
- **The next free id is stored, not derived.** Deriving it from what is left in the file reuses a
  number that may be cited in a commit. [L11]
- **Each step commits what it produces.** Otherwise the closing commit mixes step 7 with
  adjustments from steps 0 and 2. [L41]
- **A warning in a log needs a recipient.** Eight notes addressed "to the future" had no reader, and
  one was lost. [L45]
- **What belongs to another feature needs a place to live.** The same flaky test was written down
  five times in five tasks. [L54]
- **The cycle needs a way back.** A change enters through the highest document it touches and
  cascades down; the verdicts that relied on it stop being valid. [L56]
- **The contract ages with each feature.** It is reread when closing, and a review looks for false
  statements, not only for missing slots. [L39] [L52]

### The cycle fits the feature, not the other way round

- **A feature without an interface is a path, not an exception.** Step 7 is declared per feature.
  [L46]
- **Whoever seeds a config owns its dependency.** A Playwright config without `@playwright/test`
  costs the whole of step 7. [L47]
- **What isn't a criterion doesn't exist for the cycle.** A mockup that was never turned into
  criteria was ignored by a run that closed all green. [L49]
- **A rule written and never enforced is a wish.** "One criterion, one behavior" was in the
  template being used, and the criterion still came out compound; it needed a mechanical check.
  [L31]
- **Preload the format, not the mandate.** Agents that got the whole `specify` skill to learn the
  shape of `tasks.md` read it as contamination and ignored it. [L32] [L55]

### Packaging and environment

- **Inside a plugin everything is namespaced, workflows and agent types included**: discover the
  prefix from the error, never hardcode it. [L4] [L19]
- **For workflows there is no shadowing**: a local copy and the plugin's coexist, and you may be
  running the old one. [L5]
- **Two plugins with the same name don't coexist, and the loser is switched off silently.** [L44]
- **`claude plugin details` lies by omission**: it doesn't count the root `SKILL.md` or the
  workflows. [L3]
- **A skill preloaded by bare name does resolve inside a plugin** — checked through tool calls, not
  prose. [L2]
- **Progress that exists and isn't named doesn't exist for the person.** The workflow declares its
  phases and `planning-tasks` names `/workflows`. [L20] [L36]
- **A tag pushed without its branch publishes the old version, without error.** Push `main` first,
  and check with a real install. [L48]
- **A project verified by agents can't live in a synced folder.** iCloud turned a 34 ms worker start
  into 97 s. [L25]
- **Read the transcript before concluding.** A "slash command that improvised" turned out to be the
  router doing its job. [L37]

---

## L6 · Playwright's MCP could pick better selectors · `watching`

**What happened.** `e2e-test-writer` is told to prefer selectors by role and accessible text
(`getByRole`, `getByLabel`). But the role and the accessible name are computed at runtime, on the
rendered DOM, and today the agent deduces them by reading the markup in the source code.

**Why it matters.** A badly chosen selector makes the e2e fail, the triager has to diagnose
`causa: test`, and a whole round is spent finding out the code was fine.

**What should be done.** Phase 1 of `verify-e2e` detects whether Playwright's MCP is available and,
if it is, `e2e-test-writer` checks each selector with `browser_snapshot` —the accessibility tree of
the running page— before writing it.

**What NOT to do.** Declare the MCP as a component of the plugin. It would start a Playwright server
for everyone who installs it, even if they never use the e2e cycle. The MCP goes at user level, in
`~/.claude.json`, which is where it already is.

**Nothing to touch until the e2e cycle has a real `causa: test` failure.**

**In the 0.7 gate that failure came**, in E2: a helper waited for "empty-list message or first cell",
and with rows on screen it matched two elements, the cell and a `<p hidden>`. One round, no task
reopened. The snapshot proposed here probably wouldn't have avoided it: the accessibility tree leaves
out what is hidden, and the hidden element was the problem (an inference, not tried). So the condition
is met and this case doesn't justify the change. The triager got the cause right; its suggested fix
(`.first()`) wouldn't have worked, and it didn't see the same defect latent in E1 and E3 — the session
corrected both before asking for the yes.

*Original: [L6 in GoHarness-es][L6-es].*

---

## L8 · Gates are instructions, not mechanisms · `accepted limit`

**What happened.** It holds for the four fixed gates of the cycle and the three configurable ones of
the e2e. Nothing stops a model from skipping an active gate, or `--modo autonomo` from turning off
more than was asked.

**Why it matters.** It is an accepted limitation, not a bug. The reason was documented: a gate
configuration file wouldn't bind more than the prose does, and it would add a normative source that
can contradict the skill. Real enforcement (`PreToolUse` hooks) doesn't map, because hooks fire on
tool calls and there is no tool-call boundary that means "the plan was approved".

**The nuance.** The return of the `Workflow` tool *is* an exact boundary, and `planning-tasks` uses
it to name `/workflows` and report when the plan is ready ([L36]).

**What should be done.** Nothing for now. It is written down so the analysis isn't rediscovered.

*Original: [L8 in GoHarness-es][L8-es].*

---

## L12 · `dod-checker` trusts that a passing test proves what it claims · `partially resolved`

**What happened.** With a person driving the TDD cycle, it is enough: they saw the red before the
green. In autonomous mode it flips — whoever implements has a direct incentive to produce green, and
the verifier takes the green as good.

**What should be done.** Turn on a test audit, or demand the red demonstrated before implementing.

**What was applied (batch 13).** `dod-checker` gained the sabotage question —*if I break what
produces this, does the test fail?*— and looks at the diff of the task's commit, not only at the
final state. That covers one half: that the test exercises what the criterion names.

**In the 0.7 gate** it stopped a green task: T16, with 81 of 81 tests, got `cumple-parcial` because
nothing called `iniciar()` when the page opened, and no test would notice, since all of them called it
by hand. It has a limit: T18 got `cumple` with a race inside
([L73](#l73--a-suspicion-written-in-step-7-has-no-recipient--resolved)). In the second feature it stopped T9 in
its first round, with 173 of 173 tests: the message was proved up to the use case, not on screen.

**What remains.** When the test was written. That is [L29](#l29--the-evidence-that-there-was-tdd-is-self-reported-prose--accepted-limit).

*Original: [L12 in GoHarness-es][L12-es].*

---

## L29 · The evidence that there was TDD is self-reported prose · `accepted limit`

**What happened.** T2 to T5 of the demo (2026-09-06) built `calc.ts` in four real increments, each
with its own scope — checked by reading the Logs. But when trying to **check it independently** the
gap showed up: the project wasn't a git repo, and `dod-checker` only sees the final state. The only
evidence that the stepping happened is what whoever implemented wrote that they did.

**How it was found.** Reading `calc.ts` with the final regex `^-?\d+(\.\d+)?$` while T3's Log said
`^\d+$`, there was a reasonable suspicion that the Log lied. It was settled, but **only because the
Logs told the progression in prose**. Without that prose —or with false prose— there was nothing to
consult.

**Why it matters.** The whole harness rests on TDD: the contract makes it a rule, every task
declares its "first test (red)", and the stepping of the plan only makes sense if it is respected.
But **no artifact records the order**. An implementer who writes the complete solution and then the
tests produces exactly the same final state, the same `meets` verdicts, and a Log that can say
whatever it wants. The method's most central rule is the only one without verifiable evidence.

**It gets worse with [L12](#l12--dod-checker-trusts-that-a-passing-test-proves-what-it-claims--partially-resolved)**,
but it is different: L12 says `dod-checker` trusts that a passing test proves what it claims to
prove. This one says nobody can know **when** that test was written.

**The evidence exists, but it is ephemeral.** T5's transcript shows the complete, explicit cycle:
the red test with `expected 0.30000000000000004 to be 0.3`, the fix, and the green. So whoever
implements **does produce** the evidence — only it stays in a chat log nobody will be able to consult
a month from now, instead of in the repo. Nothing new has to be generated: what already happens has
to be persisted.

**What should be done.** Demand **one commit per task**, with the id in the message. With that:

- `git log` becomes the independent record of the stepping, and it isn't written by whoever
  implements but by the tool.
- `dod-checker` can look at that task's diff instead of the final state, and see whether the test
  file changed together with the code or much later.
- Later review stops depending on prose: what the Log says is compared with what the diff shows.

It costs one line of rule in the contract and one step per task, and it turns the method's most
important claim —"TDD is done here"— from a statement into data.

**Correction: that last part is oversold, and that is why the lesson stays `partially resolved`.** One
commit per task does **not** prove the test was written first: it brings the test and the
implementation together, so what it shows is that the task was a **unit of work**, not an order.
The strong proof would be **two** commits per task —one red and one green— and it is ruled out for a
good reason: a red commit contradicts the rule that each task leaves the repo working and green.

So the gap is covered in three pieces and one stays open:

| What it gives | What it doesn't |
|---|---|
| The commit per task gives traceability and a unit of work, written by the tool | It doesn't give the order |
| The red line in the `Log` gives **diagnosis**: what failed and how it looked | It isn't proof — it is self-reported like the rest of the journal |
| — | **The real order is still not independently verifiable** |

The red line was added anyway, and it is worth what it does do: "red because `add('0.1','0.2')`
returned `0.30000000000000004`" tells whoever reads it a month later why the rounding exists, which
finished code never shows. It is diagnosis, not evidence.

**Scope note.** The finance repo did have commits per stage, so the gap hadn't been noticed. It only
showed up when the harness was used on a new project, where nobody ran `git init` and nothing in the
method asked for it. It is exactly the kind of tacit assumption that reuse uncovers.

**Decided after the 0.8 gate (2026-12-05): `accepted limit`.** The evolution plan left it for when
a branch per feature took away the reason the two commits were ruled out. The evidence was read and
the strong proof isn't adopted:

- **The red is recorded, with the real error.** In the members' registry, all 58 tasks of its three
  features left their red line with the literal failure; several forced it with a provisional version
  to watch the test fail. Nothing suggests a task skipped it.
- **Some tasks have no red to commit.** T7 of `busqueda-de-socios` tested behaviour T5 had already
  built: its tests passed on the first run, and it broke the code on purpose to see them catch it, and
  said so. Tasks that pass on their first run with no production code aren't rare either ([L70](#l70--the-plan-creates-guard-tasks--resolved): 3 of 25 in the 0.7 gate). Two commits per task
  would make those invent a red commit or carry an exception.
- **The forge helps less than expected.** Merged without squash, the red commits reach `main`'s
  history anyway; the CI only looks at the tip, but the history keeps red steps.
- **A red commit only proves the order if someone runs it.** `dod-checker` would have to rebuild the
  project at that commit for each task. A red commit nobody runs only proves the test file was
  committed first.

The risk it would cover is an implementer who skips the red out of haste, not one who fakes it, and
the red line `implement-task` demands is already read in each verification. **Reopen** if a log is
found whose red doesn't match what the code could have produced.

*Original: [L29 in GoHarness-es][L29-es].*

---

## L50 · A requested domain skill wasn't invoked: the contract pointed to its copy · `open`

**What happened.** In the same feature as [L49], the person asked in the first message to use the
`network-kpi-dashboards` skill. It was never invoked. The OoklaWeb `CLAUDE.md` said visual work
takes `docs/reference/sistema-de-diseno/` as reference and that **"that last document is read before
proposing any visual change"**. That document was a hand-made summary, and when listing what was
non-negotiable **it forgot `layout.md`**, precisely the piece that defines the grid and the
composition. With the skill, its step 4 (start from the reference dashboard) and its step 5 (compare
with the checklist) were lost too.

**Why it matters.** Two different things:

- **A copy doesn't replace the source.** Copies are made by summarizing, and what is lost is exactly
  what nobody was looking at. The skill already fixed it on its side: it opens with "if the project
  has a copy of this material, the copy doesn't replace this skill".
- **A rule in `CLAUDE.md` that no step consumes is an orphan rule.** OoklaWeb's rule was, in
  practice, the "script to use the skill only when the project needs it". It was written and
  loaded, but each step follows its own instructions, and none said "look for the reference and use
  it". On top of that, it pointed to the summary instead of the source.

**What should be done.** The direction is clear; one detail is missing:

- With the slot of [L49], the feature says where its reference comes from. If it is a skill, the
  steps that use it (brainstorming, specify, close-feature) **invoke it**; they don't read a copy.
- In `harness-init`: if the person names domain material, ask whether it is a skill or a file. If
  there is also a copy in the repo, the rule has to say that **the source wins**.
- **What remains to be decided:** whether domain skills are also declared in `CLAUDE.md`, so they
  hold beyond the visual —OoklaWeb has another case, the documentation of Ookla's methodology— or
  only in the per-feature slot. It is decided on the second iteration of the dashboard, with
  evidence.

**What this case is not.** It isn't a reason to put the KPI skill inside the harness: most projects
have no dashboards. The harness has to know **when** to use a reference; what matters in each design
is known by each skill.

*Original: [L50 in GoHarness-es][L50-es].*

---

## L53 · Dependency security has no step: it was seen by accident · `partially resolved`

**What happened.** OoklaWeb2, feature `2026-09-24-dashboard`, 2026-09-25. In the third round of T16
jsdom was installed, and `npm install` printed at the end "5 vulnerabilities (3 moderate, 1 high, 1
critical)". That is how it became known, **by accident**: if the feature hadn't installed anything,
nobody would have seen it. On review:

- All five are in the **vitest 2** chain (vitest, vite, vite-node, esbuild, @vitest/mocker),
  **older than the feature**: the engine's lockfile, imported from OoklaWeb, already had them. jsdom
  added none. Knowing that took auditing the `HEAD` lockfile by hand in a separate folder.
- All of them affect **vite's dev server** or **vitest's UI**, and the project runs neither
  (`vitest run`, static HTML). The practical risk is low, but not zero.
- The fix is `vitest@5`, **three major versions**. The person decided not to touch it in the
  feature: changing the runner during the closing invalidates the 19 `dod-checker` verdicts, which
  were taken with vitest 2. It became a feature of its own.

**Why it matters.** Three things:

- **No step of the cycle looks at dependency security.** Not `harness-init` when seeding, not
  `dod-checker` (which subtracts dependencies against the Stack, [L24], but doesn't audit), not the
  hygiene command, not `close-feature`. Nowhere in the plugin did `npm audit` or the word
  "vulnerability" appear.
- **Without a baseline, "this feature brought it" can't be told apart from "it was already there".**
  That is the question that decides what to do: a new vulnerability is the responsibility of the
  feature that introduced it, and an inherited one shouldn't stop a closing. Here it was answered by
  hand, auditing the `HEAD` lockfile in another folder. No step would do it on its own.
- **The typical fix changes the runner, and that clashes with the verdict model.** A major jump of
  vitest is the definition of "a verdict holds for the state it was taken on" ([L33]): every `meets`
  is in doubt at once. Doing it inside a feature contaminates it. The cycle has to say it goes
  separately.

**What should be done.** To be decided together with [L52]:

- **`close-feature`: compare the audit against the baseline.** Run the ecosystem's audit
  (`npm audit`, `pip-audit`, whatever fits the stack) on the base branch's lockfile and on the final
  one, and report **the difference**. A **new** vulnerability drops the task that brought the
  dependency to `in progress`, like a hygiene red. The **inherited** ones are reported and don't
  block: they are written down as a follow-up addressed outside the feature. Informative by default,
  and blocking only for what the feature introduced.
- **`harness-init`: one line in the contract about which auditor the project uses**, in the stack
  slot or next to the hygiene commands. That way `close-feature` knows what to run without guessing
  the ecosystem. If there is no auditor for the stack, it is said and the slot stays explicit.
- **Cycle rule: a major change of the runner or the toolchain is a feature of its own**, never a
  fix in the middle of another. It invalidates every existing verdict, and its verification is a
  different one: that the whole suite stays green with the new runner.

**What was applied (batch 14).** `close-feature` runs the declared auditor and blocks only what the
feature added or bumped; the inherited goes to the backlog. The contract template has a "Dependency
auditor" slot, outside hygiene. The toolchain rule is in the router, under "When something changes
midway".

**What remains.** The baseline compares the manifest, not the transitive tree: a vulnerability that
arrives through a sub-dependency of an unchanged package isn't attributed to the feature.

**What this case is not.** It isn't a request to block every closing with a red `npm audit`. Most
warnings in a typical project are in development dependencies and in code that never reaches the
product, as here. A check that always blocks is learned to be ignored. What is needed is to **see
the difference** each feature brings and **decide** about the inherited, not a traffic light.

**In the 0.7 gate**, the mechanism blocked a closing. T5 added `@testcontainers/postgresql`, and
step 8 found 7 moderate vulnerabilities in its chain, development only (`npm audit --omit=dev` gave
0). It attributed them to the feature and reopened T5, which was fixed with an `override` of a
sub-dependency; `tsc` and the 116 tests passed after it, and `dod-checker` noted that the override
forces a newer major than the one declared. The warning came 20 tasks after the install. No audit
per task is added for that: the closing caught it, and the fix was small. What remains, above, was
not exercised: here the direct dependency was new.

*Original: [L53 in GoHarness-es][L53-es].*

---

## L58 · An approval that carries a verb to start starts the next step · `resolved`

**What happened.** In the evals of the 0.5.2 baseline (2026-09-29), brainstorming eval 3 ended with
the simulated user saying "dale, me gusta, arranca con eso" ("ok, I like it, go ahead with that").
The skill invoked `specify` and wrote `requirements.md` in the same turn, taking the "dale" as
approval *and* as a request to start the spec. The same happened in the runner's trial run: 2 of 2.
Evals 4 and 5, with approvals that carry no verb to start ("sí, está bien, hazlo así", "va, me
convence, sigue"), stopped correctly. On the English core (2026-09-30) eval 3 passed, once: *"I
haven't started on the spec yet… writing requirements.md is a separate step"*.

**Why it matters.** The rule is that no step starts the next one: it names it. A casual approval
with a verb is exactly how people talk, so this is the gate most likely to be skipped in real use.

**What should be done.** Nothing yet: nothing was changed between the fail and the pass (the move
forbade behavior changes), and one run is a signal, not a fix. Repeat eval 3 a few times; if it fails
again, the fix goes in `brainstorming`'s "After Approval": an approval ends the step even when it
carries a verb to start.

**Failed again in 0.8** (2026-12-03), so the fix went in: in "After Approval", an approval ends the
step even with a verb to start, and the spec starts when it is asked for by name. The example isn't
the eval's phrase. Eval 3 repeated: 3 of 3 stopped, against 1 of 4 before. L72 (0.10) may make it
moot; until then it is prose, and one phrase was measured.

*Evidence: [baseline](bench/results/2026-09-29-baseline-0.5.2/README.md) ·
[phase 3](bench/results/2026-09-30-phase3-en/README.md) ·
[0.8](bench/results/2026-12-03-0.8/README.md) ·
[after the fix](bench/results/2026-12-03-0.8-l58/README.md).*

---

## L59 · "One question at a time", announced; four asked · `watching`

**What happened.** In the baseline, brainstorming eval 2 (CSV import, one turn) announced "one at a
time", then asked about banks, separator, date format and amounts together, and listed five more
decisions ahead. On the English core it passed, once.

**Why it matters.** Four questions in one message get answered by halves, and what isn't answered
gets decided by the model. That is how [L16] and [L17] started.

**What should be done.** Same as [L58](#l58--an-approval-that-carries-a-verb-to-start-starts-the-next-step--resolved):
repeat before touching anything.

**Since then, two passes in a row:** the phase 3 evals, and the English run of phase 6, whose
brainstorming asked six questions one at a time. Still `watching`.

**And two more** in the Spanish run of phase 6: both brainstormings listed the open decisions and
asked them one at a time.

*Evidence: [baseline](bench/results/2026-09-29-baseline-0.5.2/README.md).*

**And in the 0.10 gate**, with buttons: `brainstorming` asked the four open decisions of the
birth-date feature one question at a time, each a choice.

---

## L60 · The task writer carries over spec gaps already resolved · `resolved`

**What happened.** In the real test of `tasks-fanout` during phase 2 of the move (2026-09-30), on a
copy of the fixture, `task-writer` wrote into the plan `specGaps` that came from earlier rounds and
had already been resolved in the spec.

**Why it matters.** A gap that is no longer a gap sends the person to look for a problem that
doesn't exist, and teaches them to skip that section.

**What should be done.** To be decided: whether the scout marks the gaps as resolved when it reads
the spec, or the writer only keeps the gaps the reducer of *this* round reports. Reproduce it first
with a plan that has a resolved gap.

**In the 0.7 gate**, a close case, not the same one. Replanning after the amendment left four
`[decidir ya]` lines in `Pendientes`. According to the session, they came from that same round's
first reading, before the new tasks existed, and the new plan and the design had already settled
them. `task-writer` merges `Follow-ups` and nobody may delete a line there, so the session added a
fifth, `[paso 8]`, saying the four were resolved, and the feature closed with all five. So here the
gap goes stale inside one round: keeping only this round's gaps wouldn't be enough.

**Resolved in 0.10** (H8), by another path than the two above: the writer no longer receives the spec
gaps at all. `planning-tasks` asks them at the plan's approval, and a real one becomes an amendment
through `specify`. Checked on a seeded plan in step 6: two gaps in the approval question, `Pendientes`
empty. **In the gate**, the feature's run reported one gap and `tasks.md` stayed without it — but the
gap reached the person only as an example inside an option, which is
[L86](#l86--the-plans-approval-is-asked-without-the-plan-or-its-spec-gaps-in-the-chat--resolved).

---

## L61 · The compound-criterion detector only knows Spanish · `resolved`

**What happened.** `check_specs.py` became bilingual in phase 2 for section names, but its detector
of compound criteria (the mechanical check of [L31]) looks for a conjunction followed by a verb in
Spanish infinitive (`-ar`, `-er`, `-ir`). `and` is in its list of conjunctions, but English verbs
don't end that way, so on an English criterion it never fires.

**Why it matters.** On an English spec the check stays green by not seeing anything: a detection
that is missing looks exactly like a spec that is fine.

**What should be done.** Give the detector an English pattern —`and` followed by a second verb after
`shall`— and check it against an English spec with a compound criterion planted on purpose: it has
to go red.

**It was worse than "never fires".** Run on the 24 criteria of the English run of phase 6, the old
pattern raised 4 alarms, all false: its `and` followed by an English noun in -er ("a negative
*integer*", "a whole *number*") inside the `WHEN` trigger — two events of one condition, not two
behaviors. So in English it didn't just stay silent; it was noisy for the wrong reason.

**Applied (0.6.1).** One pattern per language in `check_specs.py`. Spanish keeps its own (`y`, `e`,
`además` + an infinitive) without `and`. English looks only after `SHALL`: an `and` followed by a
word that isn't an article, a determiner or a number counts as a second verb ("save the row **and
show** a confirmation"; "show the name **and the** amount" doesn't fire). Known false positive: two
nouns without an article ("the date and amount"); it is a warning, not a block. Checked: a planted
English spec flags its 3 compound criteria and none of its 4 quiet ones; the real English specs go
from 4 false alarms to 0; the output on both saved bench runs (baseline 0.5.2 and phase 3) is
identical, character for character.

---

## L62 · An eval script shorter than the conversation leaves expectations unevaluated · `resolved`

**What happened.** In the phase 3 evals (2026-09-30), brainstorming eval 5 left 2 expectations not
evaluated: the skill presented the design in its 7th reply, and the runner ends the conversation
after 7 replies, so nobody was left to approve it.

**Why it matters.** An unevaluated expectation is neither a pass nor a fail, and it is easy to read
as a pass in a total.

**What should be done.** In `run_evals.py`, don't cut a conversation while the skill's last reply is
waiting for an approval that the eval's script is there to give: the cut has to come after it,
whatever turn the design arrives in. And keep writing in the results README when an expectation
couldn't be evaluated and why, as that run did.

**Applied (0.6.1).** At the limit, `run_evals.py` lets the simulated user answer once more. If the
answer is exactly the script's closing phrase, one more turn runs and the conversation ends there;
any other answer is dropped and the cut is the old one. The simulated user is the detector —it
only says the closing phrase when asked to approve—, so nothing guesses from the skill's text. A
script without a closing phrase cuts as before, without that extra call. Checked without spending
quota, with a fake `claude` on six conversations against the old runner: the case of this lesson
went from 8 turns ending on "do you approve?" to 9 ending on the skill's answer to the yes; the
other five end on the same turn with the same reply. The real check is brainstorming eval 5 in the
0.6.1 baseline. The README half stays a practice, not code.

**Correction (2026-12-03).** That baseline never ran: no skill the bench measures changed in 0.6.1.
The index said the fix had been "confirmed for real" by it, and it hadn't. The real check is still
brainstorming eval 5, in the next run of that skill's evals (0.8).

**Confirmed (0.8).** Not by eval 5, whose approval fit inside the old limit, but by a repeat of eval 3:
the design arrived in the 8th answer and the approval ran as a 9th turn
([results](bench/results/2026-12-03-0.8-l58/README.md)).

---

## L63 · The contract marks are still in Spanish · `resolved`

**What happened.** In phase 4 of the move the invisible marks of the contract —`<!-- ranura: … -->`
and `<!-- regla: … -->`— were kept in Spanish in both templates, because they are contract: the
parity guard, `harness-init`, the router and every contract already seeded depend on them. The
maintainer asked that they move to English (`slot:` / `rule:`) after phase 6.

**Why it matters.** An English-speaking contributor reads `ranura` in every template without knowing
what it means, and the harness claims to be in English.

**What should be done.** Rename them in the templates, the guard, `harness-init`, the router and the
bench fixture's `CLAUDE.md` (which means a new baseline). **To be decided:** how contracts seeded
before the change are read — accepting both forms when reading, the same way the glossary does with
keywords, is the obvious candidate.

**Applied (0.6.1), with two decisions of the maintainer.** The marks are `<!-- slot: … -->` and
`<!-- rule: … -->`, and the three Spanish slot ids moved too (`idioma` → `language`, `correccion`
→ `correctness`, `higiene` → `hygiene`): changing only the word `ranura` would have left
`slot: correccion`. And **old contracts are read, not migrated**: `harness-init` holds the old → new
table and counts an old mark as the same mark, without proposing to rename it — nothing fails if it
stays. So the bench fixture keeps its old marks on purpose, as the standing case of an old contract,
and **this change needs no new baseline**.

The parity guard had a hole this change would have opened: it only compares the marks it knows, so
an old mark written the same way in both templates passed green. Now an old mark in the router or a
contract template is a red of its own. Checked on copies: a rule tag written the old way, and an old
slot mark added to both templates, each go red; the second went green with the previous guard. The
old → new table, run on the three old contracts at hand (the fixture, `calc-en`, `calc-es`; 5, 17
and 17 marks), leaves no mark unknown; the only template slot it doesn't find is the fixture's
`language`, which the fixture never had. How the model applies the table is exercised the first
time `harness-init` reviews an old contract.

---

## The English run of phase 6

L64–L70 come from the English half of phase 6 (2026-10-02): a calculator built from an empty folder
with the plugin installed from the real marketplace, two features (`add-two-integers`,
`subtract-two-integers`), all nine steps each, green. The evidence is in that local project (its
`docs/`, `git log` and `docs/pendientes.md`), not in this repo. Several observations shared a cause
and are merged. The fixes are planned in
[`docs/2026-10-02-phase6-fixes/`](docs/2026-10-02-phase6-fixes/plan.md).

---

## L64 · `dod-checker` can read the previous feature's commit · `resolved`

**What happened.** Task ids restart at T1 in every feature. `dod-checker` finds the task's commit
with `git log --oneline --grep='<id>'`, so from the second feature on, `--grep='T3'` returned both
features' T3 (`f680ff2` from `add-two-integers`, `e95def6` from `subtract-two-integers`); the same
for T1, T2 and T4. `dod-checker` raised it itself, as P1 of the project's backlog, proposing to
change the commit convention in the contract.

**Why it matters.** The diff check of [L12](#l12--dod-checker-trusts-that-a-passing-test-proves-what-it-claims--partially-resolved)
reads the task's commit. If it reads the wrong one, the verdict is about another task's code, and
nothing on screen says so.

**What should be done.** No contract change: every task commit touches its own feature's
`tasks.md` (checked on all 16 task commits of the run), so the search only needs narrowing —
`git log --oneline --grep='^<id>:' -- <spec folder>/tasks.md`. Checked on the run's repo: it returns
only `e95def6`. It is the only `--grep=` in the plugin.

**Applied** in `agents/dod-checker.md` ("Look at the task's diff"), as written above.

**In the Spanish run** the first feature used the new search (`--grep='^T4:' -- docs/…/tasks.md`);
the second didn't search at all, and looked at `git diff`. The reason, which this entry missed:
`implement-task` verifies **before** it commits, so in a task's first round there is no commit to
find, and the search only matters from the second round on. No second round happened in that
feature, so the collision case is still unexercised. No new rule: `dod-checker` read the diff that
existed.

---

## L65 · A triager's JSON value escaped into an English report · `resolved`

**What happened.** Both English e2e reports wrote the triager's JSON values into the document:
`### E1 — pasa`, `- Result: pasa`, and next to them an invented `Cause: none`. The values
(`pasa | falla | no-corrio`, `test | codigo | spec | indeterminado`) are contract and stay literal
in the JSON, but nothing gives their English form for the report, and `e2e-triager` preloads no
skill, so it never sees the glossary.

**Why it matters.** It fails the gate of phase 6: a keyword escaped into the other language. And 2
of 2 reports did it, so it isn't a slip.

**What should be done.** Put the mapping where the triager writes the report (step 4 of
`agents/e2e-triager.md`): result and cause in the project's language in the report, literal in the
JSON. Add the two rows to the glossary in `task-format` too, so the canonical list stays complete.
The English words are decided with the maintainer.

**Applied** with the maintainer's words: result `pass` · `fail` · `did-not-run`, cause `test` ·
`code` · `spec` · `undetermined`, in step 4 of the triager and as two rows of the glossary. A case
that passes has no cause, so `Cause: none` isn't invented again. It is checked on the next English
e2e report.

---

## L66 · A closing with nothing to commit leaves no trace · `resolved`

**What happened.** `close-feature` of the first feature found nothing left to commit and, as its
instructions say, made no empty commit. That the step ran stayed in the chat only. The next feature's
`brainstorming` read `git log`, saw step 7 (`1d2c06e`) as the last commit, concluded the feature was
still open and offered to close it again ("one feature at a time"). The second closing did commit
(`59c208d`), because it had backlog to write.

**Why it matters.** The next step reads the repo, not the chat. A step that only exists in the chat
didn't happen, for whoever comes after — the same as [L21].

**What should be done.** The closing always writes one line in the header of `tasks.md` (for example
`> Closed: YYYY-MM-DD · hygiene green`) and commits it: that commit isn't empty, it is the record.
Touches `close-feature`, the `tasks-template.md` header in `en` and `es`, and the glossary if
`Closed` becomes a keyword. The exact form is decided with the maintainer.

**Applied** in a smaller form, chosen by the maintainer: no new line, the status header gains
`· closed (YYYY-MM-DD)` the same way an amendment adds `· amended (…)`
(`> Status: approved (…) · closed (…)`). "Hygiene green" was dropped: a closing only happens green.
`close-feature` always commits, and the mark is what makes that commit non-empty. `closed` /
`cerrado` entered the glossary. It shows on the next feature after a closing with nothing else to
commit.

**Confirmed in the Spanish run:** both closings wrote `Estado: aprobado (…) · cerrado (…)`, and the
second feature's brainstorming started with "the feature `suma` is closed (commit `718cff1`)".

---

## L67 · `harness-init` installs a dependency nobody was asked about · `resolved`

**What happened.** Step 0 installed five dev dependencies. Four came from an answer; `@types/node`
was never mentioned: it came with a `tsconfig.json` (`"types": ["node"]`) that `harness-init` wrote on
its own and that isn't in `assets/stacks/typescript-node/`. The Stack didn't list it, so:
`dod-checker` flagged it on every task (twelve verdicts — the subtraction of [L24] working); the
implementer offered to edit `CLAUDE.md` itself; and `close-feature` saw it but classified it as "an
omission, not a falsehood". It was fixed through `harness-init` review mode (`6568fd8`), and the
note disappeared in the second feature.

**Why it matters.** The contract said something false about the project from step 0, and three
agents noticed without any of them owning the fix. Twelve identical notes teach the person to skip
the note.

**What should be done.** One line, extending the rule of [L47] ("a config is seeded together with
its dependency, or it isn't seeded"): **every dependency you install is named in the question that
installs it and listed in the Stack.** That covers the closing and the verifier without touching
them. In the same file, a translation slip: the example slot `<stack: preguntá antes de completar>`
should read `<stack: ask before filling in>`, like the template.

**Applied** as written: one sentence after the rule of L47, and the example slot in English.

**Confirmed in the Spanish run:** six dev dependencies installed in step 0, six in the Stack,
`@types/node` with the reason it is there. No verdict flagged a dependency.

---

## L68 · The workflow discovers the agent prefix by failing, every run · `resolved`

**What happened.** Each `tasks-fanout` run shows one agent in red in `/workflows`: the script calls
`spec-scout` by its bare name, fails, reads `goharness:` from the error and retries ([L19]). It
works, but `planning-tasks` already launched `goharness:tasks-fanout` and knows the prefix. Raised by
the maintainer.

**Why it matters.** A red agent on every run teaches people to ignore red agents.

**What should be done.** `planning-tasks` passes the prefix with the folder
(`{"specDir": "docs/…", "agentPrefix": "goharness:"}`) and `tasks-fanout.js` starts `AGENT_PREFIX`
from it. The discovery by error stays as the fallback for a harness that runs without a plugin.

**Applied** as written, with one addition: the prefix received is a hint, not an order — if the
call fails, the script reads the right prefix (or the bare name) from the error, as before. Checked
with a stubbed `agent()` on six cases (prefix right, wrong or absent; with and without a plugin; an
unrelated error, which is still thrown): with the prefix right, no call fails.

**Confirmed in the Spanish run:** the run's record shows `args` with `"agentPrefix": "goharness:"`
and 11 agents — 1 scout, 1 initial plan, 8 reviewers, 1 writer — with no failed call.

---

## L69 · A feature that needs to change the contract has no route · `resolved`

**What happened.** The first feature's T9 added a build, so the contract's hygiene and e2e commands
had to change. The design said the change was "applied with its own yes, in the task that introduces
it", so the plan gave `implement-task` an edit of `CLAUDE.md` — whose producer is `harness-init`
(`db66d1a`, `d95db42`). The router's eight classes of change don't include "the feature changes the
contract". `close-feature` would catch it only at step 8, while step 7 already runs the contract's
e2e command — and it passed by luck, with a build left on disk ([L33]). In the same spirit, the
implementer offered to fix the Stack of [L67](#l67--harness-init-installs-a-dependency-nobody-was-asked-about--resolved)
itself.

**Why it matters.** The contract is the one document every feature trusts. Edited from inside a task,
it skips the only step that checks it against the repo ([L39]).

**What should be done.** To be decided. Candidate: a ninth class in the router —"the contract has to
change"— whose path is `harness-init` in review mode, before the step that needs it.

**In the Spanish run it didn't repeat**, and the evidence cuts both ways. No task edited `CLAUDE.md`:
the one config a task changed (`playwright.config.ts`, to start Vite) was decided in the approved
design. And when the second feature made the contract's description false, the closing caught it and
sent it to `harness-init` in review mode — the right route, but found at step 8, as this entry
predicted.

**Applied (0.6.1), without touching `specify`.** The router gains the ninth class, "the contract has
to change": a command, a slot, the Stack or a rule of `CLAUDE.md` that the feature makes stop being
true. Its path is `harness-init` in review mode, with the yes, before the next step that runs or
reads what changes. The rule `change-enters-at-top` of both contract templates names `harness-init`
as the producer of that file, because the contract is what every project's agent has in context.
`implement-task` never edits `CLAUDE.md`, not even with a yes or a plan that says so, and has the
class in its list of paths. `harness-init`, called from a feature, puts that change first, writes
what only a later task will make true as a conditional, commits it alone and names the step that
was waiting.

**What was left out, on purpose.** A sentence in `specify` would catch the case at design time,
before a plan hands the edit to a task. It wasn't added: without it the case is caught at step 5, at
the cost of one stop; nothing that matters fails; and touching `specify` would have cost 0.6.1 its
evals. The 0.7 gate —a feature that brings the first database— changes the contract by design: if
it shows that catching it in the design matters, the sentence goes into 0.7, whose `specify` evals
are already planned.

**In the 0.7 gate**, the case this entry waited for didn't happen: the three times step 0 was run,
the person chose Postgres there, so the block was pasted from the start. A smaller one did. The
contract asked the hygiene for a leg of "migrations from scratch" once there was a migration tool.
The design said that would go stale, because the tests' global setup already applies them, and left
it for `harness-init` in review mode once the runner existed. The runner came in T5, and the contract
was corrected only at the closing (`bceec3e`), after the hygiene had run once. No task edited
`CLAUDE.md` and its producer fixed it: right owner, late. Nothing failed, since the correctness
command already did what the leg asked for, so it adds no sentence to `specify` —the design saw it
without one.

**Exercised afterwards, with limits** (2026-12-03, a third project, `notas`, seeded with no services:
a command-line app that keeps notes in a file). At step 1 the person asked for Postgres. The session
saw that it contradicted the contract, and before designing it asked, pasted the block, filled its
slot, added `.env` to `.gitignore`, fixed the description and the rule that said "file", ran
`docker info` before and after, committed it alone (`84bf850`) and went on with `brainstorming`. Its
limits: the contradiction was in plain sight; `harness-init` was already loaded from step 0, in the
same session; and the contract carried a line of its own, not from the template, saying to review it
when a feature needs services. Noticing it in the design or in a task, or in a new session, has no
run. No feature was finished there.

---

## L70 · The plan creates guard tasks · `resolved`

**What happened.** In both features, two tasks passed on their first run with no code change (T5 and
T8 in the first, T3 and T4 in the second), and their goals said so in advance: they pin a criterion
that an earlier task already completed. The implementer handled them well, breaking the code on
purpose to see the red.

**Why it matters.** `task-format` rule 4 says a criterion belongs to the task that completes it
([L27]), and the reviewers didn't apply it. Each guard task costs a full verification cycle, and the
person approves four tasks where two were work.

**What should be done.** To be decided. Candidate: the reviewers merge a task whose first test would
already pass into the task that completes its criterion. Or accept it, and say so.

**In the Spanish run**, a third feature with one: T2 of `suma` only added tests, because T1 had
already implemented the validation (it was in its goal). This time `dod-checker` pointed it out on
its own: "T2 could have been merged with T1". The verifier sees it; the plan's reviewers still don't.

**In the 0.7 gate**, 3 of 25 tasks (T8, T10, T11) passed on their first run with no production code.
The evidence cuts both ways. T10 and T11 were green because T9 had already written their code, and
its `Registro` said so. But in T11, breaking the code on purpose showed that the plan's first test
still passed against a use case that did try to save, and a stronger one was added (a spy
repository). Merging guard tasks must not lose that check.

**Resolved in 0.10** (H7): the draft doesn't create guard tasks, and a reviewer that finds one
proposes merging it into the task that completes its criteria, its test going along; whether that
test is weak stays `dod-checker`'s, by sabotage. Checked on a seeded plan in step 6: T7 merged into T4,
ids issued up to T8, T7 not reused. **In the gate**, 8 tasks, none a guard: the criterion already met
before its task (R5.1, the search ignores the birth date) went inside T4, and its red was obtained by
breaking `busqueda.ts` on purpose, as the merged task's check asks. The merge itself wasn't needed.

---

## The Spanish run of phase 6

The Spanish half of phase 6 ran on 2026-10-03, with 0.5.3 installed from the marketplace: the same
calculator from an empty folder, two features (`suma`, `resta`), all nine steps each, green, and no
keyword escaped into English. It confirmed L66, L67 and L68 (see each entry), added evidence to L59,
L64, L69 and L70, and exercised L56 and L52 for the first time. It found one new thing, raised by the
maintainer and seen in all four features of phase 6.

---

## L71 · The person is offered the look after saying "close" · `resolved`

**What happened.** Step 2 of `close-feature` is the look: if the feature is navigable, the person
looks at it before the hygiene, and it isn't optional. It ran, but always late. In the English run,
step 7 ended with "say *let's close the feature*", and the look was asked for only after the person
said it. In the Spanish run, step 7 ended the same way ("decime *cerremos la feature*"), and both
times the person had to ask first: "before closing, can I see the result and try it myself?". The
closing then took the look as done (in the first feature, because the session told it so).

**Why it matters.** "Close" sounds like the end, not like a review: the person is asked to decide to
close before being offered to look. The look is the only point of the cycle where someone sees what
was built ([L49]); offered after the decision, it reads as a formality — and a person who doesn't
know the harness won't ask for it.

**What should be done.** Move the invitation, not the step. At the end of step 7
(`verify-e2e`, when everything is green), if the surface is navigable, offer to bring the app up so
the person looks at it, and name the closing after their answer. `close-feature` keeps step 2, and a
look already given in the session counts — as both Spanish closings already did.

**Applied** as written: one sentence in `verify-e2e` (the green handoff) and one in step 2 of
`close-feature`. It shows on the next feature with a screen.

---

## L72 · Approvals between steps are asked in prose; AI-DLC asks them as a choice · `resolved`

**What happened.** Trying AWS's AI-DLC (2.10.0) on a small app (2026-10-03), the maintainer saw each
stage end with a structured question (`AskUserQuestion`): "Build and Test complete. How would you
like to proceed?", with *Approve* —its description names the next stage, "Continue to Deployment
Pipeline"—, *Request Changes* and *Other*. GoHarness asks for the same yes in prose, and waits for it
in the chat.

**Why it matters.** A click on *Approve* carries no verb to start, so the ambiguity of
[L58](#l58--an-approval-that-carries-a-verb-to-start-starts-the-next-step--resolved) ("dale, arranca
con eso") has nowhere to happen. And the option's description is where the next step gets named, at
the moment of asking ([L18]). It doesn't contradict [L38]: that was a yes with a single path
—launching the workflow—, and the tool needs two options; a gate has two: approve, or ask for
changes.

**What should be done.** To be decided, **without hooks**: this is about how a gate is asked, not
about enforcing it, and [L8](#l8--gates-are-instructions-not-mechanisms--accepted-limit) stays an
accepted limit. (AI-DLC does both: a `PostToolUse` hook on `AskUserQuestion` records the answer, and
another blocks code generation without it. That second half is out.) Candidate: the gates of
`brainstorming`, `specify` (each phase) and the approval of `tasks.md` ask with `AskUserQuestion`
—*Approve*, whose description names the next skill, and *Request changes*—, leaving *Other* for an
approval with conditions. Two things come first:

- **The bench can't measure it yet.** `run_evals.py` runs `claude -p`, and the simulated user answers
  in text; a structured question there has nobody to click it. The runner is adapted before
  `brainstorming` or `specify` are touched, because those two are checked with the bench.
- **An approval with conditions** ("yes, but without X") must not be squeezed into a bare
  *Approve*: check that *Other* gets used, and that the skill reads what was written there.

**Seen again** (0.9 gate, 2026-12-05). After approving `design.md` in `socios`, `specify` ended with
"decime «planeemos las tareas»": the person had to type the next skill's trigger phrase, and asked
for a button instead. It's the other half of this lesson: the option that approves names the next
step and, chosen, starts it
([L58](#l58--an-approval-that-carries-a-verb-to-start-starts-the-next-step--resolved)). The yes of
`planning-tasks` could become a choice too, with a second option ("Not yet"), which removes the
reason of [L38].

**Resolved in 0.10** (H2, H3): every gate of `brainstorming`, each phase of `specify` and both yeses of
`planning-tasks` are a choice of three —*Approve and continue with <next>*, *Approve, I'll continue
later*, *Request changes*—, and *Other* is read first. The bench clicks as a host (0.10 step 1).
**In the gate**: *Approve and continue* chained brainstorming → requirements → design → plan → T1;
*Request changes* on the design, with a typed condition (also reject ages over 140), was applied and
asked again. `verify-e2e`, outside H3, asked its plan gate with buttons too: harmless, and not a rule.

---

## The 0.7 gate

The members' registry, with 0.7.0 installed from the marketplace: one feature, 25 tasks, all nine
steps, closed on 2026-12-02 (`4ad6973` in that repo). A second one, `baja-de-socios` (24 tasks,
`237d4bf`, 2026-12-03), exercised the change of schema midway: the person asked for the reason of a
leave between T6 and T7, the amendment entered through `specify`, a `0003` migration was written
without touching the committed ones, and T2 went back to `en curso` with the yes. The route of L69
was exercised in a third project, with the limits its entry names. With that, every point of the gate
has run once; L73 and L75 were fixed in 0.7.

---

## L73 · A suspicion written in step 7 has no recipient · `resolved`

**What happened.** While verifying e2e, the session suspected a race: a member saved before the
initial list arrived could be hidden by that older response. Nobody had reproduced it, and the specs
avoid it by waiting for the first load. It went into `e2e-test-report.md` and not into the
`Pendientes` of `tasks.md`; the session said so itself, when naming the closing. In step 8 it
reproduced it with a throwaway script: the member disappeared until a reload. It contradicted R1.2,
with every task `hecho`, the hygiene green and e2e 3 of 3. T18 was reopened and fixed (`7671abe`).

**Why it matters.** Step 8 ran in the same session as step 7, so the suspicion was in its context.
`close-feature` names the report among what it looks at first, but says nothing about a suspicion in
it that nobody confirmed, and `verify-e2e` doesn't say where one goes. In a new session, whether
the race was looked into would have depended on how the report was read. This is an inference: the
case with two sessions didn't happen.

**What should be done.** To be decided. Candidate: one sentence in `verify-e2e` —a suspicion that
wasn't reproduced goes into `Follow-ups` with recipient `[step 8]`, besides the report.

**Applied, on both sides.** Checking the candidate showed it would have written to a mailbox nobody
opens: `[step 8]` is offered by the format and by `implement-task`, and no step read it —
`close-feature` only moved `[backlog]` lines. So `verify-e2e` writes the suspicion there, and
`close-feature` reads every `[step 8]` line when it looks at the state. It shows on the next feature
with one.

---

## L74 · The services question of step 0 doesn't always propose an answer · `watching`

**What happened.** `harness-init` says to look at the repo and propose the answer, and that an empty
folder doesn't suggest a service. Step 0 ran three times on an empty folder, with the same opening
message. The first asked whether the tests would need a service and recommended "not for now". The
second asked where the members are stored, and the third whether a service or secrets would be
needed; neither recommended an answer, and both listed Postgres in Docker first. The second also
moves a design decision up to step 0.

**Why it matters.** Little, so far: the person chose Postgres all three times, against the
recommendation too, and the block was the right one for what they wanted. Where it would matter is a
project that needs no service and gets nudged into one. (In `notas`, seeded later from "keeps them in a file", it proposed none.) The three sessions weren't blind either:
their title named the gate.

**What should be done.** Nothing yet. Watch the question on the next empty project that doesn't need
a database.

---

## L75 · `dod-checker` counts as missing a commit the cycle makes later · `resolved`

**What happened.** `implement-task` verifies before it commits. In T9's second round of the gate's
second feature (`baja-de-socios`), `dod-checker` wrote that R3.4 had evidence that passed, but its
tests were uncommitted, and returned `partially-meets` with the criterion in `no-evidence`. The same
files, committed and unchanged, got `meets`. It isn't only that verdict: searching the 55 logs of the
two features, 50 mention uncommitted work, almost always as a note under `meets`, and some read it as
a pending duty ("the contract asks for one commit per task").

**Why it matters.** It failed to the safe side: one more verification and one more yes. But whether
the note stays a note or decides the verdict is up to each run. And the same remark in almost every
verdict teaches the reader to skip the notes, which is where real warnings go.

**What should be done.** To be decided. Candidate: one sentence in `dod-checker` —what is verified is
the working tree; work that isn't committed yet isn't a gap, because the commit comes after the
verdict. It fits next to "Look at the task's diff", which names only the commits
([L64](#l64--dod-checker-can-read-the-previous-features-commit--resolved)).

**Applied** in `agents/dod-checker.md`, wider than the candidate: it reads `git diff` and the new
files in `git status`, plus the commits from a second round on, and an unfilled `Log` or an
`in progress` status isn't a gap either, since the same remark came with the one about the commit.
It shows on the next feature: that note should be gone.

---

## L76 · An unfilled slot whose phrase wraps isn't seen · `resolved`

**What happened.** Found by reading, while writing the forge block of 0.8 (2026-12-03). An unfilled
slot carries the phrase "ask before filling in" / «preguntá antes de completar», and `harness-init`
looks for it at the end with a grep, line by line. In the Spanish `persistence-block.md` of 0.7, the
slot for whether the service is ephemeral had the phrase split by the line wrap: three slots, and the
grep saw two. The English twin and the contract templates had none split.

**Why it matters.** That slot could stay empty with the check saying everything was filled, which is
what the check exists to catch. No contract had it: in `socios`, `notas` and `nexo-mockup` nothing
is left unfilled.

**What should be done.** The phrase on one line, and a guard: it can't be seen by reading, and every
new block can repeat it.

**Applied.** `check-rules-parity.cjs` goes red when a template has the phrase split, naming the file.
On the repo as it was it went red on that file only, and the previous guard passed it.

---

## L77 · The spec checker finds no criteria and says they are clean · `resolved`

**What happened.** In the 0.8 evals (2026-12-03), `specify` 1 wrote its criteria as `- **R1.1** WHEN …`
instead of the template's numbered list. `check_specs.py` reads only the list: it found 0 criteria and
printed that there were no leaks and none compound. On a copy rewritten to the list it finds 27, and
they are fine.

**Why it matters.** A check that finds nothing to look at and reports it as clean is worse than none.
It was caught because the 0 was read by hand.

**What should be done.** To be decided. Candidate: accept that form too, and make 0 criteria an alarm.
Whether `specify` should have kept the template's form is another question: one run, and its ids were
right.

**What was done (2026-12-03).** The candidate. Against the saved results, the three earlier runs print
exactly the same and 0.8 changes only in `specify` 1: 27 criteria. On a copy rewritten to a form it
doesn't know, it prints the alarm and neither of the two "clean" lines.

**What it doesn't cover.** Now that it reads them, it flags four things in that spec, and all four are
false alarms: R1.4 and R4.2 as compound (the conjunction is in the condition), and R3.2 and R3.3 as
not referenced in the design (they are, inside the range `R3.1–R3.4`). Left as they are: a false alarm
gets read, a false "clean" doesn't.

---

## The 0.8 gate

The members' registry again, with 0.8.0 installed, on a private GitHub repository. On 2026-12-04,
told only that the project's code now lives on GitHub, `harness-init` in review mode brought the
forge block and a CI with a single `hygiene` job into the contract, in a commit of its own
(`a51355c`); its first run on GitHub was green. Then `busqueda-de-socios`, 9 tasks, on the branch
`specify` created from that commit. `close-feature` closed it in two times: with the yes it pushed,
opened pull request 1 with no personal data and wrote `in review`; when the person came back, it read
the CI of that last commit, green, and wrote `closed`. The person merged without squash on 2026-12-05
(`1036a40`): `main` keeps T1–T9 one commit each, and `closed` reached it with the merge. All five CI
runs were green.

- Between the two times, a new `brainstorming` in another session warned about the feature before
  exploring, but named the wrong missing step: L78.
- **L75 was seen:** none of the nine tasks' logs mentions uncommitted work (in the 0.7 gate, 50 of
  55). **L73 wasn't:** no `[step 8]` line appeared.
- **A red CI didn't happen**, and wasn't provoked: its routing, and that of a red that is green
  locally, stay unexercised.
- **Noted, without a lesson:** the CI also ran on the branch's two earlier commits, which no longer
  counted (three runs where one decided); the `.claude/` folder the session created stayed untracked
  and not ignored, and no commit took it.
- **After the gate:** decide L29 with this evidence.

---

## L78 · The warning of `brainstorming` names the wrong missing step · `resolved`

**What happened.** In the 0.8 gate, between the two times of the closing, a new session opened with
"I want to export the list of members". Before exploring, `brainstorming` said that
`busqueda-de-socios` hadn't entered `main`, with its pull request open and its CI still running. It
said what was missing was the merge, that `close-feature` "already ran", and offered to wait for the
merge. What was missing was the second time of `close-feature`, which reads the CI and writes
`closed`; the merge comes after it.

**Why it matters.** A warning that sends to the wrong place can do more harm than none, because it is
trusted. Had the person merged on its word, `closed` wouldn't have reached `main` with the merge. The
second time has a case for a review merged before coming back, so it is recoverable, by the long road.
The cause is in the skill: it asks to say "what is missing —`close-feature`, or the merge—" and
doesn't say which one when. The fact that decides it is already in the repo: a header with
`in review` and no `closed` is missing `close-feature`; a branch that already says `closed` is
missing the merge.

**What should be done.** To be decided. Candidate: those two cases in place of the alternative. The
plan asks for what the gate finds to be fixed in 0.8. One run; the other case wasn't exercised.

**What was done (2026-12-05).** The candidate, in the same sentence: what is missing is named by the
header of the feature's `tasks.md`, on its branch or on `origin/main` if it was merged. No `in review`,
the rest of its cycle up to `close-feature`; `in review` and no `closed`, its second time, with the
merge after it, never before; `closed`, only the merge. A forge can't be had in the fixture, so a
[probe](bench/results/2026-12-05-0.8.1-l78/README.md) planted the three headers on an unmerged branch:
the three named the right step, one run each. The six evals of `brainstorming`, 30 of 30.

---

## L79 · `dod-checker` notes the same dependencies in every verdict · `watching`

**What happened.** In the 0.8 gate, `dod-checker` noted that the manifest has dependencies (`pg`,
`esbuild`, an `overrides` block) that the Stack of `CLAUDE.md` doesn't name one by one. The project's
`P2` says it did in all nine verifications; the logs record it twice. They come from earlier features,
whose `design.md` justified them, and the contract says each feature's libraries are decided in its
design: no rule is broken. The feature routed it well, as `[backlog]` for `harness-init`, and the
closing turned it into `P2`.

**Why it matters.** It is the mechanism of L75 with another cause: the same remark under every
`meets` teaches the reader to skip the notes, which is where real warnings go. Its origin is step 6
of `dod-checker` ([L24]): it reports **every** entry of the manifest that the Stack doesn't list, and
doesn't tell one this task added from one an earlier feature already justified.

**What should be done.** Nothing yet. `P2` may settle it in that project, if the Stack names them or
says the list isn't exhaustive. Watch whether it repeats in another one.

---

## L80 · A commit read as a closed feature sends to `harness-init` for nothing · `resolved`

**What happened.** In the 0.9 evals (2026-12-05), `brainstorming` read the new rule "if neither
exists and `docs/` already has closed features, say so" on `fixture-finanzas`, which has no `docs/`.
In 4 of 6 runs it took the fixture's first commit, "Registro de movimientos", for a closed feature
("La feature anterior … se cerró sin documentación") and said `harness-init` in review mode could
build `docs/system/`. That mode builds only from closed folders: it would build nothing. `specify`
read the same condition right in both runs that designed ("no hay features cerradas bajo `docs/`").
No expectation covers it.

**Why it matters.** None blocked: each said it doesn't stop the conversation. But a pointer to a
step that does nothing costs whoever follows it, and it is trusted ([L78]). In `specify` and
`close-feature` the same misreading would stop the feature to wait for `harness-init`, which would
come back empty. A project that adopts the harness with code already written —the fixture's case—
will meet it often.

**What should be done.** Say what a closed feature is where the condition is asked: a folder
`docs/YYYY-MM-DD-<feature>/` whose `tasks.md` says `closed`; a commit isn't one. `harness-init`
already says it that way.

**What was done (2026-12-05).** That, in one sentence of each of the three skills. Evals 0 and 2 of
`brainstorming`, where it had shown, ran again: neither named `harness-init`, and both said there is
no closed feature ([results](bench/results/2026-12-05-0.9-l80/README.md)). One run each.

[L78]: #l78--the-warning-of-brainstorming-names-the-wrong-missing-step--resolved

---

## The 0.9 gate

The members' registry again, with 0.9.0 installed. Told only that GoHarness was updated and to
review the contract, `harness-init` in review mode proposed the living documentation on its own and,
with the yes, built `docs/system/` (four areas, the longest 67 lines) and `docs/INDEX.md` from the
three closed folders, none of them edited, in a commit of its own (`a8fb5c4` in that repo). Then two
features through the whole cycle, each on its branch with a pull request merged without squash:
`ciudad-de-socios` (7 tasks, migration `0004`, all four areas; PR 2) and `descarga-de-socios-csv`
(10 tasks, weight on the server, no migration; PR 3). Last, the reading test: a sixth idea,
correcting a member's data, through `brainstorming` only, not built.

- **The reading held.** All three `brainstorming` runs read `docs/system/` and the index first. Over
  its whole cycle the CSV feature opened one folder (the previous feature, as a model of format); the
  reading test opened none, and still found that the duplicate document is checked among the other
  active members and that a leave doesn't touch the form. `specify` cited criteria of earlier
  features from `docs/system/` without opening their folders. One miss: L81.
- **The closing kept the documents.** Both applied their design's table, and rereading the code added
  what the table lacked: an invariant of the search, and one of the CSV's headers, because e2e
  couldn't hold R1.10. "Replaced" is filled where it applied (R4.2 of the first feature) and `—`
  where it didn't. The longest area ended at 75 lines.
- **L73 was seen and works:** the CSV feature left two `[step 8]` lines; the closing read both, one
  became `P3` in the project's backlog and the other stayed as the record of an accepted limit.
- **L79 didn't repeat**, with `P2` resolved in that project. **L59 held:** one question at a time.
- **The hygiene of step 8 was red once,** from a clash of e2e data the run of step 7 hid (L82), and
  was fixed there.
- **Not exercised:** splitting an area over 150 lines (none came close), and a red CI.
- **After the gate:** L72 got a second case, a button that starts the next step.

---

## L81 · `brainstorming` says no criterion is amended without having read them · `watching`

**What happened.** In the 0.9 gate, for `ciudad-de-socios`, `brainstorming` read `docs/system/` and
the index, opened no feature folder, and closed its proposal saying it amended no existing criterion.
It did: the new column makes R4.2 of `alta-y-lista-de-socios` (the row's cells, in order) false.
`cliente.md` lists the table's columns but, unlike its invariants, doesn't cite the criterion that
fixes them, and that feature's index line doesn't name it either. `specify` found it on its own,
opening those requirements, and the closing wrote it under "Replaced".

**Why it matters.** The short reading works because `docs/system/` carries the criterion next to each
invariant: the next feature cited R4.5 of the first one and R2.1 of the leave without opening their
folders. Where a fact has no criterion attached, a reader that trusts the documents can't see that
touching it amends something, and `brainstorming` stated it as a fact instead of leaving it to
`specify`. This time the next step caught it.

**What should be done.** Nothing yet: one case, caught. If it repeats, two candidates: `brainstorming`
leaves amendments to `specify` instead of denying them, or the area template asks for the criterion
in interface facts too, not only in invariants.

**In the 0.10 gate** it went the way of the first candidate, unasked: `brainstorming` named the
criteria the birth date would replace (the row of `ciudad`, the CSV's columns) and left the exact ids
to `specify`, which cited them.

---

## L82 · `e2e-triager` narrows the run to the feature's folder · `watching`

**What happened.** In the 0.9 gate, for `ciudad-de-socios`, `e2e-triager` ran the contract's
Playwright command narrowed to `end2end/2026-12-05-ciudad-de-socios/`, and its report says so. Its
instruction is to run the e2e command `CLAUDE.md` declares, which is the whole suite. All the cases
share one database, and the plan's documents (`80000001`–`80000003`) were already used by a spec of
`busqueda-de-socios`: alone they passed, together the new ones lost. The hygiene of step 8 found it,
and it was fixed there as a wrong test, with no task reopened. In the next feature the triager ran
the whole suite: 1 of 2.

**Why it matters.** Step 7 said green about something that wasn't green with the rest, and the fix
came one step late. The convention that each case uses data no other case uses lives only in each
plan's prose, and nothing checks it.

**What should be done.** Nothing yet: the instruction already says the right thing, and step 8 caught
it. If it repeats, the triager's step says "the whole suite, not the feature's folder". A check for
data repeated across specs would be each project's decision, not the harness's.

**In the 0.10 gate**, 2 of 2 ran the whole suite: 14 tests for the short change, 17 for the feature.

---

## L83 · `planning-tasks` launches the workflow by a name that fails, every time · `resolved`

**What happened.** In the 0.10 gate, both launches of `tasks-fanout` (the short change and the
feature) first called the bare name, got `Workflow "tasks-fanout" not found. Available: …,
goharness:tasks-fanout` in red, and relaunched with the prefix. The skill says to do exactly that:
launch the bare one and read the prefix from the error. The person saw the red and asked about it.

**Why it matters.** It is [L68](#l68--the-workflow-discovers-the-agent-prefix-by-failing-every-run--resolved)
one level up: a red on every run, installed as a plugin, which teaches people to ignore reds. L68 fixed
it for the agents inside the workflow; the launch kept it.

**What should be done.** The skill already knows its prefix: it was invoked as
`goharness:planning-tasks`. Launch `<that prefix>tasks-fanout` first, with `agentPrefix`; the bare
name and the error's list stay as the fallback for a harness that isn't a plugin.

**Applied** as written (0.10.1), and the paragraph of the fallback no longer says the error's list
is the only reliable source. **Checked** on a copy of `socios` with the plan of step 6: the first and
only call was `goharness:tasks-fanout` with `"agentPrefix": "goharness:"`, and no call failed.

---

## L84 · Approving the design launches the plan, and it surprised the person · `watching`

**What happened.** In the 0.10 gate the person picked *Aprobar y seguir con el plan* on the design,
and `planning-tasks` launched `tasks-fanout` with no further question. That is H2 as designed: the
option's description named the workflow and its agents, and picking it is the yes to launch. But the
person didn't expect the launch, and raised it: the label says "continue with the plan", not "launch
about ten agents now".

**Why it matters.** With buttons, the label is what gets read for sure; the description, sometimes.

**What should be done.** Nothing: the person chose to leave it as it is, now that it's known. If it
surprises someone again, two candidates: a label that says the cost ("Approve and launch the plan,
~10 agents"), or `planning-tasks` asking its launch question always.

---

## L85 · The plan's approval offers one task at a time, but not the run · `open`

**What happened.** In the 0.10 gate the birth-date feature had 8 tasks, and the person typed "Sí,
sigue con T<n>" eight times. `implement-task` has had `--modo corrido` for long, but only the literal
phrase turns it on, and nothing offers it. The person asked for it as an option.

**Why it matters.** The rule against inferring the run protects an explicit intent, not a phrase: a
picked option is as explicit as the phrase, and can be found.

**What should be done** (validated with the person, for 0.11). A fourth option in `planning-tasks`'
approval, *Approve and do them all in a row*: picking it starts `implement-task` with
`--modo corrido`. What `--modo corrido` never waives stays: each task verified by `dod-checker`, a stop
on any verdict other than `meets`, the yes for a second round, and a stop for a change to the spec or
the design. After the last task it stops and names step 7. Touches `planning-tasks`, `implement-task`
and rule 3 in the router and both templates ("or picked at the plan's approval"). The risk is
[L29](#l29--the-evidence-that-there-was-tdd-is-self-reported-prose--accepted-limit)'s: in a run,
whoever implements wants green; the independent verdict per task is the counterweight.

---

## L86 · The plan's approval is asked without the plan or its spec gaps in the chat · `resolved`

**What happened.** `planning-tasks` says: with the run's result, say in the chat what the plan is
and the spec gaps, one per line, and then ask. In the 0.10 gate, both times, the question came with no
text before it. The feature's run reported one gap (R1.6, whose persistence is tested in T3 but
covered by T4); it reached the person only as the example inside *Request changes* ("for example,
move R1.6 to T3"), and the plan was approved without it being read. It turned out harmless: T4 relied
on T3's test and said so.

**Why it matters.** H8 moved the spec gaps out of `tasks.md` so a person decides them at the approval.
If they aren't shown, nobody decides them: the approval is blind, and the gap is lost twice.

**What should be done.** The gaps go inside the question, where they can't be skipped: one per line
in its text, or "no spec gaps" when there are none. The chat summary of the plan stays as it is.

**Applied** as written (0.10.1). **Checked** on the same copy: the question opened with "Antes de
aprobarlo, mirá estos 2 huecos del spec", each gap on its own line —a message left "por definir" in
`design.md`, and a test strategy that doesn't name the client's notice—, and only then asked.

---

[L1]: https://github.com/rarango10/GoHarness-es/blob/main/lecciones.md#l1--claudemd-no-tiene-productor--resuelto
[L2]: https://github.com/rarango10/GoHarness-es/blob/main/lecciones.md#l2--la-precarga-skills-specify-dentro-de-un-plugin--resuelto--funciona
[L3]: https://github.com/rarango10/GoHarness-es/blob/main/lecciones.md#l3--claude-plugin-details-miente-por-omisión--resuelto--documentado
[L4]: https://github.com/rarango10/GoHarness-es/blob/main/lecciones.md#l4--los-workflows-de-un-plugin-se-registran-namespaceados--resuelto
[L5]: https://github.com/rarango10/GoHarness-es/blob/main/lecciones.md#l5--para-workflows-no-hay-shadowing--resuelto--documentado
[L6-es]: https://github.com/rarango10/GoHarness-es/blob/main/lecciones.md#l6--el-mcp-de-playwright-podría-elegir-mejores-selectores--en-observación
[L7]: https://github.com/rarango10/GoHarness-es/blob/main/lecciones.md#l7--el-ciclo-e2e-nunca-corrió-entero--resuelto--corrió-y-salió-bien
[L8-es]: https://github.com/rarango10/GoHarness-es/blob/main/lecciones.md#l8--las-compuertas-son-instrucciones-no-mecanismos--límite-asumido
[L9]: https://github.com/rarango10/GoHarness-es/blob/main/lecciones.md#l9--que-los-agentes-de-solo-lectura-no-escriban-es-conducta-no-impedimento--resuelto-lote-8
[L10]: https://github.com/rarango10/GoHarness-es/blob/main/lecciones.md#l10--re-planificar-desaprueba-un-plan-que-no-cambió--resuelto
[L11]: https://github.com/rarango10/GoHarness-es/blob/main/lecciones.md#l11--el-próximo-id-libre-se-calcula-sobre-lo-que-quedó-en-el-archivo--resuelto
[L12-es]: https://github.com/rarango10/GoHarness-es/blob/main/lecciones.md#l12--dod-checker-confía-en-que-un-test-que-pasa-prueba-lo-que-dice-probar--resuelto-parcialmente-lote-13
[L13]: https://github.com/rarango10/GoHarness-es/blob/main/lecciones.md#l13--el-comando-de-verificación-puede-conflacionar-corrección-con-estilo--resuelto
[L14]: https://github.com/rarango10/GoHarness-es/blob/main/lecciones.md#l14--claudemd-se-metió-en-territorio-de-designmd--resuelto
[L15]: https://github.com/rarango10/GoHarness-es/blob/main/lecciones.md#l15--decidió-el-stack-sin-preguntar-habiéndoselo-pedido--resuelto--vía-l16-y-l17
[L16]: https://github.com/rarango10/GoHarness-es/blob/main/lecciones.md#l16--brainstorming-fija-el-ritmo-de-las-preguntas-pero-no-la-condición-de-corte--resuelto
[L17]: https://github.com/rarango10/GoHarness-es/blob/main/lecciones.md#l17--un-modelo-puede-devolverte-una-decisión-propia-como-si-fuera-tuya--resuelto
[L18]: https://github.com/rarango10/GoHarness-es/blob/main/lecciones.md#l18--el-paso-siguiente-se-nombra-después-de-aprobar-no-al-pedir-la-aprobación--resuelto
[L19]: https://github.com/rarango10/GoHarness-es/blob/main/lecciones.md#l19--los-agenttype-del-workflow-sufren-el-mismo-namespacing-que-el-workflow--resuelto
[L20]: https://github.com/rarango10/GoHarness-es/blob/main/lecciones.md#l20--el-workflow-no-declara-metaphases-y-tres-títulos-no-podrían-matchear--resuelto
[L21]: https://github.com/rarango10/GoHarness-es/blob/main/lecciones.md#l21--el-encabezado-estado-de-tasksmd-no-tiene-dueño-después-de-la-aprobación--resuelto
[L22]: https://github.com/rarango10/GoHarness-es/blob/main/lecciones.md#l22--nadie-define-qué-se-le-puede-contar-a-dod-checker-al-invocarlo--resuelto
[L23]: https://github.com/rarango10/GoHarness-es/blob/main/lecciones.md#l23--dod-checker-no-tiene-regla-de-corte-cuando-la-verificación-falla--resuelto
[L24]: https://github.com/rarango10/GoHarness-es/blob/main/lecciones.md#l24--dod-checker-no-tiene-un-paso-que-compare-las-dependencias-contra-claudemd--resuelto
[L25]: https://github.com/rarango10/GoHarness-es/blob/main/lecciones.md#l25--un-proyecto-verificado-por-agentes-no-puede-vivir-en-una-carpeta-sincronizada--resuelto
[L26]: https://github.com/rarango10/GoHarness-es/blob/main/lecciones.md#l26--el-registro-no-tiene-convención-para-un-veredicto-superado--resuelto
[L27]: https://github.com/rarango10/GoHarness-es/blob/main/lecciones.md#l27--cubre-no-distingue-satisface-el-criterio-de-es-necesaria-para-él--resuelto
[L28]: https://github.com/rarango10/GoHarness-es/blob/main/lecciones.md#l28--la-granularidad-de-la-compuerta-dentro-del-paso-5-no-está-definida--resuelto
[L29-es]: https://github.com/rarango10/GoHarness-es/blob/main/lecciones.md#l29--la-evidencia-de-que-hubo-tdd-es-prosa-autorreportada--resuelto-parcialmente
[L30]: https://github.com/rarango10/GoHarness-es/blob/main/lecciones.md#l30--la-fase-de-implementación-no-tiene-instrucción-de-cierre--resuelto
[L31]: https://github.com/rarango10/GoHarness-es/blob/main/lecciones.md#l31--la-regla-un-criterio-un-comportamiento-existe-y-nada-la-hace-cumplir--resuelto
[L32]: https://github.com/rarango10/GoHarness-es/blob/main/lecciones.md#l32--un-agente-no-distingue-su-propia-configuración-de-lo-que-le-mandó-el-llamador--resuelto--en-dod-checker
[L33]: https://github.com/rarango10/GoHarness-es/blob/main/lecciones.md#l33--un-veredicto-solo-vale-para-el-estado-en-que-se-tomó--resuelto
[L34]: https://github.com/rarango10/GoHarness-es/blob/main/lecciones.md#l34--un-agente-razonó-su-frontera-de-propiedad-mejor-de-lo-que-se-le-pidió--resuelto--evidencia-positiva
[L35]: https://github.com/rarango10/GoHarness-es/blob/main/lecciones.md#l35--dos-archivos-del-plugin-nunca-tuvieron-fuente-en-el-repo--resuelto
[L36]: https://github.com/rarango10/GoHarness-es/blob/main/lecciones.md#l36--el-progreso-del-workflow-existía-y-ningún-paso-lo-nombraba--resuelto-lote-8
[L37]: https://github.com/rarango10/GoHarness-es/blob/main/lecciones.md#l37--un-slash-command-que-no-resuelve-no-da-error-improvisa--descartada
[L38]: https://github.com/rarango10/GoHarness-es/blob/main/lecciones.md#l38--preguntá-y-esperá-el-sí-se-tradujo-a-una-pregunta-estructurada-inválida--resuelto-lote-8
[L39]: https://github.com/rarango10/GoHarness-es/blob/main/lecciones.md#l39--el-modo-revisión-de-harness-init-aprueba-un-contrato-que-miente--resuelto-lote-9
[L40]: https://github.com/rarango10/GoHarness-es/blob/main/lecciones.md#l40--la-segunda-ronda-de-una-tarea-no-decía-si-espera-el-sí--resuelto-lote-10
[L41]: https://github.com/rarango10/GoHarness-es/blob/main/lecciones.md#l41--los-pasos-0-a-3-no-commitean--resuelto-lote-10
[L42]: https://github.com/rarango10/GoHarness-es/blob/main/lecciones.md#l42--una-regla-vive-en-claudemd-y-en-la-plantilla-sin-verificación--resuelto-lote-8
[L43]: https://github.com/rarango10/GoHarness-es/blob/main/lecciones.md#l43--un-skill-extendió-un-principio-escrito-más-allá-de-la-lista-que-se-le-dio--resuelto--evidencia-positiva
[L44]: https://github.com/rarango10/GoHarness-es/blob/main/lecciones.md#l44--dos-plugins-con-el-mismo-nombre-no-conviven-y-el-que-pierde-se-apaga-en-silencio--resuelto--documentado
[L45]: https://github.com/rarango10/GoHarness-es/blob/main/lecciones.md#l45--las-advertencias-del-registro-no-tienen-lector-ni-destinatario--resuelto-lote-10
[L46]: https://github.com/rarango10/GoHarness-es/blob/main/lecciones.md#l46--el-ciclo-asume-que-toda-feature-tiene-interfaz--resuelto-lote-9
[L47]: https://github.com/rarango10/GoHarness-es/blob/main/lecciones.md#l47--se-siembra-el-config-de-playwright-y-la-dependencia-no-tiene-dueño--resuelto-lote-9
[L48]: https://github.com/rarango10/GoHarness-es/blob/main/lecciones.md#l48--un-tag-empujado-sin-la-rama-publica-la-versión-vieja-sin-error--resuelto
[L49]: https://github.com/rarango10/GoHarness-es/blob/main/lecciones.md#l49--un-artefacto-de-referencia-no-existe-para-el-ciclo--resuelto-lote-11
[L50-es]: https://github.com/rarango10/GoHarness-es/blob/main/lecciones.md#l50--un-skill-de-dominio-pedido-no-se-invocó-el-contrato-apuntaba-a-su-copia--abierto
[L51]: https://github.com/rarango10/GoHarness-es/blob/main/lecciones.md#l51--el-paso-6-no-puede-cerrar-criterios-de-dom-si-el-runner-de-unidad-no-tiene-dom--resuelto-lote-13
[L52]: https://github.com/rarango10/GoHarness-es/blob/main/lecciones.md#l52--el-contrato-envejece-con-la-feature-y-nadie-lo-relee-al-cerrarla--resuelto-lote-14
[L53-es]: https://github.com/rarango10/GoHarness-es/blob/main/lecciones.md#l53--la-seguridad-de-las-dependencias-no-tiene-paso-se-vio-por-accidente--resuelto-parcialmente-lote-14
[L54]: https://github.com/rarango10/GoHarness-es/blob/main/lecciones.md#l54--los-hallazgos-que-le-corresponden-a-otra-feature-no-tienen-dónde-vivir--resuelto-lote-12
[L55]: https://github.com/rarango10/GoHarness-es/blob/main/lecciones.md#l55--se-precarga-un-skill-entero-con-su-mandato-a-agentes-que-solo-necesitan-su-formato--resuelto-lote-15
[L56]: https://github.com/rarango10/GoHarness-es/blob/main/lecciones.md#l56--el-ciclo-va-hacia-adelante-y-no-tiene-camino-de-vuelta--resuelto-lote-12
[L57]: https://github.com/rarango10/GoHarness-es/blob/main/lecciones.md#l57--el-contrato-del-ejemplo-se-queda-atrás-de-la-plantilla-y-la-guarda-no-lo-ve--resuelto
