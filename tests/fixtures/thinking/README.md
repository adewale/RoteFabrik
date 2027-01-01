# Assumptions, rewrites and abstraction

This independent synthetic capture uses the offline CLI from GeistFabrik
`ca5ffd26b09b4ad006852ac87ab82192a3d041ae` ([license](../GEISTFABRIK-LICENSE)).
Twenty notes include two opposing accounts of river flooding and two accounts
of a mill at different levels of abstraction. The field journal is rewritten
between the second and third recorded sessions. The final preview records a
fourth session even without a journal write.

## Reference collection

The following commands describe the original capture with the upstream CLI
installed separately. The Blood comparison runs offline with neither that
CLI nor model files.

```sh
export TZ=UTC
d=$(mktemp -d)
cp -R tests/fixtures/thinking/input "$d/vault"
cp tests/fixtures/thinking/earlier.md "$d/vault/Field journal.md"
find "$d/vault" -type f -exec touch -d '2024-01-01 12:00:00 UTC' {} +
gf init "$d/vault"
for day in 01 02 03; do
    if [ "$day" = 03 ]; then
        cp 'tests/fixtures/thinking/input/Field journal.md' "$d/vault/Field journal.md"
        touch -d '2024-01-03 12:00:00 UTC' "$d/vault/Field journal.md"
    fi
    gf invoke "$d/vault" --geist assumption_challenger --date "2024-01-$day" --no-filter --quiet --write
done
gf invoke "$d/vault" --geists assumption_challenger,concept_drift,scale_shifter \
    --date 2024-01-31 --no-filter --quiet >"$d/raw.txt"
```

The final stdout SHA-256 was `a72f326c28541a1e6dd0d58e762bd8dd1f215445c53c65449d3a35dd5b0fe205`.
`expected.json` retains each heading's ID, the full question and the ordered
references from its notes line.

A separate Node SQLite reader selected these rows from
`_geistfabrik/vault.db`. Each file concatenates the first 1,536 bytes of
each embedding in row order (384 little-endian binary32 values). The three
temporal components in historical rows are omitted.

```sql
-- current.f32 has 20 rows
SELECT note_path, embedding FROM embeddings
 WHERE note_path NOT LIKE 'geist journal/%' ORDER BY note_path;
-- history.f32 has 80 rows
SELECT s.date, se.note_path, se.embedding
 FROM sessions s JOIN session_embeddings se ON se.session_id = s.session_id
 WHERE se.note_path NOT LIKE 'geist journal/%'
 ORDER BY s.date, s.session_id, se.note_path;
```

## Blood replay

`tools/check-thinking` checks the receipt digests, prepares the current index
and four historical sessions, and compares all four suggestions in order.
`rotefabrik.thinking.one` dispatches the two current-snapshot geists and
abstains on drift without evidence. With ordered `temporal.History` records,
call `rotefabrik.thinking.drift` in the same position on the shared RNG.
A positive direction of change, at least three observations and a recent
rewrite above the threshold are required.

The text scanners work on parsed bodies. Markdown edge cases, title metadata
and punctuation can affect parity. Directional alignment is accumulated in
binary64 and can differ from NumPy binary32 near a cutoff or tie. This
comparison does not exercise inference or database writes in RoteFabrik.
