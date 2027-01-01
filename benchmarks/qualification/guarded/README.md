# Paired full-registry runs

[Revised encoder sources at 5344ba5](https://github.com/adewale/RoteFabrik/tree/5344ba5d010b5f61f0acc65faffaeeaeb9ac73ac) and [GeistFabrik ca5ffd26](https://github.com/adewale/geist_fabrik/tree/ca5ffd26b09b4ad006852ac87ab82192a3d041ae) ran on the same Linux x86-64 host. The compiler was Blood 0.0.29 with Clang 19. The [guarded executable](../minilm-v2/README.md#executables-and-migration) used the x86-64-v3 baseline with AVX-512 code generation limited to the dense projection. We enabled that path explicitly with `RF_AVX512=1`. These timings are specific to that build and CPU. Repeating this measurement on the ordinary build or another architecture requires a new timing run.

## Procedure

Use the [guarded build instructions](../../../docs/encoder.md#optional-avx-512-projections), the [reference installation conditions](../../../docs/comparison.md#measurement-conditions) and the [scale prerequisites](../../scale/README.md). The reference installation used the same model and tokenizer as RoteFabrik. Its installed packages included differences from its published lockfile. Keep both builds and the CLI's adjacent grammars and peer executables intact. The optional final argument to the cross-build test points at the old CLI for the migration check.

```sh
export RF_MODEL=/absolute/path/to/all-MiniLM-L6-v2
export GF=/absolute/path/to/geist_fabrik/.venv/bin/gf
benchmarks/qualification/check-encoder-builds build/rf build/rf-avx512 /path/to/previous/rf
export RF_CPUS=0-3 RF_AVX512=1
(exec benchmarks/qualification/with-status /tmp/paired-status.json \
    benchmarks/qualification/paired "$GF" "$PWD/build/rf-avx512" /tmp/paired-results)
jq -e '.command=="paired" and .state=="exited" and .exit_code==0 and .signal==null' /tmp/paired-status.json
node benchmarks/qualification/check-pairs.cjs /tmp/paired-results
```

The [runner](../paired) executes the [same work](../../../tools/scale-run) in three paired blocks per size. It alternates the engine that runs first. Each engine starts in the same vault path on a new copy with matching content hashes, timestamps and directory order. The harness checks for modified Markdown, unexpected RoteFabrik diagnostics, failed reference geists and incomplete outputs. Background builds and other tests completed before these timings.

- `init` creates the index. The first invocation, called `cold` in the CSV, includes model inference, filtering, selection and CLI startup. This describes a new application database. The operating system's page cache is uncontrolled.
- `repeat` starts another process against the populated database. The unfiltered and link-density runs then start separate processes against this same database. The graph run is a warm graph query.
- The wall clock is monotonic. GNU time reports CPU time and process peak resident memory. We calculate each median independently across three observations. The combined elapsed time adds initialization and first invocation within each block before taking the median. For combined RSS we use the higher of the two peaks. Closed main database lengths are measured after all five phases.
- [The comparator](../../../tools/scale-compare) checks ordered text and citations, repeatability, the index projection, semantic vectors within tolerance, calendar fields bitwise and labelled sets by membership. Equal labels can conceal separate underlying groups. A check of the final persisted state cannot prove identical intermediate writes.

[Samples](samples.csv) · [Medians and deltas](deltas.csv) · [Database sizes](databases.csv) · [Evidence](evidence.json)

To check the committed tables without the two installations, run the following from the repository root. This verifies arithmetic and recorded agreement. Use a new paired run to independently reproduce the outputs.

```sh
node benchmarks/qualification/check-pairs.cjs
node benchmarks/scale/summary.cjs benchmarks/qualification/guarded/evidence.json | cmp - benchmarks/qualification/guarded/deltas.csv
```

## Observations

Six blocks, three fresh pairs per size, produced 60 process records. All 30 matched phase pairs had lower elapsed time and peak RSS for RoteFabrik. At both sizes every block matched the five default suggestions, the five repeats, all 50 unfiltered suggestions and the three density prompts. Each 4,096-note block matched 99 stored label groups and each 5,001-note block matched 98. The largest absolute semantic component error across blocks was 2.898 × 10⁻⁷ rounded up. All three calendar coordinates matched exactly on every note.

| Notes | First GF range (s) | First RF range (s) | Median first RSS GF / RF (MiB) | Final database GF / RF (bytes) |
| ---: | ---: | ---: | ---: | ---: |
| 4,096 | 57.329–62.827 | 48.571–50.722 | 887.6 / 307.7 | 24,895,488 / 27,693,056 |
| 5,001 | 81.157–97.463 | 61.213–65.729 | 722.7 / 325.8 | 30,294,016 / 33,804,288 |

The host had an Intel Xeon Platinum 8573C, a four-CPU quota, affinity to CPUs 0–3 and a 16 GiB memory limit. Both CLIs ran offline, with time zone UTC, locale C.UTF-8 and a fixed session day of 2026-01-31. The common model and tokenizer digests appear in the [fresh replay](../scale-fresh.json). Input sizes were 845,516 and 1,032,840 bytes of Markdown. These are short synthetic notes. Three pairs are enough to state the observed ranges and medians, with no extrapolation to other computers or longer documents.

### Why the original shell returned 1

The original login shell returned 1 after writing the tables. A replay of the original wrapper on the retained blocks reproduced that result. The wrapper returned 0 and then Bash ran the host’s logout hook. Its `clear_console -q` failed on a non-console under `set -e`. A minimal reproduction changed both an explicit exit 0 and an explicit exit 7 to 1. The old run had no direct-child receipt, so we cannot recover its original wait status. The [regression test](../test-status) uses a disposable home directory and a failing logout hook. Use `exec` with [with-status](../with-status) and a fresh receipt path.

There was an independent bug inside the benchmark script. A comparison returning 1 with an empty report could be hidden by successful aggregation. The new [fault tests](../test-paired) exercise that failure, mismatches, subprocess errors and altered totals. The [report tests](../test-pairs.cjs) mutate the published data and retain slower observations.

All 60 recorded subprocesses and all six individual comparisons returned zero. Rerunning the aggregation from the six unchanged, closed blocks exited zero and reproduced the samples, evidence and deltas byte for byte. The [independent check](../check-pairs.cjs) also passed. A separate reviewer checked individual timings against the original timer files, confirmed that the transcript hashes agreed with the recorded results, verified binary and model identities and checked all six closed database sizes. We retained all observations. The original sessions contain raw and sampled output and aggregate generator totals. They cannot establish the identity of each healthy abstention or the content of every unselected filtered row. The [earlier global build](../global-v4/) failed compatibility and is excluded.
