# Semantic snapshots and search

```blood
let snapshot = rotefabrik.sync.refresh(root)?
rotefabrik.time_notes.populate(root, mut snapshot.notes)?
let directory = rotefabrik.sync.managed_dir(root)?
let rows = rotefabrik.semantic.refresh(directory, root, model, snapshot.notes, day)?
let index = rotefabrik.semantic.prepare(rows.vectors)?
let nearest = index.nearest(0, 10)?
```

Pass a complete sync snapshot to refresh. The returned vectors match its order. The example assumes at least one note. Use the graph's eligible IDs to select rows for a user-facing index, keeping their original path order. Raw snapshots are accepted too. Templates remain in storage. Each row has 384 semantic components weighted by 0.9 and three calendar components weighted by 0.1. These are age in days divided by 365 and the sine of the creation and session day of year, each using a 365-day cycle.

`time_notes.populate` resolves virtual entry days, declared creation dates and dated filenames. For a physical note without a declared date, RoteFabrik estimates its creation time from the earliest of the modification time, inode change time and declared modification date. File times and RFC 3339 offsets resolve in UTC. Frontmatter date keys ignore case and surrounding whitespace. Modification uses a valid `modified` value, then `updated`, then the file mtime. RoteFabrik does not consult platform birth time.

Each successful sync stores the creation day and microseconds since midnight alongside the index. An edit or a touch can lower an estimate but cannot move it later. A declaration replaces the stored instant even when it moves later. If the declaration disappears, the estimate retains the earlier of that instant and the new evidence. A committed deletion or conversion to dated entries clears the physical origin. A failed sync leaves it intact. Existing databases begin recording origins on their first sync with this version. Earlier estimates absent from the database cannot be recovered.

Always pass a fresh raw sync result to populate. Raw projections and lexical cohorts still use dates declared in the source. Calendar vector construction uses the same stored origin as date-based suggestions. Source fingerprints describe content and parser settings, so a touch may update a creation estimate without a reparse.

## Persistence

The cooperating sync lease covers source validation, inference, vector publication and close. Physical inputs include frontmatter. Virtual entries use their own bodies. Refresh checks path membership, projections and raw fingerprints before encoding. It rechecks membership, bytes, identity and times before publication. A writer external to this protocol can still edit a note after its final check. Retry a stale snapshot from sync.

Cache signatures bind content to a pinned model and an encoder revision. Cache misses use local [MiniLM files](encoder.md). The refresh API can reuse a complete cache without loading the model. The CLI still requires `--model DIR` or `RF_MODEL` for `nearest`, filtered invocations and raw invocations of semantic geists. The changed and unchanged counts refer to semantic computations. Replacing a source invalidates its cache, including all its virtual entries. The calendar suffix is always recomputed.

An immediate transaction verifies the base fingerprints and complete path set before publishing cache entries and the day's rows together. Repeated days replace matching paths. The sync transaction prunes history after all replacements, so edits keep earlier days and deleted paths lose their history before reuse. Read one day through `Store.session_vectors(day)` and decode BLOBs with `rotefabrik.semantic.unpack`.

The CLI uses `session_embedding_retention` to keep the selected day plus the most recent N other dates. The default is 730. Zero keeps all dates. Pruning and vector publication share a transaction. Earlier saved suggestions remain available for novelty and replay.

## Exact scoring

The [reference reduction](https://github.com/adewale/geist_fabrik/blob/ca5ffd26b09b4ad006852ac87ab82192a3d041ae/src/geistfabrik/vector_math.py) uses scaled binary64 directions and adjacent pairs of separately rounded products. Search strips the calendar suffix from 387-value rows. Other widths pass through. Zero directions score zero. Identical nonzero directions score one. The score is clamped to the cosine range. `matches` applies an exact inclusive or strict threshold. `nearest` excludes the query row, while `search` takes an external vector and considers every row. Both keep ties in input order and scan all rows with bounded top-k output.

## Verification

Native tests cover rollback, stale input, delete and re-add, virtual entries and [21 independently captured session digests](../tests/fixtures/temporal/README.md). A generated property compares bounded ranking with a stable full sort. The model check below uses a fresh temporary copy, queries both days, rejects stale input, changes one file and then removes it. It compares all 420 directed neighbours and 1,260 threshold decisions against rankings on the independent semantic vectors, with score error at most 0.00001.

```sh
tools/check-search /path/to/all-MiniLM-L6-v2
```
