# Qualification after the first scale study

This directory records separate experiments. Each result applies to the identified binary and procedure. The original [scale study](../../docs/scale.md) remains a record of the earlier version. Its timings do not belong to these results.

## Current comparison

[RoteFabrik 0bc1fe3 and GeistFabrik 5466be6](matrix-0bc1fe3/README.md) matched all 1,353 ordered output positions across 15 fresh pairs. The [phase tables](matrix-0bc1fe3/metrics.md) include all five sizes, CPU, memory and storage. See [the procedure](matrix-0bc1fe3/README.md#reproduce) for the Blood 0.0.30 build and [the separate command check](matrix-0bc1fe3/commands.json) for 29 live comparisons. The [six-profile report](matrix-0bc1fe3/README.md#six-corpus-profiles) separates the historical replays from live comparisons. The [previous Blood 0.0.30 study](matrix-7e416fe/README.md) predates the versioned candidate.

## Earlier results on Blood 0.0.29

[Feature and command checks](features/README.md) cover the CLI verifier’s negative controls, a large-vault replay and fresh timing on 128 notes.

[Five sizes on the corrected implementations](matrix/README.md) covers three fresh pairs at 128, 1,024, 4,096, 5,001 and 10,000 notes. All 15 pairs matched. The [phase tables](matrix/metrics.md) include elapsed time, CPU, peak RSS, storage and ranges for the same builds. Follow the [matrix procedure](matrix/README.md#reproduce-and-verify) to reproduce this comparison with GeistFabrik 5466be6.

## Results at dbde446

- [Full registry on 10,000 notes](large/README.md) records three fresh pairs. First invocation took 39.0% less time and repeat was 11.07× faster. Peak memory fell and disk usage rose. The [receipt](large/status.json), [phase inventory](large/evidence.json) and [closed state checks](large/preview.json) cover different failure modes.
- The [earlier failed run](large-v2/README.md) matched every suggestion but changed two assignments in each pair. The wrapper preserved the failure. Keep its timings separate.
- [Correctness and cache migration](minilm-v3/README.md) records the fresh replays, independent populations, upgrade and all six upstream histories. The [first timing study](guarded/README.md#why-the-original-shell-returned-1) explains the two distinct shell and aggregation failures.

## Auditing a 10,000-note run

Build the [guarded executable](../../docs/encoder.md#optional-avx-512-projections), prepare the pinned [reference installation](../../docs/comparison.md#measurement-conditions) and follow the [scale prerequisites](../scale/README.md). Use a clean editable checkout of GeistFabrik ca5ffd26. Compare the environment with the [installed package inventory](large/reference-packages.txt) before measuring. The original reference installation differs from its lockfile. Verify the launcher's installation points to that checkout and check its bundled model and tokenizer against the files in RF_MODEL. The runner checksums those local files, the reference sources, launcher, compiled CLI, density peer and grammars. A launcher's digest alone cannot identify the code it imports.

Before measuring, run the local negative controls. The first two commands simulate process failures without invoking either engine. The remaining commands exercise altered reports and transcripts.

```sh
benchmarks/qualification/test-status
benchmarks/qualification/test-paired
node benchmarks/qualification/test-pairs.cjs
node benchmarks/qualification/test-footprint.cjs
node benchmarks/scale/rows.cjs --self-test
node benchmarks/scale/registry.cjs --self-test
node --no-warnings benchmarks/scale/compare-index.cjs --self-test
```

The following Linux commands use Bash, Node with built-in SQLite, Perl, jq, Git, GNU time and taskset. Supply a new path on a filesystem with space for all copies. Run on an otherwise idle host. The AVX-512 setting assumes the documented build and a compatible CPU.

```bash
set -euo pipefail
export GF_CHECKOUT=/absolute/path/to/geist_fabrik
export GF="$GF_CHECKOUT/.venv/bin/gf"
export RF_MODEL="$GF_CHECKOUT/models/all-MiniLM-L6-v2"
export RF_CPUS=0-3 RF_AVX512=1
bin="$PWD/build/rf-avx512"
root=$(mktemp -d)
# Run the inexpensive end-to-end control before timing the large pairs.
OUT="$root/small" tools/scale-run "$GF" "$bin" 128 1 rf audited
node --no-warnings tools/scale-compare "$root/small" >"$root/small.json"
node --no-warnings benchmarks/scale/check-preview.cjs --self-test "$root/small"
# Keep the receipt outside the results tree. The child creates that tree.
(exec benchmarks/qualification/with-status "$root/status.json" \
    benchmarks/qualification/paired --large "$GF" "$bin" "$root/raw")
benchmarks/qualification/collect-large "$root/raw" "$root/status.json" "$root/public"
node benchmarks/qualification/check-large.cjs --self-test "$root/public"
node benchmarks/qualification/check-pairs.cjs --large "$root/public"
```

Keep failed runs in place. Inspect the direct-child receipt, each comparison's exit code and the raw diagnostics. A valid comparator report with exit 1 describes a mismatch. An absent report, shell failure or malformed result establishes no compatibility verdict. The collector requires an exited child with status zero. It independently reopens the closed blocks, compares the timer sidecars, source bytes, samples, database lengths and reports, runs the extra [preview checks](../scale/check-preview.cjs) and publishes only after verification. Collect on the original host with timestamps intact. The receipt's time window guards against accidentally mixing runs. It does not authenticate who ran them. The published checks validate consistency without access to the raw vaults. Slower samples are valid evidence and remain visible.

## Results at 5344ba5

- [Paired timing and state checks](guarded/README.md) cover three fresh pairs each at 4,096 and 5,001 notes. Every block matched the full projected state and ordered output. The database size increased while the elapsed time and peak RSS fell. The report explains the [reproduced login-shell failure](guarded/README.md#why-the-original-shell-returned-1) and the successful independent recomputation.
- [All six upstream histories](minilm-v2/README.md) passed on the integrated revision. These receipts distinguish the CLI from the weekly probe and separate the two large profiles.
- [The failed global optimization](global-v4/README.md) explains why we tested multiple independently compiled executables.
- [Linux ABI checks](../../docs/portability.md) cover two additional CPU and library configurations on the same host.

## Fresh replay at 5344ba5

The [fresh receipt](scale-fresh.json) uses the [integrated candidate](https://github.com/adewale/RoteFabrik/tree/5344ba5) with the guarded projection enabled. All five copies started with **no RoteFabrik managed state**. We compared them to the original closed GeistFabrik captures. The raw and selected rows, assignments by label, metadata, ordered links and tags all matched. All 5,926 semantic vectors met tolerance. All 5,926 calendar triples matched bitwise. The receipt uses the same input database digest as the original cached experiment. This is a compatibility replay only. The scratch output includes both archived copies for provenance.

## Replaying completed comparisons

The [scale receipt](scale-rc1.json) is a check against the **retained** GeistFabrik CLI results and databases for the five inputs in [the scale archive](../scale/evidence.json). We used a combined candidate built from [748454b](https://github.com/adewale/RoteFabrik/tree/748454b). RoteFabrik reindexed the copied notes and reused prior **RoteFabrik** semantic vectors after signature verification. No reference vectors were injected. A separate fresh 128-note run agreed with the cached result. Running the comparator on the old captures reproduced the original failures.

| Check | Original | Candidate |
| --- | ---: | ---: |
| Unfiltered output, exact and ordered | 201/214 | 214/214 |
| Default selection, exact and ordered | 24/25 | 25/25 |
| Distinct stored groups by members and label | 114/162 | 162/162 |
| Semantic vectors within tolerance | 5,926/5,926 | 5,926/5,926 |
| Calendar components, bitwise per vector | 5,926/5,926 | 5,926/5,926 |

Groups here mean equivalence classes by stored label. Separately formed clusters with the same label cannot be distinguished from those records. This test covers reindexing, selection, filtering and cluster decisions with an existing vector cache. Measure cold computation separately.

Use [the scale procedure](../scale/README.md) to retain complete paired blocks, including source notes, the transcripts and both closed databases. The Git repository contains checksums and summaries, not gigabytes of database copies. Use the same directory enumeration and a fresh output directory on the same type of filesystem. The verifier checks transcript hashes, path order, source bytes and logical database contents. It records database file hashes separately because a fresh capture can have different SQLite bytes. For an exact replay of the retained inputs, compare `inputDatabasesSha256` with the [original receipt](scale-rc1.json).

```sh
export RF_MODEL=/absolute/path/to/all-MiniLM-L6-v2
# Default to fresh inference. This moves the old managed state outside each scratch vault.
benchmarks/qualification/replay-scale /path/to/retained/blocks "$PWD/build/rf" /path/to/new/results
# Only for reproducing the previous minilm-v1 experiment
benchmarks/qualification/replay-scale --legacy-cache /path/to/retained/blocks /path/to/old/rf /path/to/other/results
```

## Independent checks

- The [term receipt](terms-stored.json) comes from an actual fresh CLI index and query at [4cea6f8](https://github.com/adewale/RoteFabrik/tree/4cea6f8) compared to a detached source database. The [extractor-only check](../corpora/terms) reached the same counts. The 10,000 files and 10,141,507 path-term frequencies matched exactly. This work tests lexical indexing without model inference in RoteFabrik.
- The [reopen check](../corpora/terms/README.md#opening-the-populated-store-twice) at [61f1c4f](https://github.com/adewale/RoteFabrik/tree/61f1c4f) reproduced the same digest after initialization and two subsequent processes. Each RoteFabrik invocation exited successfully with the expected empty preview and no diagnostics. A separate live `gf invoke` reported one healthy abstention and no failures. Its closed post-invocation index agreed on every frequency. The RoteFabrik executable SHA-256 was `f1ead1550d5dbd1ef296a345f240847d71f1175cc509d35af19fc2ad8c2057aa`. The model settings differed. These runs establish no timing delta.
- The [graph check](graph-state.json) compares fresh live previews of the 128-note input at 748454b with GeistFabrik ca5ffd26. On January 31 the model-backed density preview returned three matching rows. On February 1, after appending one line to Field 00001, both engines abstained on cyclical thinking. Both days retained 128 matching vectors. This is a check on two specific calls, not proof of every historical sequence.
- The [Mara runs](../corpora) at 748454b use the two historical modes [dated cohorts](dated_cohorts.json) and [observed additions](observed_additions.json). Both ran all 24 months. Together they matched 1,737 raw rows, 1,648 filtered rows and 240 selections across **144 independently recorded stages**. All 48 saved counts agreed. Reloading RoteFabrik's own saved selections added 48 round-trip checks. The report's `saved` field compares the same selected rows again. The archive did not record independently read-back journal bodies.
- The [smoke run](smoke.json) at [481d359](https://github.com/adewale/RoteFabrik/tree/481d359) matched 448/448 calls over 32 weeks and 749 projected rows. The earlier run matched 444/448. A noon file created a seasonal thread after the session's midnight cutoff and moved the random stream for three subsequent calls. See [the reproducer](../../src/geists/temporal/season_tests.blood).
- The same probe matched [448/448 standard calls](standard.json) with 780 rows across all 32 weeks and [28/28 large-prefix calls](large-prefix.json) with 36 rows across the two large weeks that the upstream semantic archive covers. Across the three profiles, 924 calls matched, including empty results and 1,565 ordered suggestions. These workloads start with 128, 1,000 and 10,000 notes respectively. The 32-week lexical test below has a different policy and reference.

The historical comparisons cover visible wording, order and note references. An aggregate match is not a count of successful internal plugin statuses. The earliest receipts predate the explicit `complete` flag. For these we checked the final day count, stage counts, saved counts, executable hashes and exit statuses separately.

## When reference versions disagree

**All 64 calls and 165 ordered suggestions matched [the live reference](large-current.json)** at GeistFabrik ca5ffd26. Nine calls were empty on both sides. The upstream command used the real production executor with semantic work disabled as specified by this lexical benchmark. The complete reference report had SHA-256 `73be26ccb25694b90b4cbe0f84d630f792bbf6115429ea928025bba15b49508a`. The receipt hashes its compact projection including every executor result. The runner retains the 883 MiB diagnostic report separately.

We also reran all 32 weeks from the initial files with the new storage reader. That [full replay](large-reopened.json) passed 32 dated-cohort calls with 93 rows and 32 observed-addition calls with 72 rows. The probe build started on 86a6169. Its digest and the independent projection digest are in the receipt.

The historical [32-week large lexical replay](large-legacy.json) agreed on only 9/64 calls. All nine were empty. None of the 165 ordered rows agreed at the same position. The older capture predates the changes to the sampling pool, newly observed files and the comparison window. For example, the January 12 output used the entire earlier window in the archive, whereas the later rule measures the 76 weeks with observations.

To compare those **same** RoteFabrik results to a second reference, we sealed a [row digest inventory](large-capture.json) before the pinned reference run completed. The mismatches supplied all 165 actual rows. The other nine calls had no rows on either side. Each digest covers the UTF-8 JSON array `[geist_id,text,notes]` including the order of citations. To repeat the comparison with a fresh report, follow [the independent reference instructions](../corpora/README.md#regenerate-the-large-lexical-reference), then run the following.

```sh
node benchmarks/corpora/check-live.cjs /tmp/gf-live/current-large.json "$GF_CHECKOUT/scripts/benchmark_temporal_geists.py"
```

This checks the sealed candidate against newly captured GeistFabrik output. Run the full replay instead when testing a different RoteFabrik binary.
