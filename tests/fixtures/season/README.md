# Dated synthetic vault

The [input](notes.json) contains 52 original fictional notes. Titles come from file names. Each note declares creation and modification dates. The topics include recurring autumn orchard work, a winter and spring estuary survey, older field visits and unrelated travel, library and archive notes. The vault includes no real notes or session output.

## Reference

A separate installation of [GeistFabrik ca5ffd26b09b4ad006852ac87ab82192a3d041ae](https://github.com/adewale/geist_fabrik/tree/ca5ffd26b09b4ad006852ac87ab82192a3d041ae) used the [offline CPU reference environment](../embeddings/README.md) in UTC with the bundled MiniLM files. The captured prompts are under the [upstream licence](../GEISTFABRIK-LICENSE). Starting with one file per input record in a fresh vault, the unmodified CLI ran in this order with a fresh session RNG seeded 20240415 for each invocation.

```sh
gf init "$vault"
for geist in seasonal_patterns temporal_clustering recent_focus; do
    gf invoke "$vault" --date 2024-04-15 --no-filter --geist "$geist"
done
```

An external SQLite reader matched note bytes against the source files and projected each embedding from the following query.

```sql
SELECT n.path,n.content,e.embedding
FROM notes n JOIN session_embeddings e ON n.path=e.note_path
JOIN sessions s ON s.session_id=e.session_id
WHERE s.date='2024-04-15' ORDER BY n.path
```

The [binary fixture](2024-04-15.f32) concatenates these BLOBs, 1,548 bytes per row in input order. The three output JSON files preserve headings, prompt text and ordered link references extracted from the independent CLI responses. Digest checks cover all five files. Run `tools/check-season` offline to parse notes, rebuild the graph, prepare the semantic index and compare all six prompts.

## Scope

Use `rotefabrik.season.one` after populating note dates. The index must cover the full ordered note list. The graph controls eligible notes. The current port compares calendar days. It cannot recover times of day omitted by the parser. The recorded test isolates prompt selection from variations introduced by recomputing embeddings on other CPUs.
