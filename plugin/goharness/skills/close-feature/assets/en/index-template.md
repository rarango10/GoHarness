# Feature index

<One line per closed feature, the newest last. `close-feature` writes each line when closing —with a
forge, in the first time, so the review shows it—; `harness-init` writes the first ones, once, in a
project that had features before this file existed. A line isn't edited once written: a later
feature that makes an earlier one's behavior stop being true says so in its own line, under
"Replaced".>

<Who reads it: `brainstorming` and `specify` (phase 2), after `docs/system/` and before any feature
folder. They open only the folders whose lines touch the idea at hand: `docs/` isn't walked whole.>

| Date | Feature | What it changed in `docs/system/` | Replaced |
|---|---|---|---|
| <YYYY-MM-DD, of the closing> | <[`YYYY-MM-DD-feature`](./YYYY-MM-DD-feature/) — what it does, in one line> | <`data.md` § Evolution, `server.md` § Interfaces; or "nothing"> | <what of an earlier feature stopped being true: `YYYY-MM-DD-other` R1.2; or "—"> |
