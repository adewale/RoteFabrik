# Recorded sessions, format 1

Each case holds UTF-8 Markdown under `input/`, a `manifest.json` containing input SHA-256 digests, execution conditions and provenance, and an independently recorded `expected.json`. Arrays are ordered. The stable projection retains the exit status, note count, per-geist execution log, raw and filtered suggestions, filter counts, selected suggestions and journal outcome. The digest binds that projection. Verify the fixture offline with `tools/check-fixtures`.

## Mara, January 2024

This fictional notebook and receipt come from [GeistFabrik](https://github.com/adewale/geist_fabrik/tree/ca5ffd26b09b4ad006852ac87ab82192a3d041ae), under the adjacent MIT notice. The archive in that revision records engine **5cff8faf**, an earlier version. This case is a historical contract. Report comparisons to a current engine separately.

The first snapshot starts with empty history. The 20 source files under `testdata/narrative_vault/notes` and the January entry in `journal.json` form the 21 input files. The 19 eligible notes exclude the two root templates. Observation time is UTC. The date seed is 20240131. No intermediate random draws were recorded. Do not use the state of a standalone geist invocation to explain sampling in this full session.

To check provenance, decompress the named archive with `xz -dc`, take the string under `dated.json`, decode as JSON and project snapshot zero. The original frozen corpus manifest hash and all input digests must match. The independent report contains timing and other diagnostics intentionally omitted from the equality contract. Do not re-bless expectations from RoteFabrik or modify the checked-in vault during replay.
