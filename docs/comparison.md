# RoteFabrik and GeistFabrik

This report compares [RoteFabrik 82f9ae5](https://github.com/adewale/RoteFabrik/tree/82f9ae5) with [GeistFabrik ca5ffd26](https://github.com/adewale/geist_fabrik/tree/ca5ffd26b09b4ad006852ac87ab82192a3d041ae). Unless specified, a delta is RoteFabrik minus GeistFabrik. Negative elapsed time and memory deltas are improvements.

## Compatibility

All 45 enabled geist IDs match in registry order. The six independent [reference sessions](../fixtures/invocations/README.md) returned **81 of 81 matching suggestions**. The comparison checks each geist ID, exact wording, ordering and ordered note references. Every repeated default invocation also matched, another 15 of 15 suggestions. No preview changed the Markdown inputs or created journal entries.

Note, link and tag counts agree between the reference SQLite tables and rf stats. Links count parsed occurrences, including links that do not resolve to eligible notes. The graph column counts distinct directed edges in RoteFabrik.

| Vault | Notes | Links | Tag rows | Graph edges | Raw | Selected | Suggestion delta |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Density | 9 | 16 | 0 | 3 | 21 | 5 | 0 |
| Kepano | 10 | 44 | 7 | 7 | 20 | 5 | 0 |
| Mara | 21 | 18 | 20 | 18 | 25 | 5 | 0 |
| Total | 40 | 78 | 27 | 28 | 66 | 15 | 0 |

A separate [two-day run](../fixtures/history/README.md) matched 21 of 21 full prompts saved on January 31 and 10 of 10 on February 1 after novelty filtering. This brings the total to **112 of 112 ordered output rows** across eight independent comparisons. Some rows recur across modes. Warm replays are additional checks.

The inputs are small, redistributable samples. An empty result from an individual geist is legitimate. Whole sessions alone cannot establish the non-empty behaviour of all 45 geists. Separate fixtures exercise sparse and clustered populations, seasonal groups, historical rewrites, several calendar dates and abstention.

### Two differences found and fixed

- Same-day creation prompts followed the sorted listing returned by the high-level Blood filesystem. GeistFabrik uses directory discovery order. The CLI now reads the native order through Blood's directory cursor. The test records that order as an input and fails when it cannot reproduce the listing. A separate shared tmpfs vault produced the same alternate order in both programs.
- Two equal linkage distances caused an extra cluster on Mara. Matching the short-array comparator order removed the extra prompt and restored the shared random stream for later prompts. All 19 eligible Mara notes are noise in the clustering regression. The positive 12-note fixture still produces two clusters, 24 matching label terms across two methods and 12 matching representatives.

## Behaviour outside the comparison

These results apply to the pinned samples and tested platform. They do not certify the entire upstream test suite, arbitrary vaults or identical numerical rounding on other CPUs. Both the reference and this port are sensitive to directory enumeration and numerical ties. Larger arrays and other NumPy builds can break ties differently.

- The Blood CLI has different presentation, fewer diagnostics and a separate database. History import copies v15 suggestions and available evidence into managed tables. Earlier embeddings, status tables and lexical histories are not migrated.
- Linked Blood geists share a process. RF/1 workers have process-level deadlines and durable admission state. Upstream executable modules must be ported explicitly. In-memory search is the supported backend.
- The parser and lexical scanner have documented [Unicode and Markdown limits](lexical.md). The implementation uses calendar days where sub-day data is unavailable.
- A measured performance win on these inputs cannot establish throughput on a large vault, after extensive edits, on accelerators or for a long-running in-process reference service.

## Implementation size

Physical lines include comments and blanks. RoteFabrik embeds many tests in application files, so this count includes tests on both sides. It excludes dependencies, model weights, scripts outside the measured trees, fixtures and documentation. This describes repository size and says little about completeness.

| Scope | GeistFabrik | RoteFabrik | Delta |
| --- | ---: | ---: | ---: |
| Language source files including tests | 251 | 161 | −90 |
| Physical source lines including tests | 71,345 | 13,848 | −57,497 |
| Bundled geists | 45 | 45 | 0 |

Count tracked Python files under src/geistfabrik and tests for the reference and all tracked Blood files in this repository. The four release executables together occupy 8,980,064 bytes on the test host. Both engines use the same local model data.

## Test evidence

| Check | Result |
| --- | --- |
| Blood tests on Linux x86-64 | 143 of 143 portable VM cases and 191 of 191 native cases |
| Generated properties | 21 portable properties × 1,000 seeds, plus 100 seeds for the native-only exhaustive burst comparison |
| Independent MiniLM rows | 21 of 21, minimum cosine 0.9999999999994439, maximum absolute component error 2.124 × 10⁻⁷ |
| Semantic retrieval | 420 of 420 ordered neighbours and 1,260 of 1,260 threshold decisions, one stale snapshot rejected, one edit and one deletion detected |
| Numerical reproducibility | All nine embeddings identical between ordered parallel and serial runs over 24 batches |
| History import | Five ordered texts from the copied v15 Mara database. The second import inserted zero new sessions and preserved the input bytes |
| EveryState | Attempt, Journal and Shadow explored 24, 11 and 11 distinct safe states. Each unsafe control raised its expected invariant. The checks include a rejected double settlement and crash recovery |

The VM covers the portable subset of the native suite. Counts overlap. The
extra seed runs exercise generated properties, so they are reported separately.
The [audit protocol](audits.md) records what the finite models cover.
