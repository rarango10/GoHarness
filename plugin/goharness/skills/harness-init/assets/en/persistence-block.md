## Services and persistence

<!-- slot: environment -->
**Environment** — what the tests need running besides the code, who brings it up, and whether it
is thrown away after each run. The correctness command depends on it, and so does every verdict.

- **Services:** <the ones the tests need (Postgres 16, Redis…), or "none" if this block is here only
  for the secrets: ask before filling in>
- **Brought up by:** <the correctness command itself —Testcontainers, or the test runner's global
  setup—, and on what (Docker, Podman): ask before filling in>
- **Ephemeral:** <yes, each run starts from an empty service | no, and why: ask before filling in>

<!-- rule: self-sufficient-correctness -->
- **The correctness command brings up what it needs, and takes it down.** With Docker running and
  the repo cloned, that command alone gives the verdict: no "start the database first". A step that
  has to be remembered gets skipped, and then the verdict is about whatever was already running.
<!-- rule: known-state-per-test -->
- **Each test starts from a known database state**: the schema of the latest migration and the data
  the test itself puts there, never what the previous test left. How —a transaction rolled back, a
  truncate, a database per file— is decided in each `design.md`.
<!-- rule: migrations-are-immutable -->
- **A committed migration is never edited.** By then it may already be applied in another clone, in
  the CI or in an environment, and editing it leaves them with a schema the file no longer
  describes. A change to the schema is a new migration.
<!-- rule: secrets-out-of-repo -->
- **Secrets stay out of the repo.** `.env` is in `.gitignore`; `.env.example` is versioned, with
  every variable the code reads and no real value. The tests use values made for them, never a real
  credential.

<!--
This block is not part of every contract. `harness-init` pastes it after "Verification commands"
only when the project's tests need a running service —a database, almost always— or the project has
secrets: when seeding, or in review mode when a feature brings the first one. A calculator never
carries it, and its review never proposes it.

Once pasted, its marks are checked like the template's: a mark missing here that exists in
`persistence-block.md` is a slot or a rule added later, and it is proposed.
-->
