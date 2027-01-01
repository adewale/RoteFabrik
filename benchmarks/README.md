# Measuring the local CLIs

Start with the [five-size comparison](qualification/matrix-7e416fe/metrics.md) on Blood 0.0.30. The [full-registry procedure](qualification/matrix-7e416fe/README.md#reproduce) covers both CLIs, all 45 geists and the checks behind each row. The instructions below cover the original small vaults.

Use the absolute paths of an installed GeistFabrik checkout at ca5ffd26 and a
release build of RoteFabrik. Neither repository calls the other at runtime.
The benchmark script is separate from the offline compatibility suite. It
does not install a model, fetch software or regenerate reference answers.

Requirements include Node.js 22.13+ for transcript checking, GNU time, GNU date, bash, jq, diff and a filesystem with
the [captured input ordering](../tests/fixtures/invocations/README.md). Linux tmpfs
works. Supply RF_MODEL for RoteFabrik and materialize the same model in the
reference installation. Use a quiet host and keep CPU affinity, thread
budgets, timezone and input metadata the same.

```sh
export TZ=UTC LC_ALL=C.UTF-8
export OMP_NUM_THREADS=4 OPENBLAS_NUM_THREADS=4 MKL_NUM_THREADS=4
export GEISTFABRIK_OFFLINE=1 HF_HUB_OFFLINE=1 PYTHONHASHSEED=0
export RF_MODEL=/absolute/path/to/all-MiniLM-L6-v2
out=$(mktemp -d)
tools/measure /absolute/path/to/gf "$out/gf"
tools/measure "$PWD/build/rf" "$out/rf"
tools/compare-metrics "$out/gf" "$out/rf"
```

Each of three repetitions starts with a fresh vault for each sample. A run
has four phases in the order below. Every command starts a fresh process.
File staging, copying, validation and result comparison are outside the timer.

| Phase | Command and cache state |
| --- | --- |
| init | Initialize a scratch copy without a prior database |
| cold | Invoke all enabled geists after init for 2024-01-31 |
| repeat | Invoke again on the same day without a write |
| graph | Request just link_density_analyser with --no-filter on the same copy |

Cold refers to the application's first invocation. OS file caches are not
flushed. Wall time uses millisecond-resolution elapsed process time measured
around GNU time, including command startup and exit. RSS is GNU time's
per-command maximum resident set size in KiB. It is not a sum across
processes. Each table reports the median of the three per-command samples
separately for time and RSS.

The full and repeated sessions must match the committed default rows. The
comparator checks all 27 pairs of rendered row streams, including empty
output, and checks the repetition count. It compares headings, bodies,
references and order without banners and totals. Every run also compares the
input tree after invocation. Results in this directory omit the temporary
vaults and console transcripts.

For the larger paired study, see [scale testing](scale/README.md). The original
runner now uses the same [strict transcript reader](scale/rows.cjs). It checks
the reference execution summary, number of attempts, row count and footer.
GeistFabrik omits a citation line on rows without references. The reader makes
this explicit while preserving the order of all other lines and references.
Use `node benchmarks/scale/rows.cjs --self-test` for the negative controls.
