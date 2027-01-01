# Full registry on the corrected implementations

**Every pair matched.** RoteFabrik used less elapsed time, CPU time and peak memory in all 90 paired phase comparisons. Its database was larger in all 15 pairs. At 10,000 notes, initialization plus the first result took 206.41 seconds for GeistFabrik and 118.73 seconds for RoteFabrik, a saving of 87.68 seconds. The closed database grew from 59.57 MiB to 64.07 MiB.

Summing the 90 timed processes per engine gives 2,677.755 seconds for GeistFabrik and 827.148 seconds for RoteFabrik. Total user plus system CPU time was 5,587.65 seconds and 2,560.66 seconds respectively. These totals reflect the chosen mix of tasks and sizes. The wrapper took 66 minutes and 28 seconds including setup, audits and comparisons.

The advantage varied with size. First-invocation speedup fell from 4.04× at 128 notes to 1.41× at 4,096 and reached 1.56× at 10,000. Repeat speedup fell from 148.89× to 8.83× at 4,096 and reached 12.16× at 10,000. The small vault emphasizes process and library startup. Treat those ratios as CLI results on these inputs.

[Detailed tables at every size](metrics.md) · [Elapsed, CPU, RSS and storage deltas](details.csv) · [All process measurements](samples.csv) · [Database bytes](databases.csv) · [Compatibility records](evidence.json) · [Preview state](preview.json) · [Source counts](footprint.json)

## What the numbers mean

The unit of comparison is a pair of fresh vaults. Each size has three pairs. GeistFabrik runs first in pairs 1 and 3 at 128, 4,096 and 10,000 notes. RoteFabrik runs first in those pairs at 1,024 and 5,001. The order reverses for pair 2. Each engine starts in a new process for each timed command. Both use the same path in a pair, with an independent copy of the same Markdown. Each run starts with an empty managed directory and an available local model. OS file caches may be warm.

| Phase | Work performed |
| --- | --- |
| Initialize | Create managed state and index the vault |
| First | Run the default registry for 2026-01-31 and populate caches |
| Repeat | Repeat that command against the same index |
| Unfiltered | Return all suggestions with `--no-filter` |
| Filtered | Return all filtered suggestions before sampling with `--full` |
| Graph | Run only `link_density_analyser` with `--no-filter`, after the full registry has populated caches |

The seventh row, init + first, sums process times within each pair before taking medians and uses the larger of the two peaks. The six measured phases include startup, checks and output. The driver uses a monotonic clock for elapsed time, GNU time for CPU and maximum RSS, and file lengths for the closed databases after the graph phase. RSS is the reported high-water mark. It does not add concurrent child-process memory. Each CPU sample adds user and system seconds before taking the median. CPU time can exceed elapsed time on multiple cores.

[details.csv](details.csv) includes the observed elapsed ranges, user and system CPU, CPU sums over the three runs, and wins for time, CPU and RSS. The database columns repeat the final database size for a given workload. The `compatible_pairs` field covers the whole pair, while `equalOutputs` covers a phase. Init is checked through its effects and has no suggestion rows. Every completed sample contributes, including any slower observation. Three pairs support a local comparison. They provide little information about rare slowdowns.

## Compatibility checks

All 15 pairs matched 1,353 of 1,353 ordered suggestion positions across 75 timed output comparisons. These comprise 75 first selections, 75 repeat selections, 702 unfiltered suggestions, 456 filtered suggestions and 45 graph results. The 15 registry audits account for 675 generator outcomes per engine. Of those, 336 produced suggestions and 339 were healthy abstentions. **25 of the 45 IDs produced at least once on these generated inputs.** All 45 ran in each audit.

With repeats included, the database checks matched 60,747 note records, calendar vectors and semantic vectors, with zero measured maximum absolute component error. The checks also matched 113,097 ordered links, 60,747 tags, 1,740,834 document-term counts, 47,388 assigned paths and 1,575 stored label groups. The inputs carry no lexical edit history. Each size was built from scratch three times.

