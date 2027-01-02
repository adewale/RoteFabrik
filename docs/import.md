# Copying historical suggestions

Use `rf import-history VAULT --source COPIED_DB --json` with a backup. Check the inserted and unchanged day counts. An exact retry should add zero days.

The Blood function `rotefabrik.history_import.copy(directory, source)` takes a managed RoteFabrik directory and the path to a **closed, standalone** GeistFabrik v15 SQLite file. Use a completed SQLite backup or a consistent offline copy of the database. The presence of a sibling `-journal`, `-wal` or `-shm` file causes a refusal. The caller must supply a trusted managed directory and quiescent source. The reader checks file identity and metadata around a non-following read. It cannot detect a missing WAL that someone left behind when copying an active database.

Blood copies the source bytes into an isolated in-memory filesystem, then opens only that copy through the read-only bsqlite interface. Writer support for the original lexical triggers is unnecessary. This takes memory proportional to the file and history rows. No source connection, journal write, schema migration or in-place update is attempted. The target stores the source SHA-256, per-day checksum, source session ID, dates, vault hash, created timestamps, ordered blocks, geist IDs, texts and optional evidence keys. It stores no source path.

All rows pass validation before publication. The importer rejects invalid or duplicate dates, duplicate session IDs, duplicate block IDs within a date, orphan blocks and unrecognized schema versions. A retry verifies the checksum over the stored source digest and payload, then compares the decoded session for that day. An identical session from a different backup keeps its original provenance. A changed record on the same day or an existing native journal blocks a new import. The transaction validates all dates before adding any. The CLI prints the returned `Report` as JSON with the source digest, inserted days, unchanged days and total suggestions inspected. A later native journal supersedes a copied day for lookup without destroying provenance.

`rotefabrik.history_import.history(directory, cutoff, day)` returns one snapshot. Its `texts` field covers the half-open window [cutoff, day), newest day first in block order. Its `keys` field includes evidence strictly before `day`, even when it predates `cutoff`. Native evidence belongs to the current journal generation. Older databases can omit optional history tables.

Read both fields with the [same call](../src/history/import_history.blood). The transaction reads native and imported rows together so a concurrent save cannot hide an imported day before the replacement is visible. The transaction ends before encoding or plugin work.

This importer is scoped to historical sessions and suggestions. It does not reconstruct missing note references from rendered prose, manufacture native journal files, migrate embeddings, edit the vault configuration or convert status and lexical tables. A source with calendar entries and no suggestions can successfully yield an empty novelty window.

## Reproduce

For the independent test, [generate or reuse the detached Mara v15 database](../tests/fixtures/import/README.md#generate-a-fresh-snapshot). A normal build and the sample preview work without this database.

Run `tools/check-import` for synthetic conflict, replay and metadata cases. With `RF_IMPORT_MARA_DB` set to the absolute snapshot path, the same command checks all five texts in order, repeats the import and verifies the source byte for byte.
