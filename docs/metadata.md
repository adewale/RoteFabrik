# Metadata and voice

These six compiled Blood built-ins use the eligibility graph, parsed body
words, resolved dates and the shared session RNG. Use
`rotefabrik.metadata.ids()` for the registry and
`rotefabrik.metadata.one(id, notes, graph, day, mut stream)` once for each
selected ID. Supply the result of `rotefabrik.time_notes.populate` so an
undeclared modification date falls back to file time.

| ID | Decision |
| --- | --- |
| `metadata_driven_discovery` | Sample up to 300 notes. Pair two older than 90 days with root type-token ratio above 15 after rounding to three decimals. |
| `question_generator` | Draw a frame for each eligible title above 50 body words and sample up to three results. Skip virtual notes, date prefixes, titles without letters and existing questions. |
| `self_and_other` | Compare strong first-person singular writing with first-person plural notes or report a rare plural voice. |
| `structure_diversity_checker` | Inspect up to eight recent notes, with descending path ties. Offer a contrasting example if at least 70% share one of at most two structures. |
| `stub_expander` | Rank stubs by distinct backlinks after shuffling equal ranks. Five backlinks raise the strict word cutoff from 50 to 100. |
| `voice_absence` | Check at least twenty notes for rare future tense and questions. Sample from recent notes with ascending path ties if none use the voice. |

## Independent comparisons

`tools/check-metadata` compares the complete ordered core suggestion JSON.
[Mara](../tests/fixtures/metadata/mara.json) yields four suggestions and four
abstentions. The [workshop](../tests/fixtures/metadata/workshop.json) uses two
old, high-diversity vocabulary controls, a three-task outlier, twenty notes
and a tiny stub with two backlinks. All six geists fire, producing seven
suggestions. The probe substitutes the fixed capture date for absent mtimes.

The receipts were projected from the unmodified, offline GeistFabrik CLI at
`ca5ffd26b09b4ad006852ac87ab82192a3d041ae`
([license](../tests/fixtures/GEISTFABRIK-LICENSE)). To repeat the reference run
with that separate installation, use each of `tests/fixtures/mara-01/input` and
`tests/fixtures/metadata/input` as `$root`. The projection retains embedded newlines
and the trailing space before the structure prompt's paragraph break.

```sh
export TZ=UTC
d=$(mktemp -d)
cp -R "$root" "$d/vault"
find "$d/vault" -type f -exec touch -d '2024-01-31 12:00:00 UTC' {} +
gf init "$d/vault"
ids=metadata_driven_discovery,question_generator,self_and_other,structure_diversity_checker,stub_expander,voice_absence
gf invoke "$d/vault" --geists "$ids" --date 2024-01-31 --no-filter --quiet >"$d/raw.txt"
jq -Rs 'split("\n## ")[1:] | map(split("\n_Notes: ") as $pair |
  ($pair[0]|split("\n")) as $body |
  {geist_id:$body[0], text:($body[1:]|join("\n")),
   notes:($pair[1]|split("\n")[0]|.[2:-3]|split("]], [["))})' "$d/raw.txt"
```

Mara stdout SHA-256 is `21e6444c3bc09174e44edc40e4a84b7316ac068ea8172032217f674947b36533`.
Workshop stdout SHA-256 is `c628e8fab0f2efb367c430239d85a6d1dddc19b31bd9b884ec26a4f4f5fcd809`.

## Boundaries

The core suggestion omits the optional upstream `title` field for a reframed
question. The question itself is present in the suggestion text. These
built-ins use built-in metadata with no custom provider overrides.
Classification uses body word counts, so large frontmatter blocks can affect
density decisions differently. The date projection loses intraday ordering.
The [harvester](harvest.md) text scanners also supply voice tokens, so the
same Unicode and markup caveats apply.
