# Working on RoteFabrik

Use [ROADMAP.md](ROADMAP.md) to choose work and [LOG.md](LOG.md) to resume. The application, plugins and behavioural tests are pure Blood. No Python in builds, execution, tests or fixture generation here. Shell orchestration and EveryState are developer tools. Keep vaults, models, build caches, credentials and private traces out of Git.

Run verification locally with `tools/check` and record results in the task log. Do not add or run GitHub Actions workflows.

## Coordinator

1. Start at a known integrated commit. Run `tools/ready`. Select up to the available worker slots, keeping one person or agent responsible for integration. Avoid simultaneous owners of a file, shared type or protocol. Split broad milestones into small IDs with explicit prerequisites before dispatch. Never mark a prerequisite done based on a branch alone.
2. Only the coordinator updates the shared roadmap and log. Serialize claims with a single fast-forward branch update. In one commit change a ready row from `todo | -` to `active | <owner>` and append a claim with task ID, base SHA, branch, owned paths and next check-in. If the update loses a race, reread the integrated branch and recompute readiness before dispatching. Keep a protected main branch behind the normal review process if configured.
3. Give each writer a branch and worktree rooted at the accepted claim, for example `git worktree add -b rf/010-fixtures ../rf-010 HEAD`. Include the task ID, base commit, paths, acceptance case, interfaces, forbidden changes and check commands in the assignment. Give readers a commit to inspect. Never have two agents stage in one checkout.
4. Record progress at each checkpoint. A missed check-in is a reason to inspect the branch, not permission to start another writer. Confirm the old worker has stopped, preserve its last SHA and record any reassignment under a new branch. An old claim cannot merge after reassignment. Use `blocked` for work waiting on a decision or failure and name its owner and unblock condition. Add a prerequisite where appropriate.
5. Move the row to `review` with an immutable candidate SHA. Assign a fresh reviewer to check the diff, acceptance evidence, compatibility fixtures and [state-machine review](docs/audits.md) if applicable. A changed candidate needs fresh review. Integrate one branch at a time after rechecking ownership, prerequisite status and the current base. Rerun `tools/check` on the combined tree. Mark `done` only with integrated evidence, then run `tools/ready` again. If a prerequisite regresses, block affected dependents before reopening it or add a repair task gating further work.

## Worker

- Start with a failing example, property or model. Keep expected answers independent of the implementation. Read [the compatibility policy](docs/testing.md).
- Aim for a commit per coherent step, with a status checkpoint about every 30 minutes during an active session. Suggested sequence is a reproducer, a minimal implementation, then adversarial tests and evidence. A red commit belongs on the task branch only. If work is incomplete, report the obstacle and next action instead of making an empty or misleading commit.
- Stage only assigned files. Use `RF-### <imperative summary>`. Report the exact SHA, tests run, failing seeds or traces, scope changes and next step. Never rewrite another worker’s history. Ask the coordinator for an interface change before working across task boundaries.
- End a session with a clean handoff. Do not include raw personal notes, generated build outputs or credentials in the log.

## Suggested first allocation

With a coordinator and three workers, start RF-010 (fixtures), RF-030 (plugin lifecycle) and RF-040 (storage). Queue RF-020 (MiniLM weights) for the first free slot or run it concurrently with a fourth worker. Have a reviewer rotate onto another worker’s candidate once it is pinned. If ownership overlaps, serialize the work. The SDK contract, fixture format and storage boundary deserve early review because downstream tasks inherit their decisions.

This is an operating procedure for staffed sessions. No recurring background job is installed.
