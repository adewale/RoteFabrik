# Compatibility and property-based testing

## Evidence ladder

1. **Fixed contracts.** Use a small human-auditable example from a pinned source test. Keep its input, exact expectation, reference commit and what was adapted. These can test a function long before a CLI exists.
2. **Generated properties.** Compare an optimized implementation against a simpler independent oracle. Generate legal states and malformed inputs deliberately. Retain boundary examples so success cannot depend on seed luck.
3. **Recorded reference behaviour.** Import immutable input/output pairs produced independently by GeistFabrik. The Blood suite reads data offline. It must never invoke a reference interpreter or regenerate expectations from its own output.
4. **Stateful checks.** Compare operation histories against a small sequential model. Model concurrent deployments separately with [EveryState](audits.md). Replay witnesses with deterministic barriers, real scratch databases and process crashes.
5. **Whole-vault replay.** Run the same snapshot through sync, selection and persistence. Record the earliest differing stage and minimise the input before diagnosing later effects.

## Implemented today

The original source expectations use [GeistFabrik ca5ffd26b09b4ad006852ac87ab82192a3d041ae](https://github.com/adewale/geist_fabrik/tree/ca5ffd26b09b4ad006852ac87ab82192a3d041ae).

[Combined sessions](../tests/fixtures/invocations/README.md), [two-day history](../tests/fixtures/history/README.md) and [leap day](../tests/fixtures/calendar/README.md) were captured again from GeistFabrik 03ead346 after fixing creation bursts. Use `tools/check-nested` on each executable for opposite file creation orders. Run `tools/check-burst-pair "$GF" "$RF"` for the 100, 101 and 102 boundaries. The [state-machine audit](audits.md) tracks both implementations' recovery and deadline tests.

| Blood case | Independent expectation | Scope |
|---|---|---|
| [Neighbour ordering](../src/vault/graph_tests.blood) | [A, B, C, D reference vault](https://github.com/adewale/geist_fabrik/blob/ca5ffd26b09b4ad006852ac87ab82192a3d041ae/tests/unit/test_vault_context_helpers.py#L14-L34) and [ordering contract](https://github.com/adewale/geist_fabrik/blob/ca5ffd26b09b4ad006852ac87ab82192a3d041ae/src/geistfabrik/vault_context.py#L1571-L1599) | Adapted to resolved IDs. A links to B, B and C link to A, D is isolated. Generated lists compare first-occurrence scanning against set insertion. Link parsing is out of scope. |
| [Session seed](../src/session/session_tests.blood) | [Calendar fields](https://github.com/adewale/geist_fabrik/blob/ca5ffd26b09b4ad006852ac87ab82192a3d041ae/src/geistfabrik/session_time.py#L6-L20) | Round-trip each field from the decimal seed, including fixed leap-day and calendar limits. Matching the seed alone does not match the sampler. |
| [Attempt arbitration](../src/plugins/attempt_tests.blood) | First accepted result or timeout wins, exactly one status write if driven to completion | Proposed RoteFabrik policy. Duplicate and reordered callbacks go through the Blood reducer. [Trace driver](../verification/attempt_trace.blood) checks one two-attempt schedule against TLA+. |

These first two cases are source-derived. Recorded cross-engine runs now include the [Kepano sample](../tests/fixtures/kepano/README.md), [density edge cases](../tests/fixtures/density/README.md), [semantic vectors](../tests/fixtures/embeddings/README.md) and [temporal snapshots](../tests/fixtures/temporal/README.md). The [native process trace](host.md) and [journal crash cuts](journal.md) test the proposed durability contracts. A replay with recorded candidates tests only the stages after generation.

## Reproduce and shrink

Use the [Blood 0.0.30 testing guide](https://github.com/anomalyco/blood/blob/v0.0.30/docs/guide/testing.md). Run both fixed and seeded lanes. A seed sweep skips fixed tests.

```sh
blood test --engine vm --skip-tag native
blood test --engine native
blood test --engine native --skip-tag native --seeds 0:1000
blood test --seed 37
```

Use the failing VM’s exact `blood test --replay <bt1_token>` command on the same compiler and revision. Save the smallest input, seed, replay token, invariant and expected/actual diff in the task evidence. Convert the shrunk case into a named regression before fixing it. Tape tokens may change with the generator. A committed minimal input survives that change. Keep separate seed windows for longer milestone runs and log their start and count. For a new property, temporarily break the relevant guard or reverse order on a disposable branch and make sure the test catches it.

## Fixture contract for RF-010

Use synthetic or explicitly distributable vaults only. Each fixture directory should contain a manifest, immutable input files, a starting managed-state snapshot or setup history, ordered operations, expected stage outputs and final state. Include the exact source commit, capture method, case ID, input and model digests, timezone, clock, date, config, enabled geists in execution order, per-stream RNG state or draws, locale, versions, platform, numerical policy and exclusions. Mark source-derived examples separately from actual observations. Reject unrecognised versions, missing inputs and stale digests. An external capture may be imported as files, but capture tooling must not become a dependency here.

Replay with a fresh scratch copy per case and no network. Pin modification times and stable order. Compare paths relative to the vault, preserving case, link text and meaningful whitespace. Compare typed database rows by natural keys, ordered output as sequences and history across runs. Never sort away a user-visible ordering difference. Check source digests before and after each operation. Explicitly check previews may update only allowed managed state, while journal writes must match the intended date and suggestions. Record exceptions individually with rationale and review. No mass updates of expected files.

| Layer | Generate or perturb | Compare |
|---|---|---|
| Parsing and graph | Ambiguous names, Unicode, headings, escaped links, self-links, embeds, duplicate edges, virtual dates | Exact paths, spans, first-seen traversal, backlinks and exclusion of journal entries |
| Sync | Edit, rename, delete, restart, repeat sync, change policy, pause and resume | Clean rebuild equals incremental live index. Compare historical evidence to event replay separately. Unchanged sync performs no extra extraction. |
| Sampling | Reorder inputs, advance clock within a day, vary count, include ties | Exact draws and chosen IDs on pinned histories. Check sampling without replacement and population boundaries. |
| MiniLM and similarity | Empty body, padding, 255/256/257 tokens, identical vectors, zeros, near-threshold pairs | Exact token IDs. Require finite 384-dimensional semantic and 387-dimensional combined outputs. Start with cosine ≥ 0.99999 for nonzero semantic vectors and record maximum component error. All discrete threshold, tie and top-k decisions must still match. |
| Clustering and bursts | Noise, ties, no-exposure weeks, gaps, near-equal likelihoods, stale caches and policy changes | Compare cluster member sets independently of arbitrary numeric cluster labels. Check actual displayed terms, burst intervals, direction, censoring, evidence and order exactly. |
| Session and extensions | Success, empty result, malformed frame, timeout, duplicate reply, crash, cancellation | Candidate order, rejections per stage, final text, note identities, persisted rows, process outcome and recovery invariants |

For filesystem code use `std.sim.sim_fs_cut_sweep` where the simulated filesystem applies, plus real process tests for locks, fsync, rename and database interactions. Safety invariants take priority over matching accidental reference bugs. Record and review deliberate differences, including removal of Python extension execution. A performance result only counts after the same workload passes its behavioural comparisons.

## Mara migration check

[Generate the Mara v15 snapshot](../tests/fixtures/import/README.md#generate-a-fresh-snapshot) once with the external GeistFabrik CLI or reuse a detached copy. Export its absolute path as `RF_IMPORT_MARA_DB` for `tools/check-import` and `tools/check-stats`. Without it, both scripts skip their recorded Mara case. `tools/qualify` requires this input and the [local model](weights.md). The test suite never runs the capture helper.

## Live command comparison

Use a separate installation of [GeistFabrik 5466be6](https://github.com/adewale/geist_fabrik/tree/5466be6e710a17036e8c592317b383c2b4fb9643) with the same materialized MiniLM files as RoteFabrik. Use Bash, GNU coreutils, jq and Node 24. Set `GF` to the absolute path of its installed `gf` executable and `RF_MODEL` to the model directory. After building both projects, run from the RoteFabrik root.

```sh
tools/check-features "$PWD/build/rf"
tools/check-stats "$PWD/build/rf"
tools/check-readme "$PWD/build/rf"
work=$(mktemp -d)
tools/check-feature-pair "$GF" "$PWD/build/rf" "$work/pair" >"$work/summary.json"
node tools/feature-pair.cjs "$work/pair" | cmp - "$work/summary.json"
node tools/check-feature-controls.cjs "$work/pair"
```

The live runner launches each engine in its own scratch vault. It pins the source note contents, timestamps, UTC and the session date. It verifies program, grammar and model hashes across the run. Record the two Git revisions separately. The runner cannot identify the source behind an arbitrary launcher. Omit the output path to discard transcripts. The Node verifier compares saved command results. The shell runner also checks source integrity, status codes and journal side effects.

The last command alters temporary copies of the transcripts, requires each change to fail the verifier and checks that restoring the originals restores the verdict. The same-total negative control swaps two successful, empty generator rows. The verifier must reject it. The post-write replay independently compares the stage counts and surviving text. Replacing a survivor with a different question must fail even when all the counts still match. See the [compatibility boundaries](compatibility.md).

## Replay a large vault without retiming it

`tools/check-scale-replay` regenerates one of the five matrix inputs and checks the [retained GeistFabrik row digests](../benchmarks/qualification/matrix/evidence.json) for the first pair of that size. It also verifies input hashes and timestamps, the trace of every generator and the graph-only preview. The result must not depend on the order in which a filesystem lists the notes. The reader sorts notes by path. With that sorting removed, `tools/check-compat` fails because the nested Mara vault gives different suggestions, and `tools/check-notes` fails too. The generated vaults here are flat, so this check does not detect it.

```sh
tools/check-scale-replay "$PWD/build/rf" 128
tools/check-scale-replay "$PWD/build/rf" 10000
```

If you kept the original paired run, supply its matching closed `gf-post-timing.db` as a third argument to compare note metadata, ordered links and tags, lexical data, vectors and stored label groups. The replay also compares the exact partition to [the previous RoteFabrik run](../benchmarks/qualification/matrix/preview.json). The original database records labels and cannot distinguish separate clusters sharing one label. A missing archive leaves the database field null. The replay does not independently check every resolved edge or each intermediate filter counter. Run [the original protocol](../benchmarks/qualification/matrix/README.md#reproduce-and-verify) on an idle machine to collect new timings. The published measurements used the [optional optimized build](encoder.md#optional-avx-512-projections).

## End-to-end release gate

Run `tools/check` with the locked packages fetched and EveryState on PATH.
Then run `tools/build` and `RF_MODEL=/path/to/all-MiniLM-L6-v2 tools/check-compat`.
The [six-session recording](../tests/fixtures/invocations/README.md) covers the
45-ID registry, a raw session and a default session on three vaults. Every
raw and selected suggestion is compared by geist ID, exact text and ordered
references. The test replays each default session a second time, checks
summary counts and proves previews preserve all source files. It never
launches the reference implementation.

Use `tools/check-encoder`, `tools/check-search`, `tools/check-clusters`,
`tools/check-semantic-geists` and `tools/check-pipeline` with a model
directory as the sole argument to isolate stage differences. The tests check
cosine and component error, threshold decisions, ordering, cache hits after
edits and deletions, grouping and sampled outputs. For the small exact burst
oracle use `tools/check-burst`. A native-only generated case uses a separate
100-seed exhaustive comparison because the oracle enumerates every state path.

A compatibility pass counts the versioned tests in this repository. The
upstream project's test suite imports its own implementation and is not part
of this denominator. A compare failure is a release blocker even when one
extra prompt leaves the final count unchanged. The Mara linkage-tie regression
shows why ordered early stages need separate checks.

Use `RF_MODEL=/path/to/all-MiniLM-L6-v2 tools/check-session` for the
[two-day replay](../tests/fixtures/history/README.md). It checks nearest search,
YAML count, CLI count precedence, a full write, session replay and the next
day's novelty window against 31 independently recorded suggestions.
