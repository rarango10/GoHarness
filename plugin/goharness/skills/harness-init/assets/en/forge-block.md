## Forge

<!-- slot: forge -->
**Forge** — where the code lives and where each feature is reviewed before it enters the main
branch. The branch step 2 creates and the closing of step 8 depend on it.

- **Forge:** <GitHub: ask before filling in>
- **Branch of each feature:** <`feature/YYYY-MM-DD-<feature>`, the name of its folder in `docs/`, from
  an up-to-date `main`: ask before filling in>
- **CI jobs that count as hygiene:** <their names, or "none" and why: ask before filling in>

<!-- rule: merge-without-squash -->
- **A review is merged without squash.** Squash joins the whole branch into one commit, and the
  commit per task —the record of what each one changed— disappears from `main`.

<!--
This block is not part of every contract. `harness-init` pastes it before "Workflow" only when the
project's code lives on a forge: when seeding, or in review mode when it gets one. A contract
without it has no forge: features close in the repo, and its review never proposes the block.

Once pasted, its marks are checked like the template's: a mark missing here that exists in
`forge-block.md` is a slot or a rule added later, and it is proposed.
-->
