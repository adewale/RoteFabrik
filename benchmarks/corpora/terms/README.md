# Reproducing the undated 10,000-note term comparison

The [recorded run](result.json) checked **10,000 of 10,000 exact path maps** and **10,141,507 matching path-term frequencies**. Count each distinct term once per path and compare its frequency. Repetition within a note changes a frequency, not the number of entries. Empty suggestion lists can conceal a broken index. An earlier build counted image reference IDs and lost text after ordinary HTML formatting tags. It differed on 37,616 path-term entries on this input.

## Controls and reference snapshot

Use the [stress notes](../README.md#independent-10000-file-stress-input) at [40c11a4](https://github.com/Zettelkasten-Method/10000-markdown-files/tree/40c11a4bb9b96dbcf1cd3c109d32f50dbc8b61a2). The flat input directory must contain only the 10,000 original files. The harness verifies the 46,635,807-byte [upstream inventory](https://github.com/adewale/geist_fabrik/blob/ca5ffd26b09b4ad006852ac87ab82192a3d041ae/benchmarks/results/word_burst_bidirectional_pairs_isolated.json). These notes have no frontmatter or dated cohorts. Use default unigrams and bigrams, exclude quotes, and leave dates out of note contents.

The reference was the `lexical_notes` table after a successful `gf init` at [ca5ffd26](https://github.com/adewale/geist_fabrik/tree/ca5ffd26b09b4ad006852ac87ab82192a3d041ae) on a separate copy with modification times set to 2026-10-11 noon UTC. An invocation during inspection encountered SQLite contention. The reference comes from committed initialization data. No invocation result or timing enters this comparison.

To obtain the oracle, use that version's CLI and local model on a separate machine or supply an existing detached snapshot. Close all readers and writers before copying the database. If SQLite has a journal or WAL, obtain a consistent SQLite backup instead of copying one file. The analysis host needs only Bash, Node 24 and the [Blood toolchain](../../../README.md#build).

```sh
# Reference environment with the pinned gf executable and local model
cp -R stress gf-vault
touch -d '2026-10-11 12:00 UTC' gf-vault/*.md
GEISTFABRIK_OFFLINE=1 TZ=UTC gf init gf-vault
# After clean shutdown and checking for sidecars
cp gf-vault/_geistfabrik/vault.db gf-snapshot.db
```

## Replay

Run from the repository root on a frozen input copy. Each output directory must be new and private. Keep both snapshots and output directories outside the repository. The harness copies detached databases again before opening them read-only.

```sh
node benchmarks/corpora/terms/check.cjs test
benchmarks/corpora/terms/run "$STRESS_NOTES" "$GF_SNAPSHOT" "$NEW_DIRECTORY"
```

The [builder](build) copies the production extractor, the policy declaration and the fence scanner into a temporary Blood package. The [probe](probe.blood.in) emits an ordered stream of count maps for the verified input paths. This isolates extraction from sync, embeddings and ranking. The captured production extractor corresponds to [f47a221](https://github.com/adewale/RoteFabrik/commit/f47a22144a1c5c38eb2df13b9e55e5880d332a34). The replay compiles the currently checked out source.

To additionally check persistence, use another fresh vault and the compiled RoteFabrik CLI. After closing the database, supply the detached copy as a fourth argument. This mode is separate from the recorded extractor run.

```sh
cp -R "$STRESS_NOTES" rf-vault
touch -d '2026-10-11 12:00 UTC' rf-vault/*.md
unset RF_MODEL
build/rf init rf-vault
build/rf invoke rf-vault --date 2026-10-11 --no-filter --geist word_burst
# After clean shutdown and checking for sidecars
cp rf-vault/_rotefabrik/rote.db rf-snapshot.db
benchmarks/corpora/terms/run "$STRESS_NOTES" "$GF_SNAPSHOT" "$ANOTHER_NEW_DIRECTORY" rf-snapshot.db
```

The [comparator](check.cjs) checks both directions, rejects duplicate terms and fails on missing rows, invalid frequencies or any differing count. It writes aggregate counts and a digest to `comparison.json`. The reference digest covers each path, LF, its unchanged `counts_json` bytes and LF in ASCII path order. A fresh database can have a different physical SHA-256 because of timestamps and storage layout. Only the logical digest is required to match. This check makes no claim about burst rankings, historic edits, full CLI compatibility or speed.

## Opening the populated store twice

After moving lexical observation into initialization, rerun the [reopen test](reopen) on the original 10,000 files. On the reference copy, follow the initialization above with the following command before saving the detached database. Check for one healthy empty response and zero failed, skipped or unknown geists.

```sh
GEISTFABRIK_OFFLINE=1 TZ=UTC gf invoke gf-vault --date 2026-10-11 --no-filter --geist word_burst
```

Use the new reference snapshot on the analysis host. Allow space for a new vault, its database and detached copies of both databases.

```sh
benchmarks/corpora/terms/reopen "$PWD/build/rf" "$STRESS_NOTES" "$GF_SNAPSHOT" "$NEW_DIRECTORY"
```

This verifies the input inventory, initializes a new RoteFabrik vault, opens it in two further processes, checks the exact abstention text and empty stderr, then verifies every persisted frequency. RoteFabrik performs lexical work without loading the model. The reference also performed semantic work. Do not compare these command timings.

A previous version failed on the first reopen. The library limits each materialized query result to 128 MiB. The serialized term records alone occupied 346,069,400 bytes. RoteFabrik now reads each cached record by path while it holds the sync lease. The in-memory index, pending changes and reports still grow with the vault.
