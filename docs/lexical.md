# Lexical observations and weekly populations

`rotefabrik.lexical.observe(root, day, policy)` refreshes the source index and reads the most recently published projection under the sync lease. Pass an explicit UTC calendar day in YYYY-MM-DD form. The caller receives path-ordered `current` documents and policy-specific `additions`. Both can feed `population(documents, end_day, weeks)`. Dates in the result are signed days since 1970-01-01. Unknown creation dates are set below 0001-01-01, so undated documents cannot enter dated cohorts. Dated headings take priority over a created field and an ISO date at the start of a filename. File modification time is never a writing date.

For a frontmatter creation date the cohort uses the written calendar day, even if the time zone offset puts the instant on a different UTC day. The entire value must parse and its year must fall between 1900 and 2200 inclusive. Use `YYYY-MM-DD` or an ISO date and time with that date prefix. Compact dates and ISO week dates are unsupported. An invalid declaration falls back to a date at the start of the basename, even in a nested directory. The next character after the date cannot be a digit.

The CLI records lexical observations on every successful index refresh, including init, graph-only previews and lookups. The observation clock uses the current UTC day independently of the requested session date. Set `RF_OBSERVED_DAY=YYYY-MM-DD` only for a deterministic replay on scratch data. Direct calls to the low-level sync module do not record lexical observations. The source refresh and lexical update are two transactions. A crash in between can leave an older lexical snapshot until the next observation. The second transaction writes changed extraction rows, retired paths and the capture watermark together. One cooperative lease spans both transactions. The CLI uses the returned snapshot for graph building and excerpts. The baseline tracks successive successful observations, so it cannot see an intervening edit that was reverted before the next observation.

## State transitions

| Input | Current terms | Captured evidence |
|---|---|---|
| First observation | Baseline | Empty |
| Subsequent source addition | Extract | All positive terms |
| Changed body | Recompute counts | Positive frequency differences only |
| Unchanged body | Reuse counts | Retain and tighten next lower bound |
| Capture paused | Continue indexing | Retain existing events |
| Index disabled | Return empty | Retain events privately for live paths |
| Resume either mode | Rebaseline | Skip changes over the pause |
| Extraction policy change | Rebaseline under new key | Restore only matching policy history |
| Clock regression | Advance body baseline | Suppress event and retain latest bound |
| Deleted source | Remove rows | Drop all histories for missing paths |

A policy key covers extraction version, 1–3 word phrase limit, quote inclusion and deduplicated sorted exclusions. Both the physical source and virtual identity are checked before lexical extraction and reporting. Templates, managed files and the Geist journal are excluded. Exclusions are prefixes or whole-path patterns with `*` and `?`. Literal [directory prefixes](portability.md#what-differs-on-a-mac) also match the stored spelling when both paths identify the same folder. Pattern matching remains case-sensitive. Character classes are rejected before sync. Policies affect lexical output only. The sync index still contains source text, and historical evidence can become visible again if its former policy is restored. Use a trusted, private vault and database.

Each event is the union of additions to one path within a Monday-based UTC week. Its lower bound is the preceding confirmed observation and its upper bound is the latest positive edit. A cutoff before that upper bound hides the whole event. The evidence digest covers ordered count revisions independently of path. The sparse collector counts a body or history once per week, including for identical content at different paths. Empty bins have zero exposure. Each term has parallel sorted bin and count vectors. Candidate order follows first path and then lexical order within that document. RF-170 can consume those sufficient statistics directly.

Adding the same prose to two newly observed files gives one distinct history. Adding it to a previously indexed file with no terms gives a second history, even in the same week. This distinction applies to new observations. Existing evidence stays intact because old digests cannot recover whether a source was new or previously termless.

## Evidence and remaining differences

Run `tools/check-lexical`. The native tests use real bsqlite through Blood's in-memory filesystem and reopen the database for each observation. The weekly union case adapts [this pinned GeistFabrik test](https://github.com/adewale/geist_fabrik/blob/ca5ffd26b09b4ad006852ac87ab82192a3d041ae/tests/unit/test_word_burst_integration.py#L270-L304). In that case soil gains aurora, then nebula. The event has four positive terms and is first visible on January 8. Other tests cover state transitions and compare 100 generated sparse populations with a dense scan. These are source-derived expectations and generated comparisons. No cross-engine run is implied.

Observations have day resolution. A compact text scanner covers ordinary prose, fenced and single-backtick code, links, quotes and simple URL boundaries. It resolves same-line Markdown reference definitions anywhere in the document, keeps footnotes as prose, and distinguishes inline formatting tags from blocks and hidden content. CommonMark and HTML handling remain incomplete, particularly for multiline tags or link labels, entities and nested containers. Treat exclusions on complete paths as the privacy boundary. Body markup cannot guarantee redaction. Sparse output uses memory proportional to selected document-term pairs, without the reference implementation's batch limit or persistent term IDs. The local store uses its own versioned extraction key and BLAKE3 digests. It does not open a GeistFabrik database.

### Comparing an undated corpus

Undated documents can yield identical empty suggestion lists even with substantial tokenization differences. After observing the same corpus with the same policy, close both applications and compare detached database snapshots. Read GeistFabrik's `lexical_notes.counts_json` by path. Match every key and frequency against the `term` and `frequency` pairs in RoteFabrik's `lexical_docs.payload.counts`, including checks for extra paths or terms. Keep template-only empty records separate from prose. A long-lived reader on the live database can block the next writer and invalidate a timing run.

### Unicode and cached observations

The index and [question renderer](burst.md#presentation) share a word scanner. It applies NFKC to visible lines, starts words at letters, keeps combining marks and internal apostrophes, and applies NFKC again after case folding. Byte offsets refer to the visible, normalized source before folding. Unicode normalization introduced `terms-v2` after `terms-v1`. Resolved Markdown labels and visible HTML text now use `terms-v3`. The first observation under the new key rebuilds the baseline without reporting the change in extraction rules as new writing. Existing event records stay under their earlier policy. They do not contribute to observed additions under the new policy.

[Normalization](../src/lexical/lexical_unicode.blood) uses Blood's canonical decomposition, combining classes, composition and simple case folding. The [additional tables](../src/lexical/lexical_unicode_data.blood) use the [Unicode 15.1.0 database](https://www.unicode.org/Public/15.1.0/ucd/) under the [Unicode license](tokenizer-unicode-license.txt). To reconstruct the data, take the tagged compatibility mappings from field 6 of `UnicodeData.txt` and the status F mappings from `CaseFolding.txt`. Keep each table in scalar order. Concatenate its mappings into a flat scalar array and pack each source scalar and its starting offset as `(source << 14) + offset`. Append a sentinel with source `0x3ffff` and the final array length. For letter recognition merge adjacent L* ranges from `extracted/DerivedGeneralCategory.txt` into half-open intervals, omitting U+2EBF0 through U+2EE5D to match the reference's Unicode 15.0 repertoire. Newly assigned characters can still differ across library versions.

In a separate conformance run, each of the five strings on every data row of Unicode 15.1.0 `NormalizationTest.txt` normalized to column four (95,370 checks). The repository tests include expanding folds, combining marks, multibyte characters, ligatures and quoted passages.
