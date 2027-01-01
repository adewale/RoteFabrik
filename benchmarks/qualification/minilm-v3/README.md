# Numerical and traversal regressions

The [corrected sources](https://github.com/adewale/RoteFabrik/tree/dbde446792b0c294a478ac2f09ff412696c099c7) were checked against GeistFabrik ca5ffd26 on Linux x86-64. The [first attempt](../large-v2/README.md) had matched every suggestion but changed two stored assignments. Neither the clustering algorithm nor its thresholds changed. The [CPU calculations](../../../docs/encoder.md#cpu-floating-point-behavior) and [directory traversal](https://github.com/adewale/RoteFabrik/blob/097377bca51d80c8c2cfacc75e0ea400e7a69e02/calendar_order.blood) changed.

## Untimed checks

- The [fresh CLI replay](fresh.json) on five retained inputs matched 214/214 raw and 25/25 selected suggestions, 162/162 stored label groups and all 5,926 semantic and calendar checks. Every maximum absolute component error in the report was zero.
- A [5,001-note replay](5001-index.json) from an empty index also matched 50 raw and five selected suggestions. Both programs assigned 4,072 notes to the same 98 groups.
- The [10,000-note replay](10000-index.json) from an empty index matched 50 raw, 32 filtered and five selected rows and 290/290 sets grouped by stored label. All 7,599 assigned paths matched. This restored both Field 04555 and Field 09586.
- Direct comparison of the raw semantic cache entries matched 5,001/5,001 and 10,000/10,000 vectors bit for bit. SHA-256 of the concatenated 384-component float32 little-endian blobs in path order was `372092b548291869fdaa1c213033a13f42fca30a415254958cab54b1c9093bc9` at 5,001 and `f24bb27c6a08c2d3e17606d51b93daeb393d3deb9cfb459f85756f9ee352deb8` at 10,000. These are narrower checks than a claim about arbitrary documents. An additional empty-text experiment with two active tokens showed a peak absolute error of 2.45 × 10⁻⁷ rounded up, within tolerance.
- The [partition probe](partitions.txt) encoded 128, 512, 1,024, 4,096 and 5,001 notes as separate populations. The four numerical comparisons and all five [reference digests](../../../docs/clusters.md#numerical-contract) passed.
- [Nested discovery](../../../tools/check-nested) checked six same-day notes spread across siblings, children and grandchildren. The oracle and fixed build agreed. The older build visited the first sibling's child before visiting the other sibling, changing both prompt text and citations.

## Binaries and migration

| Executable | SHA-256 |
| --- | --- |
| Guarded CLI with AVX-512 projection enabled | `6625c7e2fb3aaa4f8b43c6fc1d0510e902b92cea39ef9f859e7525dc14f0c587` |
| Separate portable CLI | `70ca1ae790db411097d03c99eccb1ac8fb6f5c6029acdfbd4c1b80738d1f7faa` |
| Prior CLI with v2 cache keys | `b7a80b5b61aefab8f76fe5286c679e6f59204e2f90a07e8dcae640cc6c91d21b` |
| Weekly corpus probe | `1ca4a277e4f931a3586e242551a5d98121dcabe57ecb5d23f10c2612ca2722b8` |

The [cross-build test](../check-encoder-builds) matched all 1,920 components from the portable CLI and the two modes of the guarded CLI. A second invocation migrated five v2 entries to v3 with the prior day's session vectors byte-identical. The reference libraries and scratch numerical probes used during investigation are absent from the binaries.

To repeat the correctness checks, follow the [build instructions](../../../docs/encoder.md#optional-avx-512-projections) and [archive setup](../README.md#replaying-completed-comparisons), then run the following from the repository root.

```bash
tools/check-nested "$GF"
tools/check-nested "$PWD/build/rf-avx512"
tools/check-cluster-scale "$RF_MODEL"
benchmarks/qualification/check-encoder-builds build/rf build/rf-avx512 /path/to/v2/rf
RF_AVX512=1 benchmarks/qualification/replay-scale "$ARCHIVE_ROOT" "$PWD/build/rf-avx512" /tmp/fresh-replay
```

For the larger replays, generate a fresh directory with `tools/scale-vault` at the specified size. Use an empty `.obsidian` directory for the 10,000-note case. Run `init` followed by `invoke` on 2026-01-31, then repeat with `--no-filter` and, at 10,000 notes, `--full`. Use [compare-index.cjs](../../scale/compare-index.cjs) on the closed reference and candidate vaults. Only the separately timed runs support speed claims.

## Replayed upstream histories

The [corpus harness](../../corpora/README.md) checked all six manifests, all recorded days, every comparison and each individual executable digest. Both monthly cases used the guarded CLI. Weekly calls used the separate production-code probe. The large lexical comparison used the [pinned live projection](../large-current.json) in place of the obsolete archive.

| Profile | Recorded steps | Matched comparisons |
| --- | ---: | ---: |
| [Smoke](smoke.json) | 32 weeks | 448/448 |
| [Standard](standard.json) | 32 weeks | 448/448 |
| [Large lexical](large.json) | 32 weeks | 64/64 |
| [Large semantic prefix](large-prefix.json) | 2 weeks | 28/28 |
| [Mara dated cohorts](dated_cohorts.json) | 24 months | 96/96 |
| [Mara observed additions](observed_additions.json) | 24 months | 96/96 |

These add up to 1,180 comparisons. Each monthly case includes 24 read-backs of saved selections. The underlying upstream oracle provides two weeks of semantic results at 10,000 initial notes. The lexical run supplies a separate 32 weeks of results. Neither represents a timed, full-registry invocation.
