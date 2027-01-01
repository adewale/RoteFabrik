# Replaying the upstream corpora

See the [0.0.1 candidate results](../qualification/matrix-0bc1fe3/README.md#six-corpus-profiles) and [archive verification instructions](../../docs/release-0.0.1.md#recheck-a-final-archive).

Use a clean [GeistFabrik checkout at ca5ffd26](https://github.com/adewale/geist_fabrik/tree/ca5ffd26b09b4ad006852ac87ab82192a3d041ae), materialized [model files](../../docs/weights.md), the [Blood toolchain](../../README.md#build), Node 24, Bash, Git, jq and xz. Give the runner a new path with several GiB free. The Linux runner writes disposable vaults and diagnostics there. It never executes the reference program or modifies its checkout.

```sh
export RF_MODEL=/absolute/path/to/all-MiniLM-L6-v2
export BLOOD_OFFLINE=1 TZ=UTC
tools/build
benchmarks/corpora/replay /absolute/path/to/geist_fabrik "$PWD/build" /tmp/rf-upstream-run
```

[Blood](main.blood) generates the changes. The [manifest check](manifest.cjs) reconstructs the file hashes, order, dates, stable controls, deletions and revisions for each upstream inventory. It verifies the **whole** manifest even when only a prefix has recorded answers. The [runner](replay.cjs) applies changes to one vault per profile, stamps changed files at noon UTC, invokes the real compiled program and compares every ordered `(geist_id, text, notes)` tuple. Inspect each profile's `summary.json`, its day count and any per-day failure files. A mismatch or aborted run fails the command. A partial summary alone cannot certify a profile.

| Profile | Source | Procedure | Expected comparisons |
| --- | --- | --- | ---: |
| smoke | 128 initial notes, 32 weeks | Two word histories plus 12 temporal and similarity geists | 448 |
| standard | 1,000 initial notes, 32 weeks | Same, with live MiniLM inference | 448 |
| large-prefix | 10,000 initial notes, first two weeks | Same, up to bigrams | 28 |
| large | 10,000 initial notes, 32 weeks | Two word histories up to trigrams, lexical only | 64 |
| dated_cohorts | 24 Mara months | CLI raw, full, selected with write, saved replay | 96 |
| observed_additions | Same months, independent vault | Same sequence in the second history mode | 96 |

All six profiles run the same `rf` from the supplied binary directory. For a release check, pass the extracted candidate directory in place of `$PWD/build`. The weekly histories call [`rf temporal-snapshot`](../../src/cli/cli_temporal.blood) to evaluate both lexical histories and, in semantic mode, twelve additional generators against one observation and one random stream per date. **Use only disposable benchmark vaults.** The runner opts in by setting `RF_BENCHMARK_VAULT` to its newly created vault. This diagnostic uses benchmark settings in place of vault configuration, updates the lexical history and can populate model caches. It does not run an ordinary preview. Mara replays the configuration order from the archive across all 45 geists. The upstream CLI captured the stages together. RoteFabrik exposes them through separate deterministic calls and checks the saved rows against the write response. These tests compare user-visible rows, journal presence and continuity. They do not establish equality of private evidence keys, ranking scores, execution time or individual journal bytes. A row count includes repeated projections of the same suggestion. Keep it separate from a count of independent generator calls.

The archive lives in the pinned checkout. The [lifecycle reports](https://github.com/adewale/geist_fabrik/tree/ca5ffd26/benchmarks/results/word_burst_lifecycle_repairs) identify measured production files at `c624c2e` by hash even though their Git HEAD says `b8e0ddb`. For the 32-week large lexical case, [the compressed reference](large-triples.json.xz) retains the executor responses from the pinned GeistFabrik run at `ca5ffd26`. The runner verifies its uncompressed [SHA-256](../qualification/large-current.json), benchmark script hash and inventory digest. The obsolete upstream `word_burst_bidirectional_large.json.xz` predates the lifecycle repair and has no manifest digest of its own. See [the original disagreement](../qualification/README.md#when-reference-versions-disagree). Keep these historical comparisons separate from live measurements of the pinned CLI.

## Independent 10,000-file stress input

The real corpus is a separate workload. Extract only the Markdown note directory from [40c11a4](https://github.com/Zettelkasten-Method/10000-markdown-files/tree/40c11a4bb9b96dbcf1cd3c109d32f50dbc8b61a2). See the [term comparison](terms/README.md) for direct extraction and closed-database checks. Keep the repository README outside the vault. For a locally downloaded tarball, use GNU tar and a new directory.

```sh
mkdir stress
tar xzf "$ARCHIVE" --strip-components=2 -C stress --wildcards '*/10000 markdown files/*.md'
node benchmarks/corpora/verify.cjs stress "$GF_CHECKOUT/benchmarks/results/word_burst_large_corpus_verified.json"
```

Expect 10,000 files, 46,635,807 bytes and inventory SHA-256 `d361aa39ae4c4db4bad9adc96bb22be50db77d21fec36543bf149b6bf6c8235a`. Freeze inputs and run each engine on its own copy. Close the writer before taking a consistent database copy for analysis.

## Regenerate the large lexical reference

For the 32-week lexical profile, the bidirectional archive was committed at [f3e11cc](https://github.com/adewale/geist_fabrik/commit/f3e11cc), before lifecycle repairs. Its failures remain in the [historical comparison](../qualification/large-legacy.json). To regenerate the pinned expectation independently, run the reference project's own unchanged benchmark in its installed environment. RoteFabrik, its generators and the offline replay do not use that interpreter. This optional step only runs GeistFabrik itself. The reference's output includes elapsed observations, which vary with machine load. Compare rows, not file hashes across fresh runs.

```sh
benchmarks/corpora/current-reference "$GF_CHECKOUT" "$GF_CHECKOUT/.venv/bin/python" /tmp/gf-live
GF_LARGE_REPORT=/tmp/gf-live/current-large.json \
    benchmarks/corpora/replay "$GF_CHECKOUT" "$PWD/build" /tmp/rf-with-live-reference
```

This replaces just the large trigram oracle. The runner checks the harness and input manifest hashes. It leaves the other five reports unchanged. The saved reference is a projection of the pinned run. The default offline test does not launch GeistFabrik. A regenerated report can include different timings even when all suggestions agree.
