# GitHub: the commands of the closing

`close-feature` says what to do with a forge; this file says with which command. Another forge is
another file with the same rows.

They run with the person's own session (`gh auth status`). If there isn't one, or it has no
permission, say so and stop: no token is asked for or stored.

| What | Command |
|---|---|
| Push the branch | `git push -u origin HEAD` |
| The review of this branch, if there is one | `gh pr view --json url,state,headRefOid` |
| Open the review | `gh pr create --base main --title "<title>" --body-file <file>` |
| The CI of the review | `gh pr checks --json name,bucket,link` |
| Why a job is red | `gh run view --job <id> --log-failed` — `<id>` is the last number of its `link` |

**What is read is the `bucket` of each job the slot names, never the exit code**: a red job, a review
without any check and a repository that doesn't exist all exit 1, and a job that isn't on the list
gives an empty answer with exit 0.

| `bucket` | What it says |
|---|---|
| `pass` | green |
| `fail` | red |
| `pending`, or not on the list yet | not answered yet |
| `skipping`, `cancel`, or never on the list | it didn't run: neither green nor red. Say so and stop |

**And it has to be about the last commit**: `headRefOid` of the review equals `git rev-parse HEAD`,
with nothing left to push.
