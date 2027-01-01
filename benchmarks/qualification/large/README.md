# Full registry on 10,000 notes

All three fresh pairs passed. **RoteFabrik took 39.0% less time on the first invocation and ran 11.07× faster on repeat.** Both CLIs produced the same ordered suggestions and agreed on all 10,000 saved assignments, including unassigned notes. RoteFabrik's database grew by 10.7%.

The [first completed attempt](../large-v2/README.md) returned every expected suggestion but assigned two notes incorrectly. Its direct exit was 1. After the [numerical and traversal fixes](../minilm-v3/README.md) we re-encoded from scratch in every pair. The corrected [paired process](status.json) exited 0, as did all 36 timed children and all three individual comparisons. We kept the failed run separate.

## Time, memory and storage

Medians of three processes per engine and phase, in execution order apart from the combined row. Times include process startup and exit. Speedup is the GeistFabrik median divided by the RoteFabrik median. RSS is peak resident memory.

| Phase | GeistFabrik (s) | RoteFabrik (s) | Time change | Speedup | Peak RSS change |
| --- | ---: | ---: | ---: | ---: | ---: |
| Initialize | 28.25 | 2.05 | −92.8% | 13.79× | −86.3% |
| First default invocation | 201.34 | 122.91 | −39.0% | 1.64× | −45.0% |
| Initialize + first invocation | 229.59 | 124.60 | −45.7% | 1.84× | −45.0% |
| Repeat default invocation | 73.61 | 6.65 | −91.0% | 11.07× | −66.0% |
| All unfiltered rows, `--no-filter` | 71.45 | 6.92 | −90.3% | 10.33× | −61.7% |
| All filtered rows, `--full` | 73.10 | 6.69 | −90.9% | 10.93× | −66.0% |
| Isolated link density after full run | 13.75 | 2.49 | −81.9% | 5.51× | −69.6% |

For the combined row we added both elapsed times within each pair before taking medians. Peak RSS uses the larger of the two process peaks. The first invocation ranged from 189.301 to 212.780 seconds for GeistFabrik and 122.445 to 132.830 seconds for RoteFabrik. Median first peak RSS fell from 801,760 to 440,944 KiB. All 18 individual phase comparisons had lower elapsed time and peak RSS. Closed main database files were 60,682,240 and 67,186,688 bytes respectively in every pair.

[Individual samples including CPU time](samples.csv) · [Computed deltas](deltas.csv) · [Database sizes](databases.csv)

## What matched

- **Every generator completed.** Each full-registry invocation included 42 code geists and three grammars. Of the 45, 24 produced rows and 21 reported healthy empty results. There were no failures, skips or unknown outcomes. The [registry records](evidence.json) include all IDs, per-ID counts, stage counts and ordered row digests. A healthy empty result establishes execution. It leaves that generator's positive output path untested on this input.
- **285/285 ordered rows.** Each pair matched five default selections, five repeat selections, 50 unfiltered rows, all 32 filtered rows before sampling and three isolated density rows. The boundary, quality and novelty filters kept all 50. Diversity removed 18. The total counts repeated observations of the same input.
- **10,000 paths per pair.** Stored fields, 18,654 ordered links, 10,000 tags, all 10,000 calendar triples and every semantic vector agreed. The additional byte comparison of cached semantic vectors matched all 10,000 in each snapshot. The numerical acceptance tolerance remains unchanged. The [preview checks](preview.json) covered bodies, dates, origins, 286,646 document-term counts and the ten ordered creation-burst citations. Both engines kept one session, with no failed or disabled generators, saved suggestions or journal writes. Their successful plugin bookkeeping differs.
- **290/290 distinct stored label groups.** Both engines assigned the same 7,599 paths and left the same 2,401 unassigned. One label covers two clusters. An independent [tree reconstruction](../../../docs/clusters.md#checking-a-reused-label) from GeistFabrik vectors corroborated RoteFabrik's split into 72 and six paths. GeistFabrik does not persist those numeric cluster IDs.

## Measurement conditions

We used [GeistFabrik ca5ffd26](https://github.com/adewale/geist_fabrik/tree/ca5ffd26b09b4ad006852ac87ab82192a3d041ae), [RoteFabrik dbde446](https://github.com/adewale/RoteFabrik/tree/dbde446792b0c294a478ac2f09ff412696c099c7) and the [runner at 6dabc0e](https://github.com/adewale/RoteFabrik/tree/6dabc0e274a26c6d969d48135c25a5d3ac1114ef). The [build record](build.json) identifies the editable reference sources and launcher, CLI, compiled peer, grammars, model weights and tokenizer. We used Blood 0.0.29, Clang 19 and [opt-in AVX-512 projections](../../../docs/encoder.md#optional-avx-512-projections) with `RF_AVX512=1`.

The reference was the same CPython 3.12.14 installation used for the earlier baseline. The [installed package inventory](reference-packages.txt) was read from the separate reference environment's distribution metadata after the run. Some packages differed from [GeistFabrik's lockfile](https://github.com/adewale/geist_fabrik/blob/ca5ffd26b09b4ad006852ac87ab82192a3d041ae/uv.lock). For example, the installation used CPU PyTorch 2.16.0, scikit-learn 1.10.0 and NumPy 2.6.0. The lockfile specifies 2.9.0, 1.7.2 and 2.3.4 respectively. These results describe the installed reference. A lockfile-exact comparison would require another run.

The Linux x86-64 host had an Intel Xeon Platinum 8573C, a four-CPU quota, affinity to CPUs 0–3 and a 16 GiB memory limit. Both engines ran offline with identical weights and tokenizer, UTC, C.UTF-8 and four threads configured for OpenMP, MKL and OpenBLAS. Both used the same session day, 2026-01-31.

Each pair started with two independently generated copies of [10,000 short notes](../../../tools/scale-vault), 2,066,823 bytes of Markdown and an empty `.obsidian` directory. We checked hashes, timestamps and discovery order and used the same working path for both engines. The first engine was GeistFabrik, RoteFabrik, then GeistFabrik. Each engine started with an empty application database. The OS page cache was uncontrolled. Later phases reused the database in a new process. These three pairs describe this host and workload. The [upstream histories](../minilm-v3/README.md#replayed-upstream-histories) and [46.6 MB lexical corpus](../../corpora/terms/README.md) are separate experiments.

A monotonic clock measured elapsed time. GNU time recorded CPU and peak RSS. RoteFabrik's per-generator trace was enabled during timing. After copying each closed database we ran an additional untimed `--full --explain` on both sides to check each outcome against the measured transcripts. The collector reopened the snapshots, compared the preview state before and after that diagnostic, and checked the raw timer files, exit codes and source identities.

## Verify

From the repository root with Node 24, run

```sh
node benchmarks/qualification/check-pairs.cjs --large
node benchmarks/qualification/check-large.cjs
node benchmarks/qualification/check-large.cjs --self-test
node benchmarks/qualification/test-pairs.cjs
```

These commands check the published records and exercise corrupted copies in memory. To reproduce the observations from the CLIs and closed databases, follow the [audited procedure](../README.md#auditing-a-10000-note-run). For the earlier shell failure, see the [logout reproducer and separate aggregation bug](../guarded/README.md#why-the-original-shell-returned-1).
