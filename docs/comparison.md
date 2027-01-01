# RoteFabrik and GeistFabrik

**Scope update.** This report covers the original three small inputs. The [larger-vault study](scale.md) found differences in raw results and persisted state. See the [Linux and extension checks](portability.md) for additional coverage.

This report compares [RoteFabrik 82f9ae5](https://github.com/adewale/RoteFabrik/tree/82f9ae5) with [GeistFabrik ca5ffd26](https://github.com/adewale/geist_fabrik/tree/ca5ffd26b09b4ad006852ac87ab82192a3d041ae). Unless specified, a delta is RoteFabrik minus GeistFabrik. Negative elapsed time and memory deltas are improvements.

## Performance

RoteFabrik used less elapsed time and peak memory in **36 of 36 paired measurements**. The 27 invocation pairs produced identical rendered suggestion rows. The other nine pairs initialized their vaults. First full invocation times fell by 82.5–89.7%. Warm invocations used the persisted note and prompt vector caches. The biggest ratios include substantial reference CLI startup costs.

The table gives medians of three fresh processes per engine, vault and phase. GF is GeistFabrik and RF is RoteFabrik. RSS is peak resident memory in MiB. Speedup is GF time divided by RF time. The graph phase invokes only the unfiltered density plugin.

| Vault | Phase | GF ms | RF ms | Time Δ | Speedup | GF RSS | RF RSS | RSS Δ |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| density | init | 12265 | 14 | -99.9% | 876.07x | 456.9 | 9.0 | -98.0% |
| density | cold | 13475 | 2362 | -82.5% | 5.70x | 618.1 | 191.9 | -68.9% |
| density | repeat | 10910 | 32 | -99.7% | 340.94x | 566.6 | 9.3 | -98.4% |
| density | graph | 11586 | 15 | -99.9% | 772.40x | 456.1 | 9.2 | -98.0% |
| kepano | init | 13096 | 13 | -99.9% | 1007.38x | 457.0 | 8.9 | -98.1% |
| kepano | cold | 14090 | 1447 | -89.7% | 9.74x | 638.7 | 192.0 | -69.9% |
| kepano | repeat | 13154 | 20 | -99.8% | 657.70x | 570.5 | 9.3 | -98.4% |
| kepano | graph | 12372 | 13 | -99.9% | 951.69x | 456.8 | 9.2 | -98.0% |
| mara-01 | init | 11943 | 22 | -99.8% | 542.86x | 457.5 | 9.0 | -98.0% |
| mara-01 | cold | 16253 | 2737 | -83.2% | 5.94x | 648.1 | 195.1 | -69.9% |
| mara-01 | repeat | 12500 | 57 | -99.5% | 219.30x | 567.1 | 10.0 | -98.2% |
| mara-01 | graph | 12347 | 18 | -99.9% | 685.94x | 456.5 | 9.2 | -98.0% |

### Managed database size

After init, two default previews and one raw density preview, main database sizes were identical across all three repetitions of a given vault and engine. These figures exclude model files, source notes, configuration, external plugins and filesystem allocation overhead. The schemas retain different data.

| Vault | GF KiB | RF KiB | Δ KiB |
| --- | ---: | ---: | ---: |
| Density | 276 | 192 | −84 |
| Kepano | 320 | 216 | −104 |
| Mara | 596 | 380 | −216 |

### Measurement conditions

Both CLIs ran offline on the same Linux x86-64 cloud host with a four-CPU quota and 16 GiB memory limit. The reference used CPython 3.12.14, CPU PyTorch 2.16.0, sentence-transformers 6.3.0, scikit-learn 1.10.0 and NumPy 2.6.0. OpenMP, MKL and OpenBLAS used four-thread limits. The Blood 0.0.29 release build used Clang 19 and up to four parallel chunks. Both used the pinned all-MiniLM-L6-v2 weights. No application compiler or test suite ran during the timing comparison.

Each repetition used fresh files, identical mtimes, UTC, the same January 31 session date and a new managed database. Cold means the first invocation after init. Repeat means a fresh process with the same database. Timing includes process startup. No OS cache flush was attempted. The numbers describe CLI latency on this host. They do not isolate encoder kernel throughput.

The primary run measured all reference samples first and then all port samples. In an additional [reverse-order check](../benchmarks/reverse-mara.csv), the first full Mara invocation took 3,654 ms with RoteFabrik followed by 12,493 ms with GeistFabrik. Both returned the same five rows. The extra pair is excluded from the medians above.

[Method and reproduction](../benchmarks/README.md) · [GeistFabrik samples](../benchmarks/geistfabrik.csv) · [RoteFabrik samples](../benchmarks/rotefabrik.csv) · [Full deltas](../benchmarks/deltas.csv) · [Database sizes](../benchmarks/storage.csv)

## Compatibility

All 45 enabled geist IDs match in registry order. The six independent [reference sessions](../tests/fixtures/invocations/README.md) returned **81 of 81 matching suggestions**. The comparison checks each geist ID, exact wording, ordering and ordered note references. Every repeated default invocation also matched, another 15 of 15 suggestions. No preview changed the Markdown inputs or created journal entries.

Note, link and tag counts agree between the reference SQLite tables and rf stats. Links count parsed occurrences, including links that do not resolve to eligible notes. The graph column counts distinct directed edges in RoteFabrik.

| Vault | Notes | Links | Tag rows | Graph edges | Raw | Selected | Suggestion delta |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Density | 9 | 16 | 0 | 3 | 21 | 5 | 0 |
| Kepano | 10 | 44 | 7 | 7 | 20 | 5 | 0 |
| Mara | 21 | 18 | 20 | 18 | 25 | 5 | 0 |
| Total | 40 | 78 | 27 | 28 | 66 | 15 | 0 |

A separate [two-day run](../tests/fixtures/history/README.md) matched 21 of 21 full prompts saved on January 31 and 10 of 10 on February 1 after novelty filtering. This brings the total to **112 of 112 ordered output rows** across eight recorded comparisons. Some rows recur across modes. Warm replays are additional checks.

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
