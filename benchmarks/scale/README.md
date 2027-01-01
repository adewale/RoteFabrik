# Large-vault benchmark protocol

Run the two installed CLIs as separate processes. Use only the synthetic
generator and the [pinned narrative notes](https://github.com/adewale/geist_fabrik/tree/ca5ffd26b09b4ad006852ac87ab82192a3d041ae/testdata/narrative_vault/notes).
The narrative input is the original static directory. It includes templates
and skips the upstream monthly edit and deletion schedule. Keep the reference
installation and all output outside the RoteFabrik repository. Do not point
this benchmark at a personal vault.

## Tools and environment

Use the offline installations and model in the [benchmark guide](../README.md).
The analysis tools require Node.js 22.13+ with `node:sqlite`. The paired
runner requires Bash, awk, GNU coreutils, findutils, diff, GNU time and Perl
with Time::HiRes. The scripts do not invoke the reference interpreter
directly. Only the original `gf` executable requires its own environment.
Build the release binary before timing. Run on a quiet host with enough
scratch space for the independent vault copies, databases and logs.

The study used Blood 0.0.29 with Clang 19 and the pinned reference
dependencies described in the [small-vault comparison](../../docs/comparison.md#measurement-conditions).
Both CLIs ran offline on Linux x86-64, Intel Xeon Platinum 8573C, with
16 GiB of memory and a four-CPU quota. Pin both to CPUs 0–3. Use a suitable
equivalent set on a different machine. The runner exports four-thread
limits for OpenMP, OpenBLAS and MKL, UTC, C.UTF-8 and reference hash seed 0.
Use the same pinned MiniLM model for both.

## Workloads

[scale-vault](../../tools/scale-vault) deterministically adds short field notes
to a growing prefix. Each file has a unique name, a date, one of 16 topics,
one of 12 place tags, a generated observation and optional questions and links. Every tenth
note has longer text and six extra links to give the density analyser evidence.
There is deliberate repetition and ties. These are tiny files. Report both
Markdown bytes and note counts. The denser, human-authored narrative workload
checks that any findings are not confined to one generator.

Each block starts with pristine files at the same path for each engine. A
process invokes `init`, then a fresh process for each requested phase. `cold`
is the first default invocation after init. `repeat` is a fresh process using
the same database on the same day. `raw` requests all 45 geists without
filtering. `graph` runs only `link_density_analyser` without filtering. The
`all` block requests these four phases in order. `selected` stops after
repeat. A `graph` block runs init and density only, with no prior semantic
session. Source mtimes are noon UTC and the session date is 2026-01-31.
Vault copies, control checks and comparisons are outside the timer.

## Reproduce

Set `GF` to the installed reference CLI and `GF_ROOT` to its clean checkout
at `ca5ffd26b09b4ad006852ac87ab82192a3d041ae`. Set `RF_MODEL` to the absolute
model directory. Substitute the path to GNU time for `TIME_BIN` when needed.

```bash
set -euo pipefail
export TIME_BIN=/usr/bin/time
rf="$PWD/build/rf"
results=$(mktemp -d)
blocks=()
run_block() {
    local sample=$1 n=$1 rep=$2 order=$3 mode=$4
    if [[ $sample == narrative ]]; then n="$GF_ROOT/testdata/narrative_vault/notes"; fi
    export OUT="$results/$sample-$rep-$order-$mode"
    taskset -c 0-3 tools/scale-run "$GF" "$rf" "$n" "$rep" "$order" "$mode"
    blocks+=("$OUT")
}
run_block 128 1 gf all
run_block 512 1 rf all
run_block 1024 1 gf all
run_block 10000 1 gf graph
run_block narrative 1 rf all
run_block 1024 2 rf selected
run_block 512 2 gf selected
run_block 128 2 rf selected
run_block 128 3 gf selected
run_block 512 3 rf selected
run_block 1024 3 gf selected
run_block 4096 2 rf graph
run_block 4096 3 gf all
node benchmarks/scale/rows.cjs --self-test
node --no-warnings benchmarks/scale/compare-index.cjs --self-test
status=0
node --no-warnings tools/scale-compare "${blocks[@]}" >"$results/evidence.json" || status=$?
if [[ $status -gt 1 ]]; then exit "$status"; fi
node benchmarks/scale/summary.cjs "$results/evidence.json" >"$results/deltas.csv"
echo "$results"
exit "$status"
```

The comparator returns **0** on agreement, **1** on a genuine difference
and **2** for unusable results. A mismatch is expected on the measured
revision. A partial session, failed or skipped reference geist, invalid
summary, missing database, different initial enumeration or altered source must not
be counted as a pass. The optional [modification-time probe](mtime-probe)
is a separate diagnostic outside the timing matrix.

## Reading the evidence

- Wall time uses a monotonic clock around GNU time and includes process
  startup, all CLI work, output and exit. Peak RSS is the maximum reported by
  GNU time for a command, not the sum of simultaneously resident processes.
  OS caches are left intact. A fresh application database does not imply a
  cold filesystem. The synthetic repeat blocks change which engine starts.
- Compute per-engine medians independently. For `init+cold` first sum the
  two elapsed times within each block and take the larger of their two RSS
  values. Deltas are RoteFabrik minus GeistFabrik. Speedup divides reference
  time by port time. A single pair is a diagnostic observation.
- The transcript reader preserves order, headings, multiline wording, blanks
  inside bodies and references. It supplies an explicit empty citation field
  where the reference omitted it. Digests cover JSON arrays of these rows.
  `matched` counts equal positions. `differingGeists` compares each geist
  separately so a shifted row does not implicate every later generator.
- The index check compares path, title, source, virtual date and flag, ordered
  links with display text, embed flag and block reference, and ordered tags.
  It checks the final stored projections. It does not check every internal field.
- For full runs compare the 384 semantic values after removing their 0.9
  weight. Require finite unit vectors within 0.00001 squared norm error,
  cosine at least 0.99999 and maximum component error at most 0.0001.
  The three calendar values must match byte for byte. Compare persisted
  label groups by sorted member paths and separately by label. Different
  clusters with identical labels cannot be distinguished in these tables.
- Initialisation creates different managed files. The reference builds a
  session and requests embeddings even for density only. The port can skip
  that step. These are user-visible CLI costs, not measurements of an
  isolated graph algorithm or inference kernel. A speedup on unequal outputs
  cannot qualify a compatible release.
- The graph-only comparison also counts that date's persisted session
  vectors. On a new RoteFabrik database an absent vector table represents
  zero rows. A difference here fails compatibility even with identical
  suggestions. The earlier `--index-only` probe remains available for
  explicitly checking just the index.
- Large directories can rebalance after the CLI creates its managed
  directory. Record the enumeration before and after in each block. Both
  engines must start in exactly the same order with identical mtimes.
  Full sessions must preserve it. For density alone, recheck sorted path and
  timestamp pairs as well as source bytes. Only the full roster executes
  `creation_burst`, which reads the unsorted directory listing. The report
  retains both final order digests so a change is visible.

For a separate check of within-day timestamps, run the following outside
the benchmark. It uses raw `bridge_hunter`, 200 and 201 repeated documents
and a controlled timestamp change. Read the two controls before interpreting
the final diff. Exit 2 means that the controls could not establish the test.
The diagnostic uses its own vaults and does not affect timings.

```sh
benchmarks/scale/mtime-probe "$GF" "$PWD/build/rf" "$results/mtime"
```