RoteFabrik emits per-ID completion records during measurement. Each engine also runs an untimed `--full --explain` audit after saving its post-timing database. Counts include healthy empty outcomes, so a generator that never ran cannot hide behind an empty list. Each measured invocation contributes its own output check. Repeated selections appear twice in the row total. The retained records include raw, filtered and sampled counts, ordered row digests, database comparisons and the before/after audit state. A healthy abstention does not exercise a positive output path.

The verifier checks source manifests, ordered fields, links and tags, all stored calendar and semantic components, lexical terms and document frequencies, status, attempts, session state and grouping. It checks path membership and labels, plus a separate partition digest. Two different clusters in the 10,000-note vault share one label, so the 290 stored label groups there correspond to 291 clusters. Raw directory order is checked separately from the corrected order of same-day suggestions. [Boundary tests](../../../tests/fixtures/calendar/README.md) force the citation threshold and reversed file creation order.

## Separate narrative check

A [single fresh comparison](narrative.json) used GeistFabrik’s [166-note narrative vault](https://github.com/adewale/geist_fabrik/tree/5466be6e710a17036e8c592317b383c2b4fb9643/testdata/narrative_vault/notes). All 36 raw, 36 filtered, five selected and five repeated suggestions matched in order. Both graph previews were empty. The index, all vectors and six stored label groups covering 88 assigned paths matched. This check contributes no timings to the tables above.

## Implementation and tests

| Metric | GeistFabrik | RoteFabrik | Change |
| --- | ---: | ---: | ---: |
| Application source files | 105 | 97 | −7.6% |
| Application physical lines | 28,676 | 11,897 | −58.5% |
| Application source bytes | 1,093,435 | 565,967 | −48.2% |
| CLI physical lines | 2,633 | 490 | −81.4% |
| Test source files | 146 | 59 | −59.6% |
| Test physical lines | 43,033 | 4,036 | −90.6% |
| Test source bytes | 1,615,143 | 181,156 | −88.8% |
| Direct external runtime packages | 6 | 2 | −66.7% |
| Optional runtime packages | 3 | 0 | −3 |
| Bundled code generators + grammars | 42 + 3 | 42 + 3 | 0 |

[Counts and definitions](footprint.json) come from Git blobs. Physical lines include comments and blanks. The comparison counts Python and Blood sources, with probes, application and tests separated. It excludes the shell and JavaScript verification tools from the language totals. These counts cannot measure equivalent coverage or engineering effort. Both sides still use the MiniLM model. RoteFabrik uses bsqlite and yaml, a first-party storage package, compiled Blood peers and native system libraries. GeistFabrik declares markdown-it-py, PyYAML, scikit-learn, SciPy, sentence-transformers and threadpoolctl. See [the package inventory](reference-packages.json) for the installed environment.

On the reference, 2,185 unit tests passed with sqlite-vec installed. The missing-dependency test passed separately without it. All 93 selected integration tests passed. All 45 bundled generators produced a suggestion in the unit suite. The combined coverage.py report measured 92.41% of statements and 84.15% of branches (90.20% combined). These tests excluded the slow, benchmark, artifact and production-model markers. The timed comparison itself used real models.

RoteFabrik passed 177 VM tests, 232 native tests and 22 seeded properties. These sets overlap. Additional checks covered the compiled plugins, host deadlines, journal process exits, v15 import and retry, embeddings, search, clustering, metadata, filtering and selection. The three small vaults matched 66 raw rows and 30 selected rows including warm repeats. The two-day replay matched all 31 rows. No comparable Blood coverage percentage was measured.

## Revisions and conditions

- [GeistFabrik 5466be6](https://github.com/adewale/geist_fabrik/tree/5466be6e710a17036e8c592317b383c2b4fb9643), editable install, Python 3.12.14. The installed libraries differ from the lockfile. The test-only sqlite-vec package was outside the timed environment.
- [RoteFabrik 76edd58](https://github.com/adewale/RoteFabrik/tree/76edd5826ad23a41a7214e4caf9345474baaf76d) supplied the application sources. [883e9b9](https://github.com/adewale/RoteFabrik/tree/883e9b9e2a782f296d1c386d30bc85b8d954b33f) includes the runner and tests. Blood 0.0.29 and Clang 19.1.7, release build with [guarded AVX-512 projections](../../../docs/encoder.md#optional-avx-512-projections) enabled. [Build hashes](build.json) cover the executable, density peer, grammars, reference sources, launcher and shared model and tokenizer.
- Intel Xeon Platinum 8573C, Linux x86-64, CPU affinity 0–3, four-CPU quota, 16 GiB memory limit, vaults on tmpfs. UTC, hash seed zero, offline model loading and four threads for OpenMP, OpenBLAS and MKL. No GitHub Actions. [Direct process receipt](status.json).
- [Generated notes](../../../tools/scale-vault) share a deterministic prefix across sizes. Each size rebuilds its own index and embeddings. The study covers previews on this workload. It does not time journal writes, prove equivalence for every vault, test another architecture or qualify arbitrary plugins. Prior studies with other inputs and binaries are [archived separately](../README.md).

## Reproduce and verify

Use the versions above with the [scale prerequisites](../../scale/README.md). Point GF_CHECKOUT at a clean checkout, GF at its installed CLI, RF at the guarded release CLI with its adjacent peer and grammars, and RF_MODEL at GeistFabrik’s model directory. Set TIME_BIN to the absolute path to GNU time. Choose new output paths and keep the machine idle. Run the receipt wrapper in a subshell.

```sh
set -e
export GF_CHECKOUT RF_MODEL TIME_BIN RF_AVX512=1 RF_CPUS=0-3
export TZ=UTC LC_ALL=C.UTF-8 GEISTFABRIK_OFFLINE=1 HF_HUB_OFFLINE=1 PYTHONHASHSEED=0
unset RF_OBSERVED_DAY RF_AUDIT_GEISTS
root=$(mktemp -d)
(exec benchmarks/qualification/with-status "$root/status.json" \
    benchmarks/qualification/paired --matrix "$GF" "$RF" "$root/raw")
benchmarks/qualification/collect-large --matrix "$root/raw" "$root/status.json" "$root/report"
node benchmarks/qualification/check-large.cjs --matrix --self-test "$root/report"
node benchmarks/qualification/compare-details.cjs "$root/report" >"$root/report/details.csv"
node benchmarks/qualification/tables.cjs "$root/report" >"$root/report/metrics.md"
```

For the separate narrative check, keep the same environment. Run the two full previews after the ordinary scale comparison. Recheck the comparison after the full previews.

```bash
set -eo pipefail
export OUT="$root/narrative"
tools/scale-run "$GF" "$RF" "$GF_CHECKOUT/testdata/narrative_vault/notes" 1 gf all
node --no-warnings tools/scale-compare "$OUT" >"$root/before.json"
"$GF" invoke "$OUT/gf" --date 2026-01-31 --full >"$OUT/gf-full.txt" 2>"$OUT/gf-full.err"
"$RF" invoke "$OUT/rf" --date 2026-01-31 --full >"$OUT/rf-full.txt" 2>"$OUT/rf-full.err"
node --no-warnings tools/scale-compare "$OUT" >"$root/after.json"
cmp "$root/before.json" "$root/after.json"
node benchmarks/qualification/narrative.cjs "$OUT" <"$root/after.json" |
  cmp - benchmarks/qualification/matrix/narrative.json
```

Check the published data locally without running either application. The compact evidence omits raw vaults, closed databases and full transcripts. The collector requires those original files to publish a new run.

```sh
d=benchmarks/qualification/matrix
node benchmarks/qualification/check-large.cjs --matrix --self-test "$d"
node benchmarks/qualification/compare-details.cjs "$d" | cmp - "$d/details.csv"
node benchmarks/qualification/tables.cjs "$d" | cmp - "$d/metrics.md"
node benchmarks/qualification/footprint.cjs "$GF_CHECKOUT" . 5466be6 76edd58 | cmp - "$d/footprint.json"
```
