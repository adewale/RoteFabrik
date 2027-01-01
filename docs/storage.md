# RF-040 · Storage decision

Use a separate `rote.db` inside a host-validated managed directory. Keep GeistFabrik’s `vault.db` untouched. Do not attempt in-place upgrades, share writers, strip triggers from an existing database or silently discard historical observations.

## Reproduce the probe

The [storage package](../storage/package.blood) pins [bsqlite at Blood v0.0.29](https://github.com/anomalyco/blood/tree/v0.0.29/pkg/bsqlite) by commit and content hash. It uses pure Blood with no native SQLite library. From the repository root, populate the dependency cache once, then run the offline checks.

```sh
(cd storage && blood pkg fetch --frozen)
tools/check-storage
```

The tests need native execution for real files and temporary directories. All inputs are synthetic. The [SQL fixture](../storage/v15.sql) contains the unchanged `SCHEMA_SQL` from [GeistFabrik ca5ffd2](https://github.com/adewale/geist_fabrik/blob/ca5ffd26b09b4ad006852ac87ab82192a3d041ae/src/geistfabrik/schema.py#L24-L276) with attribution and its licence. There is no reference-language dependency.

## Evidence and limits

- **Full v15 DDL failed.** [The regression](../storage/v15_tests.blood) executes the entire fixture on a fresh scratch database. The source identity trigger installs, then the engine returns `Error.Sql` on `lexical_note_insert`. That trigger uses `INSERT … SELECT` over `json_each(NEW.counts_json)` with an upsert. The same statement fails in isolation on the staged tables. The transaction rolls back to an empty catalog. A compiler upgrade accepting it should trigger a new review.
- **A reduced schema passed.** A separate scratch database receives the supported prefix, including all tables and the source identity trigger. With foreign keys enabled and `synchronous=FULL` read back as 2, a source change advances the lexical generation and clears pending burst work. A second change rolls back. A read-only reopen verifies the first source, generation and empty work table, plus `integrity_check`. This subset is never stamped v15.
- **Read compatibility remains open.** Failure to create the schema does not establish whether the engine can read an existing full SQLite v15 file. RF-220 must test independently captured, closed copies, including their journal state. Import history and evidence only after schema, row counts, payloads, version and identity checks. Rebuild the derived index from source. Keep the original available if any stage fails.

## Host contracts

[Store](../storage/store.blood) uses a separate application ID (`ROTE`), schema version 1 and explicit full synchronisation. Only an empty, unversioned database can be initialized. The application ID is a format marker, not an authenticity check. Callers must provide a trusted managed directory, serialize host operations and close the handle after a failed publish. Reopen and reconcile before retrying an uncertain commit.

- RF-090 can check `fingerprint` before parsing a source. Include identity, content and parser policy in the token. `replace_source` swaps all virtual entries of one physical source inside an immediate transaction. Duplicate note IDs abort the whole replacement. `remove_source` cascades to its projections. Directory discovery, deletion eligibility and atomic multi-file renames still belong to sync.
- RF-130 should assign a durable, unique attempt ID per geist, check `status` before launch and arbitrate one terminal effect in the host. `record` atomically stores that ID and applies the reset or increment. Retries with the same pair return `Duplicate`, even after reopening. Disabled geists reject fresh effects. Receipts must outlive late replies. Re-enabling, retention, explicit plugin admission and error metadata remain future work.
- RF-140 needs a lease covering recovery through cleanup. A database transaction alone cannot coordinate the file after commit. Replay the [stale-cleanup witness](../models/Journal.tla) with two writers and actual process exits before enabling journal writes.

## Recovery and generated tests

[Generated histories](../storage/store_tests.blood) replay 12 callbacks drawn from five possible IDs against an independent set and consecutive-failure counter. Fixed cases cover duplicates across reopen, disabled attempts, bound punctuation, virtual row replacement and rollback. Run a larger window with `(cd storage && blood test --frozen --engine native --seeds 0:100)`.

[Simulated filesystem cuts](../storage/cuts_tests.blood) interrupt the second of two failed attempts. Each recovered state must be either one failure with an unseen ID or two failures with an already-applied ID. Retrying must converge to exactly two failures and a disabled geist. This tests bounded simulated faults in the native schema, not physical power loss, OS durability guarantees or multi-process coordination.
