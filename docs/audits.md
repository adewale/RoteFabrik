# State-machine audit playbook

Run this review on changes to a transition, stored representation, deadline, cancellation, crash recovery, retry or concurrency boundary. Repeat across subsystems at each integration milestone. [EveryState](https://github.com/mattzcarey/everystate) checks finite TLA+ models and can check recorded traces against them. It is a development tool.

## Dispatch

The coordinator records the repository, immutable commit, task ID, owned paths, and the user-visible promise. Give each reviewer a fresh context. Open the prompt with this exact instruction.

> Find implicit state machines in this codebase. Map their states and transitions, and flag any invalid states, races, or lost updates.

Follow it with the assigned scope and role. Use separate worktrees for writers. Reviewers of an implementation should be independent of its author.

1. **Mapper, read only.** Trace callers, database schemas, callbacks and error paths. List states, initial facts, actors, guards, old and new values, side effects, lock scope and durability boundaries. Cite commit-pinned lines. Cover both ordinary and failed transitions.
2. **Adversarial reviewer, read only.** Starting independently from the same code, find the shortest schedule that would break the promise. Consider stale reads, two CLI invocations, lost replies, repeated writes, cancellation and restart. Identify the existing guard or test that could disprove each claim. Do not assume every possible interleaving is reachable.
3. **Model author.** Reconcile the two maps. Encode the smallest relevant system in `verification/models/<Name>.tla`. Only collapse operations proven indivisible or irrelevant to this property. Include a domain invariant, safety property, terminal handling, explicit bounds and a deliberately weaker configuration. Add progress properties only with justified fairness assumptions. Check both configurations, including the exact expected invariant failure, in [tools/check-models](../tools/check-models).
4. **Replay reviewer.** Try to falsify the model assumptions. Drive the real implementation through the witness with controlled barriers or a fake clock. Record state at each change, compare it with the safe spec, and persist the smallest regression. Return the evidence to the coordinator before proposing a fix.

Each review record names its scope, property, revision, source anchors, transition table, assumptions, excluded behaviours, witness, classification, test command, result and follow-up ID. Classify as **hypothesis**, **model counterexample**, **reproduced implementation failure**, **disproved** or **unresolved**. A source hypothesis and a model counterexample can coexist. Only an implementation run can confirm a product defect.

## Check and replay

Run `tools/check-models`. For a new counterexample, use `everystate -json -config verification/models/Journal.unsafe.cfg verification/models/Journal.tla` as a template. Exit 12 must name the intended invariant. A parse failure, timeout or unexplored state is inconclusive. Record state counts and bounds. For large domains keep a small exhaustive case and separately report any seeded simulation.

For trace conformance, emit one JSON line for the initial snapshot and one for each accepted transition. Record the action name, parameters and resulting state. Include attempt IDs and durable generations. Use synthetic opaque identifiers and omit note text and private paths. Assert the trace reached its expected end before checking it. An empty log or a short legal prefix can miss the failure.

```sh
blood run rotefabrik.trace.main > /tmp/rote-attempt.jsonl
everystate conform -trace /tmp/rote-attempt.jsonl verification/models/Attempt.tla
```

The [driver](../verification/attempt_trace.blood) dispatches five events into the real [serialized reducer](../src/plugins/attempt.blood). A timeout for the successful attempt is ignored, so the trace contains four transitions and the initial state. It logs phases, writes and the failure counter. Timer membership is implicit in the phase. No real process, persistence or host arbitration is involved. A deliberately corrupted final transition must exit 20. Keep hidden steps and stuttering off unless their use is explained. Finite trace matching does not check liveness.

## First review of GeistFabrik

Two independent sub-agents inspected [ca5ffd2](https://github.com/adewale/geist_fabrik/tree/ca5ffd26b09b4ad006852ac87ab82192a3d041ae). Both bounded counterexamples were later reproduced against the running reference and fixed upstream. The original transitions below describe the failing revision. RoteFabrik already enforced the two ordering constraints. The models cover fewer cases than the process tests.

### J1 · A previous writer cleans up a later writer’s record

[Journal transaction](https://github.com/adewale/geist_fabrik/blob/ca5ffd26b09b4ad006852ac87ab82192a3d041ae/src/geistfabrik/journal_writer.py#L484-L591) · [Single-writer recovery test](https://github.com/adewale/geist_fabrik/blob/ca5ffd26b09b4ad006852ac87ab82192a3d041ae/tests/integration/test_journal_process_recovery.py#L49-L89) · [Model](../verification/models/Journal.tla)

| State | Event | Effect |
|---|---|---|
| A committed, cleanup pending | B begins a same-day forced write | Reconcile A, stage B’s backup and pending record |
| B prepared | A cleans shared filenames after its commit | B loses recovery information |
| B prepared without backup | B installs its file then crashes before commit | Database still identifies A |
| B crashed | Restart scans for a pending record | Nothing to recover, leaving file B and database A |

The transactional write lock protects staging, but the cleanup follows the commit. The unsafe control fails `RecoveredAgreement` on `PrepareB → CleanupA → InstallB → CrashB → Recover`. Holding a separate per-date writer lease through cleanup excludes this ordering. EveryState 0.4.14 exhausted 11 distinct states in that configuration.

Bounds are two writers, one date, distinct content, starting just after A commits. Only B can crash at modeled durable boundaries. No user edits, power loss, partial writes, repeated restart or identical payloads. [RoteFabrik’s process tests](../tools/check-journal) block an overlapping writer and kill a process at three boundaries. They also test an edited journal, a forced rewrite with the same empty suggestions and identical output, and repeated recovery.

[GeistFabrik’s interleaving tests](https://github.com/adewale/geist_fabrik/blob/5466be6e710a17036e8c592317b383c2b4fb9643/tests/integration/test_journal_process_recovery.py) exposed an older writer deleting the pending record and backup needed by a newer writer. Cleanup now checks ownership under a database write lock. A separate crash test showed that comparing suggestion rows could lose a prior edit if the old and replacement rows were identical. New commits record a per-date generation in the same transaction as the rows. Only legacy pending records still depend on row comparison.

### A1 · An attempt records success and timeout

[Executor](https://github.com/adewale/geist_fabrik/blob/ca5ffd26b09b4ad006852ac87ab82192a3d041ae/src/geistfabrik/geist_executor.py#L349-L421) · [Status tests](https://github.com/adewale/geist_fabrik/blob/ca5ffd26b09b4ad006852ac87ab82192a3d041ae/tests/unit/test_geist_status.py#L192-L234) · [Model](../verification/models/Attempt.tla)

| State | Event | Effect |
|---|---|---|
| Running | Claim a valid result | Close the timeout atomically, enter claimed |
| Running | Deadline wins | Increment once, enter done |
| Claimed | Successful commit | Reset streak, enter returning |
| Returning | Return | Enter done |
| Any other state and event pair | Stale or duplicate callback | Ignore |

The reference alarm scope includes the success write. The unsafe control leaves it armed until return. `ClaimResult(1) → CommitSuccess(1) → Timeout(1)` changes the streak from 1 to 0 to 1 and breaks `OneOutcome`. With atomic claiming, EveryState exhausted 24 distinct states. A separate valid success can still clear intervening failures from another attempt, matching the reference’s completion-order policy.

Bounds are two already admitted attempts for one geist, starting at one failure, serialized status writes and no database failure. Completion is checked only if both terminate. [RoteFabrik’s host tests](../tools/check-host) cover admission, process termination, late replies and timeout arbitration. [GeistFabrik’s status regressions](https://github.com/adewale/geist_fabrik/blob/5466be6e710a17036e8c592317b383c2b4fb9643/tests/unit/test_geist_status.py) force a late deadline and a host error during settlement. The host disarms the deadline before it writes success or logs the result. The fix also passed a live one-second POSIX timer check with success logging delayed beyond that deadline.

## Next audit scopes

- Index sync and migrations. Race a rename or delete against a scan, then restart mid-migration.
- Lexical work. Check pause, resume, extraction-policy changes, changed sources and private-source exclusion across generations.
- Embeddings. Bind computed vectors to the exact source and model revision even if the same path changes while a batch runs.
- Coordination. Two agents claim one task, an expired owner returns, or a prerequisite is reopened while a dependent waits for merge.

## Imported history and native journals

The [Shadow model](../verification/models/Shadow.tla) covers a copied day and one new
native publication. A native journal for a date supersedes the imported
session for novelty and evidence lookups. Each query order must return the
version visible at its first read. The safe model visits 11 distinct states.

The independent reviewer reproduced a lost read in the two-connection
implementation. Read native rows before publication, commit a native journal,
then read imported rows. The new journal hides the imported day and the
caller sees neither version. Reversing the reads can return both. The
[unsafe control](../verification/models/Shadow.unsafe.cfg) violates OneVersion at depth 4.
RF-221 now reads both sources within one transaction per history window.
The native tests also cover repeated imports, conflicting payloads, damaged
digests and shadowing. These are per-query guarantees. They do not serialize
a complete invocation against another process.
