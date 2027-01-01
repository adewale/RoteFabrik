# Full-registry comparison with Blood 0.0.30

[All five tables](metrics.md) · [Deltas and ranges](details.csv) · [180 timed processes](samples.csv) · [Database sizes](databases.csv) · [Run status](status.json)

RoteFabrik used less elapsed time, CPU time and peak memory in **90 of 90 measured comparisons**. The trade-off was a 5.4–8.6% larger database. At 10,000 notes, median time from indexing to the first five suggestions fell from 198.205 to 117.924 seconds. A repeat took 71.843 seconds in GeistFabrik and 5.663 seconds in RoteFabrik.

## What matched

**15 of 15 pairs passed.** All 1,353 ordered positions matched across the three repetitions at each size. These include 75 first selections, 75 repeated selections, 702 unfiltered, 456 filtered and 45 density-only suggestions. They are not unique prompts.

All 45 generators ran in each audit. Per engine, 336 of the 675 executions produced suggestions and 339 returned an empty result. Across these inputs, 25 different generators produced at least once.

Counting repeated inputs, the two indexes matched on 60,747 note records, 1,740,834 document-term counts and 47,388 assigned paths. All 60,747 stored semantic vectors matched exactly. The maximum absolute component error in the session comparison was zero.

The [pair records](evidence.json) cover raw, filtered, selected, repeated and graph output in order. They include per-ID counts from an untimed `--full --explain` audit after each engine’s six timed commands. Empty outcomes count as successful executions. They give no evidence about the positive output of that generator. [Database checks](preview.json) cover the state before and after the audit. At 10,000 notes, two distinct clusters share a label. Compare the partition separately from the 290 stored label groups.

[Live command comparison](commands.json) tested 29 pairs on a separate fixture. All 107 ordered positions matched, and [11 mutations](controls.json) were rejected. These checks used the same binaries and model. They contribute no timing samples.

## What was timed

Each pair starts with two fresh copies of the same generated Markdown, with matching timestamps and configuration. Each command starts a new process. At each size we alternated which engine went first. The measurement includes process startup and CLI output. The OS file cache can be warm.

| Phase | Work |
| --- | --- |
| Initialize | Index the notes with `init`. |
| First | Run the default preview after indexing, including any missing embeddings. |
| Init + first | Add the preceding elapsed times **within each pair** before taking the median. For memory use the larger peak of the two processes. |
| Repeat | Request another default preview for the same day using the existing index. |
| Unfiltered | Request all raw suggestions with `--no-filter`. |
| Filtered | Request the filtered set before sampling with `--full`. |
| Graph | Request only the link-density generator on the warm vault. |

First, Repeat, Unfiltered and Filtered use all 45 geists. The last phase isolates one generator. The combined row is derived, so the five sizes and three pairs give **90 measured comparisons**. Journal writes and model download time are outside the study.

Elapsed speedup divides the GeistFabrik median by the RoteFabrik median. Signed changes use GeistFabrik as the baseline. GNU time reports user plus system CPU across threads and peak RSS, which excludes any estimate of simultaneous process-tree allocations. Disk figures measure closed SQLite files after the graph phase and before the audit.

## Builds and limits

- [RoteFabrik 7e416fe](https://github.com/adewale/RoteFabrik/tree/7e416fea8e8090903ebe2b6dd180f2c55d0586b4) with Blood 0.0.30, Clang 19.1.7, x86-64-v3 and the [guarded AVX-512 projections](../../../docs/encoder.md#optional-avx-512-projections) enabled. [Executable and data hashes](build.json) · [All four RoteFabrik binaries](binaries.sha256)
- [GeistFabrik 5466be6](https://github.com/adewale/geist_fabrik/tree/5466be6e710a17036e8c592317b383c2b4fb9643) 0.11.0 in a fresh editable installation on Python 3.12.14. The [installed package versions](reference-packages.json) differ from its lockfile. Both programs used the [same MiniLM files](../../../docs/weights.md) offline.
- Intel Xeon Platinum 8573C, Linux x86-64, logical CPUs 0–3, quota of four CPUs, 16 GiB memory limit, vaults on tmpfs. UTC, 2026-01-31 session date, hash seed zero. OpenMP, OpenBLAS and MKL were limited to four threads. [GeistFabrik](https://github.com/adewale/geist_fabrik/blob/5466be6e710a17036e8c592317b383c2b4fb9643/src/geistfabrik/embeddings.py#L65-L72) limits model encoding to one thread. [RoteFabrik](../../../src/encoder/encoder.blood) can distribute projections across four workers. This compares CLI behavior under the same CPU allowance. The results cannot isolate a language or single-thread inference effect.
- The [generated vaults](../../../tools/scale-vault) share a prefix. Even the largest contains only 2,066,823 Markdown bytes. Three repetitions per size are enough to show a range. They do not establish a confidence interval. Long notes, edit histories, arbitrary plugins and native runs on other platforms need separate evidence. See the [upstream corpus profiles](../../corpora/README.md).
- The [source inventory](footprint.json) counts 12,663 application lines for RoteFabrik and 28,676 for GeistFabrik. It includes all nine Blood CLI modules. It counts 4,359 Blood and 43,033 Python test lines. Shell and JavaScript test drivers are excluded. File and line counts say little about coverage.

## Reproduce

Use the two clean commits above, the [scale requirements](../../scale/README.md) and the [guarded build](../../../docs/encoder.md#optional-avx-512-projections). Set `GF_CHECKOUT`, `GF`, `RF`, `RF_MODEL` and `TIME_BIN` to absolute paths for the reference checkout, two executables, reference MiniLM directory and GNU time. Use an idle host.

```sh
set -e
export GF_CHECKOUT RF_MODEL TIME_BIN RF_AVX512=1 RF_CPUS=0-3
export TZ=UTC LC_ALL=C.UTF-8 GEISTFABRIK_OFFLINE=1 HF_HUB_OFFLINE=1 PYTHONHASHSEED=0
unset RF_OBSERVED_DAY RF_AUDIT_GEISTS
root=$(mktemp -d)
q=benchmarks/qualification
("$q/with-status" "$root/status.json" "$q/paired" --matrix "$GF" "$RF" "$root/raw")
"$q/collect-large" --matrix "$root/raw" "$root/status.json" "$root/report"
node "$q/check-large.cjs" --matrix --self-test "$root/report"
node "$q/compare-details.cjs" "$root/report" >"$root/report/details.csv"
node "$q/tables.cjs" "$root/report" >"$root/report/metrics.md"
```

From a checkout containing this report, verify the committed measurements without rebuilding either program.

```sh
q=benchmarks/qualification
d="$q/matrix-7e416fe"
node "$q/check-large.cjs" --matrix --self-test "$d"
node "$q/compare-details.cjs" "$d" | cmp - "$d/details.csv"
node "$q/tables.cjs" "$d" | cmp - "$d/metrics.md"
tools/check-readme --docs-only
```

The [earlier five-size report](../matrix/README.md) and [128-note checkpoint](../features/README.md#fresh-timing-on-128-notes) use Blood 0.0.29. To reproduce those older commits, invoke that toolchain explicitly. The 0.0.30 launcher raises the default lower bound on checkout pins.
