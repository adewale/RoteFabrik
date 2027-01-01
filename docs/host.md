# RF/1 attempt host

Use [run_v1](../host.blood) for an opaque payload or `run_validated_v1` to reject invalid application output **before** accepting success. Both take the trusted managed directory, absolute executable path, plugin ID, nonzero attempt ID, payload, positive process budget in nanoseconds and failure threshold (1–100). The latter takes a final pure predicate on the returned text. The caller supplies a stable ID for each attempt and reuses it only to retry that attempt. Never pass a directory with an outstanding store handle. Verify containment and ownership before entering the host.

## Transitions

| Guard or event | Next step | Persistent effect |
|---|---|---|
| Invalid parameters | Reject | None |
| Attempt lease already held | Busy | None |
| Existing receipt | Duplicate | None |
| Disabled geist | Disabled | None |
| Valid RF/1 reply, clean EOF, zero exit and accepted payload | Claim, commit success, return Success | Record and reset |
| Process deadline | TimedOut | Record and increment |
| Failed launch, invalid reply, rejected payload or unsuccessful exit | Failed | Record and increment |

A nonblocking exclusive filesystem lease on the sentinel for `attempt.lock` covers admission through store close. This serializes cooperative hosts across all geists in the directory. The process budget applies to the [transport](plugins.md), including process exit. No timer runs during a database commit. The attempt reducer maps both negative outcomes to its single failure effect. Only the cause reported as TimedOut denotes a deadline. The host reads the failure count back after the commit.

A [receipt](../storage/receipts.blood) and status update share one transaction. Retry after uncertain I/O with the same ID. A durable receipt prevents another launch, but does not replay a response payload. A crash before settlement can leave no receipt, so a retry may run the plugin again. Only the committed status effect is idempotent. Trusted plugins should have no external side effects. The lease is not a sandbox or a distributed lock.

## Evidence

`tools/check-host` launches compiled Blood processes on temporary databases. A successful reply resets one prior failure. A second child writes a complete reply and hangs. Its deadline wins and increments once. The five observations (initial state plus four transitions) must conform to [Attempt](../models/Attempt.tla). The trace projects the two planned attempts into the already-running slots of that model. The subprocesses run serially. Phase labels come from the reducer, failure counts from the store and write counts from applied receipt events.

A second host process retries the timed-out ID, then checks a valid reply followed by exit 42 and disabled admission. Separate negative cases exercise stale replies and failed payload validation. Native tests cover lease contention, path checks and repeated launch failures. The model only covers the success and deadline transitions. It makes no claim about arbitrary crash recovery, cross-machine locking or simultaneous admissions.
