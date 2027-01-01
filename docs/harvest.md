# Text geists

These eight compiled Blood built-ins port the extraction and voice-analysis
rules in GeistFabrik `ca5ffd26b09b4ad006852ac87ab82192a3d041ae`. The source
and prompt text are covered by the [upstream license](../tests/fixtures/GEISTFABRIK-LICENSE).

Use `rotefabrik.harvest.ids()` for the ordered registry. Call
`rotefabrik.harvest.one(id, notes, graph, day, mut stream)` once per selected
geist with the shared session RNG. The return value is an ordered vector of
`rotefabrik.sdk.Suggestion`. Each geist sees only eligible notes. No matches
produce an empty vector. The caller validates requested IDs before dispatch.
The calendar date controls the seed upstream.

| ID | Rule | Maximum |
| --- | --- | ---: |
| `claim_harvester` | Search up to ten notes for assertions, reported findings and causal claims | 2 |
| `definition_harvester` | Search up to ten notes for named terms and Markdown definition lists | 3 |
| `hypothesis_harvester` | Search up to ten notes for speculative statements | 2 |
| `question_harvester` | Prefer notes with more than one question mark per hundred tokens and gather three short questions together when available | 3 |
| `quote_harvester` | Group blockquotes in one sampled note, keeping quote and cite callouts | 3 |
| `sentence_variance` | Sample a relative sentence-length outlier exceeding two population standard deviations, with at least ten qualifying notes | 1 |
| `todo_harvester` | Extract capital TODO, FIXME, HACK or XXX markers from one sampled note | 3 |
| `uncertainty_mapper` | Sample from the three highest hedge rates at two or more per hundred words, five sentences and eighty words minimum | 1 |

## Differential evidence

`tools/check-harvest` builds a native probe and checks every ordered ID, text
and reference against two independent `--no-filter` CLI captures. The Mara
vault yields five suggestions and three abstentions. The eleven synthetic
station notes exercise all eight geists, including the grouped question and
a deliberate outlier. They yield nine suggestions. The test uses Blood, jq
and shell tools. It needs no model or reference installation.

To reproduce the existing receipts with the separately installed reference
CLI in offline mode, run the following for each input. The IDs are ordered
because sampling advances the same stream across geists. The files in
`tests/fixtures/harvest` omit the final blank line of standard output.

```sh
export TZ=UTC
ids=claim_harvester,definition_harvester,hypothesis_harvester,question_harvester,quote_harvester,sentence_variance,todo_harvester,uncertainty_mapper
for root in tests/fixtures/mara-01/input tests/fixtures/harvest/input; do
    d=$(mktemp -d)
    cp -R "$root" "$d/vault"
    find "$d/vault" -type f -exec touch -d '2024-01-31 12:00:00 UTC' {} +
    gf init "$d/vault"
    gf invoke "$d/vault" --geists "$ids" --date 2024-01-31 --no-filter --quiet >"$d/session.txt"
    sha256sum "$d/session.txt"
done
```

| Input | Original stdout SHA-256 |
| --- | --- |
| Mara | `1a7fda88c3ee81c7213498df0266381d190e631e3cf9dd8c4b272c4bc9b37bdf` |
| Stations | `f7f25bf60eecea7a941ffec0994e01ed60ef41ddbd8e063d4dc92fd8b3a5a516` |

## Compatibility boundaries

The port scans note bodies. Frontmatter-only question, quote, TODO or
definition-list candidates are unavailable. These scanners approximate the
reference regular expressions, especially around nested formatting, unusual
whitespace, non-ASCII digits, word boundaries and punctuation. The inline-code
mask reserves U+E000 through U+E00F. Variance uses two-pass binary64 arithmetic,
which can differ very near an outlier threshold. The CLI saves a factual
identity for an uncertainty observation and checks the source fingerprint
before deriving it. [The adversarial check](../tools/check-adversarial)
covers suppression after one year and visibility in raw mode.
