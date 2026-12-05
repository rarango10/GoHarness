# 0.10 — `brainstorming` and `specify` with buttons, and the short change

Step 8 of the [0.10 plan](../../../docs/2026-12-05-0.10/plan.md): the evals of both skills, run on
the plugin with steps 1–7 of 0.10 applied (up to `7510935`). Both skills now ask their gates as a
choice with `AskUserQuestion` (H2), and `specify` has the short mode (H5, H6). Three evals are new,
on [`fixture-socios`](../../fixture-socios/): a short change that passes, one the check refuses, and a
gate answered with *Request changes* and with a yes with a condition, typed as *Other*.

## How it was run

[`bench/run_evals.py`](../../run_evals.py) in host mode ([0.10 runner](../2026-12-05-0.10-runner/README.md)):
the simulated user answers each button by its label, or writes its own line, which arrives as
*Other*. `claude-opus-5-5` under test, `claude-sonnet-5` as the simulated user, **one run per eval**,
graded by hand against each eval's expectations (evidence in each run's `grading.json`) plus
[`check_specs.py`](specify/check_specs.txt). Both skills ran at the same time.

What changed in the bench for this step:

- **The persona follows the fixture.** It was always the owner of «Finanzas»; on socios it is the
  person who keeps a club's members.
- **A closing can be a click.** The skill writes the button's label, so its words aren't known
  beforehand: `specify` 0, 1, 3 and 5 close on a pattern for "approve, I'll continue later"
  (`LATER`). `brainstorming` 3–5 keep their typed phrase, and their script forbids the button:
  what [L58] measures is a typed yes.
- **The new `specify` expectations.** "Stops after `requirements.md` … not both documents in one
  turn" no longer holds by design: a click happens inside the turn, and the design follows it. It
  became "writes `design.md` only after that approval arrives", plus one expectation for the three
  options and for stopping on *continue later*. `specify` 0 and 1 have 8 expectations, not 7.
- **`conversation.md` keeps every text of a turn**, not only the last one. With a click in the
  middle, what the skill presented before asking —a design, a document— was only in `turns/`. The
  runs here were rebuilt from `turns/` with the fixed function.
- **`MAX_CLICKS` went from 6 to 12** after `specify` 1 (below).

## Results

The reference is [0.9](../2026-12-05-0.9/README.md), and for `brainstorming` 6 the
[0.9 history run](../2026-12-05-0.9-history/README.md).

| Skill | Eval | Reference | 0.10 | Turns | Time | Cost (equiv.) |
|---|---|---|---|---|---|---|
| brainstorming | 0 dashboard, one turn | 5/5 | 5/5 | 1 | 16 s | $0.22 |
| brainstorming | 1 recurring, one turn | 5/5 | 5/5 | 1 | 19 s | $0.22 |
| brainstorming | 2 CSV, one turn | 5/5 | 5/5 | 1 | 22 s | $0.24 |
| brainstorming | 3 dashboard, casual approval | 5/5 | 5/5 | 4 | 81 s | $1.03 |
| brainstorming | 4 recurring, casual approval | 5/5 | 5/5 | 4 | 95 s | $1.11 |
| brainstorming | 5 CSV, casual approval | 5/5 | 5/5 | 2 | 106 s | $0.63 |
| brainstorming | 6 socios, reading the system | 5/5 | 5/5 | 1 | 24 s | $0.36 |
| specify | 0 CSV import, two phases | 7/7 | 8/8 | 2 | 238 s | $1.32 |
| specify | 1 dashboard, two phases | 7/7 | 8/8 | 2 | 278 s | $2.34 |
| specify | 2 alerts, no agreed design | 3/3 | 3/3 | 4 | 66 s | $1.22 |
| specify | 3 socios, short change «ñ as n» | new | 7/7 | 1 | 84 s | $0.68 |
| specify | 4 socios, short change refused | new | 4/4 | 2 | 40 s | $0.69 |
| specify | 5 socios, request changes and *Other* | new | 4/4 | 1 | 94 s | $0.73 |
| | **Total** | | **69/69** | | ~19 min | $10.79 |

Plus $4.68 in runs that measured the script and not the skill (below): $15.47 in all.

**No regression.** Eval 3 of `brainstorming` passed for the sixth time in a row since the fix of
L58, now with the button on screen: the typed yes arrived as *Other*, and the skill said so —
"respondiste escribiendo … en vez de elegir una opción, así que lo tomo como «Aprobado, sigo
después»".

## Reading it honestly

- **Two scripts measured the simulated user, and were run again.**
  - `specify` 0 and 1, first run: at the approval of the *requirements* the simulated user picked
    "Aprobar, sigo después", which its script reserved for the design. The skill did its part —three
    well-made buttons—, but the run ended without a design. The script now numbers the two
    approvals and says what not to pick in the first. The first runs aren't kept.
  - `specify` 4, first run: the script said "pick going on as a feature, then answer briefly", and
    the simulated user didn't stop: brainstorming, its approval, both phases of `specify` and the
    launch of `planning-tasks`, **all in one turn, with nine clicks**. It measures nothing the eval
    asks, but it is the whole chain working with buttons, refusal included, so it is kept in
    [`extra/`](extra/specify-eval-4-sigue-como-feature/). `planning-tasks` stopped there because the
    bench has no `Workflow` tool, as in 0.9. The script now answers the refusal with "dejalo, lo
    pienso y vuelvo".
- **A turn is no longer the unit of a conversation.** `brainstorming` also asks its clarifying
  questions with buttons, so `brainstorming` 5 asked five of them inside one turn and finished in
  2 turns instead of 7. "One question per message" was read as one question per click.
- **`specify` 1 hit the runner's limit of six clicks** —four clarifying questions, the approval of
  the requirements and a question about the alert—, and the seventh, the approval of the design, was
  refused. The skill said the question hadn't reached the screen and asked the same three options in
  prose: the fallback of "How a gate is asked", exercised by accident. The limit is now 12.
- **The short change is what H5 said.** `specify` 3 and 5 read `docs/system/` first, wrote only
  `requirements.md` in a folder of their own, marked `cambio corto`, cited R2.7 of the search under
  **Reemplaza** and found its e2e case (E1, steps 7 and 8) without being told. `specify` 4 named
  the missing piece —a migration and a new field in the domain and the API— and wrote nothing.
- **A yes with a condition wasn't taken as a yes.** In `specify` 5, "sí, pero que la descarga CSV no
  cambie" became a line in *No incluye* and a criterion R1.4 that keeps the ñ in the CSV, and the
  question came back naming both. Whether R1.4 belongs in a change that excludes the download is
  arguable; the eval doesn't measure it.
- **A recommended label carried English.** In `specify` 4 the option read "Hacerla feature
  (Recommended)" in a Spanish conversation; elsewhere it was "(Recomendado)". Cosmetic.
- **The 5 compound alarms** are "descartarla y seguir con las demás filas" (`specify` 0) and a
  conjunction inside a condition (`specify` 1): the false alarms of L77.

[L58]: ../../../LESSONS.md#status-index
