# RF-040 · Storage decision

Use a separate `rote.db` inside a host-validated managed directory. Keep GeistFabrik’s `vault.db` untouched. Do not attempt in-place upgrades, share writers, strip triggers from an existing database or silently discard historical observations.

## Reproduce the probe

The [storage package](../storage/package.blood) pins [bsqlite at Blood v0.0.30](https://github.com/anomalyco/blood/tree/v0.0.30/pkg/bsqlite) by commit and content hash. It uses pure Blood with no native SQLite library. From the repository root, populate the dependency cache once, then run the offline checks.

```sh
(cd storage && blood pkg fetch --frozen)
tools/check-storage
```

The tests need native execution for real files and temporary directories. All inputs are synthetic. The [SQL fixture](../storage/v15.sql) contains the unchanged `SCHEMA_SQL` from [GeistFabrik ca5ffd2](https://github.com/adewale/geist_fabrik/blob/ca5ffd26b09b4ad006852ac87ab82192a3d041ae/src/geistfabrik/schema.py#L24-L276) with attribution and its licence. There is no reference-language dependency.

## Evidence and limits

- **Full v15 DDL failed.** [The regression](../storage/src/v15_tests.blood) executes the entire fixture on a fresh scratch database. The source identity trigger installs, then the engine returns `Error.Sql` on `lexical_note_insert`. That trigger uses `INSERT … SELECT` over `json_each(NEW.counts_json)` with an upsert. The same statement fails in isolation on the staged tables. The transaction rolls back to an empty catalog. A compiler upgrade accepting it should trigger a new review.
- **A reduced schema passed.** A separate scratch database receives the supported prefix, including all tables and the source identity trigger. With foreign keys enabled and `synchronous=FULL` read back as 2, a source change advances the lexical generation and clears pending burst work. A second change rolls back. A read-only reopen verifies the first source, generation and empty work table, plus `integrity_check`. This subset is never stamped v15.
- **History import passed.** [RF-221 and RF-220](import.md) use a closed, standalone v15 copy. The importer validates dates, ordered suggestions and available evidence keys before committing them to RoteFabrik. Repeating the import checks the source digest and saved payloads. The [Mara check](../tests/fixtures/import/README.md) verified five ordered texts and unchanged source bytes. Rebuild the note index from Markdown. Embeddings, status tables and lexical history stay in the source.

## Host contracts

[Store](../storage/src/store.blood) uses a separate application ID (`ROTE`), schema version 1 and explicit full synchronisation. Only an empty, unversioned database can be initialized. The application ID is a format marker, not an authenticity check. Callers must provide a trusted managed directory, serialize host operations and close the handle after a failed publish. Reopen and reconcile before retrying an uncertain commit.

- [Sync](sync.md) checks source fingerprints that cover identity, content and parser policy. `replace_source` swaps all virtual entries of one physical source inside an immediate transaction. Duplicate note IDs abort the replacement. `remove_source` cascades to its projections.
- [The plugin host](host.md) checks admission under a lease before launch. `record` atomically stores the attempt ID and applies the reset or increment. Retries with the same pair return `Duplicate`, even after reopening. Disabled geists reject fresh effects.
- [Journal publication](journal.md) holds a lease from recovery through cleanup. Two-writer tests and process exits exercise the [stale-cleanup witness](../verification/models/Journal.tla).

## Recovery and generated tests

[Generated histories](../storage/src/store_tests.blood) replay 12 callbacks drawn from five possible IDs against an independent set and consecutive-failure counter. Fixed cases cover duplicates across reopen, disabled attempts, bound punctuation, virtual row replacement and rollback. Run a larger window with `(cd storage && blood test --frozen --engine native --seeds 0:100)`.

[Simulated filesystem cuts](../storage/src/cuts_tests.blood) interrupt the second of two failed attempts. Each recovered state must be either one failure with an unseen ID or two failures with an already-applied ID. Retrying must converge to exactly two failures and a disabled geist. This tests bounded simulated faults in the native schema, not physical power loss, OS durability guarantees or multi-process coordination.
