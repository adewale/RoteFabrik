# Full histories with the revised encoder

These [corpus replays](../../corpora/README.md) use the integrated sources at [5344ba5](https://github.com/adewale/RoteFabrik/tree/5344ba5d010b5f61f0acc65faffaeeaeb9ac73ac). Each started from the first observation in its own directory. All receipts include input, reference and executable digests. We retained the original generated inventories and verified reference projections. The lexical run uses the [live GeistFabrik projection](../large-current.json) from the pinned revision.

## Monthly sessions

The guarded CLI ran both histories. Each used the reference's saved configuration and a distinct vault.

| Report | Months | Raw | Filtered | Selected | Saved round trips |
| --- | ---: | ---: | ---: | ---: | ---: |
| [Dated cohorts](dated_cohorts.json) | 24 | 862 | 815 | 120 | 24 |
| [Observed additions](observed_additions.json) | 24 | 875 | 833 | 120 | 24 |

All 144 independent output stages matched, including ordered citations. The two receipts each report 96 comparisons because they also check 24 saved-session reads. Those reads compare to the original selected rows, the emitted rows and the independently saved counts. Count each selected row once. The test also checks whether the journal file was written on the expected day.

## Diagnostic and storage checks

[The portable partition test](partitions.txt) exercised the [four sensitive comparisons](../../../docs/clusters.md) and the complete 128, 512, 1,024, 4,096 and 5,001 input prefixes. All 10,761 assignments including noise matched the independent digest for the corresponding size. The test computes each RoteFabrik vector once and then runs the partition algorithm on each prefix. Use the [fresh CLI replay](../scale-fresh.json) and full paired blocks to check output strings and persisted labels separately.

The [reopen test](../../corpora/terms/README.md#opening-the-populated-store-twice) with CLI SHA-256 `6e10da9b922050fc8c4227c50867372bafe749bf360cf925eb4c0c180f827810` reproduced [the stored term receipt](../terms-stored.json) byte for byte after initialization and two queries. The live reference performed additional semantic work on those 10,000 files. We exclude those command times.

## Executables and migration

| Linux x86-64 executable | SHA-256 |
| --- | --- |
| CLI, portable release | `6434cfb900297531cb67a935f2c2018ea54cd182b9b55f94b48244881e6ea47b` |
| CLI, guarded release | `6e10da9b922050fc8c4227c50867372bafe749bf360cf925eb4c0c180f827810` |
| Weekly corpus probe, portable release | `0a5245e7637fc678a43b368c22bd0539a8bfac4a9f96a841ffe42ca96cbdbe2b` |
| Previous CLI, guarded at 9c83088 | `5a669f374e63a412fae3a1b0f349220d34ea6ad73bafb52695e32062c929c8df` |

Both current CLIs passed the six small fixture comparisons, the two-day sequence and the additional [adversarial checks](../../../tools/check-adversarial). The first eight comparisons cover 112 ordered suggestions. The warm replay has another 15. The [cross-build test](../../../docs/encoder.md#checking-an-upgrade) matched 1,920 components bitwise across the three fresh databases. Replacing the portable executable with the previous encoder failed the bitwise comparison as expected. The upgrade changed all five cache signatures and preserved the earlier day's combined vectors.

## Weekly observations

The production temporal probe ran independently of the two CLI histories. Each of the first three profiles uses two lexical and twelve temporal or similarity calls per week. Across these profiles all 924 calls matched, including 1,565 ordered rows. The separate lexical profile uses a different policy and recorded reference.

| Profile | Initial notes | Weeks | Matching calls | Matching ordered rows |
| --- | ---: | ---: | ---: | ---: |
| [Smoke](smoke.json) | 128 | 32 | 448/448 | 749/749 |
| [Standard](standard.json) | 1,000 | 32 | 448/448 | 780/780 |
| [Large semantic prefix](large-prefix.json) | 10,000 | 2 | 28/28 | 36/36 |
| [Large lexical](large.json) | 10,000 | 32 | 64/64 | 165/165 |

We verified each of the six replay summaries using [check-summary.cjs](../../corpora/check-summary.cjs). A successful empty call contributes one call and no rows. Only two large semantic weeks have independent expected output. No 32-week semantic or full-registry speed claim follows from these 10,000-note tests.

Use [the corpus procedure](../../corpora/README.md#regenerate-the-large-lexical-reference) with the live projection. The older archive still differs for the reasons [recorded separately](../README.md#when-reference-versions-disagree).
