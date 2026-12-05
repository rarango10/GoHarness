# <Area name>

<What this part of the system **is today**, not how it got here: that is in the feature folders
`docs/INDEX.md` names. One file per area, named after the project's own code (`server`, `screen`…),
not after a fixed list; the database's is always `data.md`. At most 150 lines: when a closing leaves it longer,
`close-feature` proposes splitting it in two, with the yes — never trimming it to fit.>

<Who writes it: `harness-init` the first time, in a project that already had features; afterwards
only `close-feature`, applying the "Changes to the current architecture" of each design and checking
them against the code. Who reads it: `brainstorming` and `specify` (phase 2), before anything else in
`docs/`.>

<What doesn't go here: the Stack, the commands and the rules, which live in `CLAUDE.md`. A sentence
that repeats the contract ages twice.>

## What it does

<One paragraph: its responsibility, and where it ends.>

## Units

| Unit | Where | Responsibility |
|---|---|---|
| <name> | <path in the repo> | <what it does, in one line> |

## Interfaces

<What crosses this area's boundary: the routes, signatures or events other areas use. What is
internal doesn't go here.>

## Invariants

- <what is always true here and could be broken without noticing, with the criterion it comes from:
  `YYYY-MM-DD-feature` R2.1>

## Evolution

<Only in `data.md`; delete it in any other area. Where the schema lives —the migrations folder, or
the schema file— and one line per change, the oldest first. The schema isn't copied here: it is read
at its source.>

- <`0001_create_members.sql` · `YYYY-MM-DD-feature` · what it changed, in one line>
