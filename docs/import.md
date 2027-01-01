# Copying historical suggestions

`rotefabrik.history_import.copy(directory, source)` takes a managed RoteFabrik directory and the path to a **closed, standalone** GeistFabrik v15 SQLite file. Use a completed SQLite backup or a consistent offline copy of the database. Active rollback, WAL and shared-memory sidecars cause a refusal. The caller must supply a trusted managed directory and quiescent source. The reader checks file identity and metadata around a non-following read. It cannot detect a missing WAL that someone left behind when copying an active database.

Blood copies the source bytes into an isolated in-memory filesystem, then opens only that copy through the read-only bsqlite interface. Writer support for the original lexical triggers is unnecessary. This takes memory proportional to the file and history rows. No source connection, journal write, schema migration or in-place update is attempted. The target stores the source SHA-256, per-day checksum, source session ID, dates, vault hash, created timestamps, ordered blocks, geist IDs, texts and optional evidence keys. It stores no source path.

All rows pass validation before publication. The importer rejects invalid or duplicate dates, duplicate session IDs, duplicate block IDs within a date, orphan blocks and unrecognized schema versions. A retry verifies the stored source digest and payload checksum before accepting an exact prior import. A changed record on the same day or an existing native journal blocks a new import. The transaction validates all dates before adding any. The returned JSON contains the source digest, inserted days, unchanged days and total suggestions inspected. A later native journal supersedes a copied day for lookup without destroying provenance.

`all_prior(directory, cutoff, day)` returns texts from the half-open window [cutoff, day), newest day first in block order. `all_keys(directory, day)` returns evidence keys strictly before the session, including identities older than the text window. Each call reads native and imported rows in one transaction, including the initial schema checks. A concurrent native save cannot hide an imported day before its replacement is visible. Native evidence is restricted to the current journal generation. Older databases can omit any optional history table.

For diagnostics, `prior` and `keys` return just the unshadowed imports. Use the combined functions for novelty checks. Combining two separately read histories can omit or duplicate a day during a concurrent journal write.

This importer is scoped to historical sessions and suggestions. It does not reconstruct missing note references from rendered prose, manufacture native journal files, migrate embeddings, edit the vault configuration or convert status and lexical tables. A source with calendar entries and no suggestions can successfully yield an empty novelty window.

## Reproduce

Run `tools/check-import` for synthetic conflict, replay and metadata cases. Set `RF_IMPORT_MARA_DB` to the standalone Mara snapshot described in [the fixture](../tests/fixtures/import/README.md) to enable the independent comparison. That check imports into a temporary directory, verifies the five texts in exact order, repeats the import and checks the source byte-for-byte.
