# RoteFabrik implementation plan

The goal is a pure Blood port with compiled plugins, reproducible suggestions and lower CLI latency than [GeistFabrik ca5ffd26](https://github.com/adewale/geist_fabrik/tree/ca5ffd26b09b4ad006852ac87ab82192a3d041ae). The [specification](SPEC.md) defines the contract. The initial implementation through RF-230 is complete on Linux x86-64. RF-240 captures the specification and plan.

Use the [roadmap](ROADMAP.md) for task state and **exact prerequisites**. Use the [log](LOG.md) for claims, commits, checks and handoffs. The groups below explain the build sequence. Independent tasks can run in parallel, and task numbers do not determine readiness.

## Delivery sequence

| Milestone | Roadmap IDs | Deliverable and decision |
| --- | --- | --- |
| Freeze the target | RF-001, RF-002, RF-003, RF-004 | Pin the reference, encode ordering and calendar properties, model attempt and journal races, and establish offline verification before splitting work. |
| Test feasibility in parallel | RF-010, RF-020, RF-030, RF-040 | Capture independent fixtures, validate MiniLM tensors, prototype a compiled plugin and probe the upstream schema. The [v15 trigger failure](../storage.md) led to a private database and a copy-only importer. |
| Build the vault and suggestion contracts | RF-050, RF-055, RF-060, RF-090, RF-100, RF-105, RF-110 | Parse and incrementally sync notes, resolve the graph and reproduce sampling. Combine the sampler, graph and typed SDK in a density plugin with exact expected outputs. |
| Prove the first end-to-end session | RF-130, RF-140, RF-145, RF-150 | Persist one terminal effect per attempt and test journal crash recovery independently. Join the host, index, CLI and plugin in a graph preview that leaves Markdown unchanged. |
| Build semantic and lexical analysis | RF-070, RF-080, RF-120, RF-160, RF-170, RF-180 | Run WordPiece and MiniLM in Blood. Join inference with sync for dated vectors, ranking and clustering. Build lexical histories and burst detection from sync and graph data. |
| Assemble the complete roster | RF-185, RF-190, RF-200 through RF-210 | Check reference boundaries before scoring, match each filter stage and port the three grammars, two extension types and nine families of geists. Join these with bursts and clustering at RF-210. |
| Resolve differences and improve speed | RF-211, RF-212, RF-213 | Optimize inference against fixed numerical checks. Reproduce and correct linkage ties and filesystem discovery order. Retain both cases as regressions. |
| Complete session handling | RF-221 through RF-226, RF-220 | Combine history import, settings, virtual dates, evidence, vector retention and snapshot consistency with the roster and ordering fixes. Verify the CLI across two days. |
| Qualify the release | RF-230 | Join the complete CLI (RF-220) and optimized inference (RF-211). Verify offline installation, migration, audits, compatibility and measured deltas before recording the release. |

## Running the swarm

Use one coordinator and up to three concurrent workers. A practical first allocation after RF-004 is fixtures, plugin transport and storage. Start the model reader as a slot opens. Later, separate inference, storage and plugin work by interface. Rotate reviewers so nobody approves their own implementation.

1. **Claim.** Run `tools/ready` on the integrated branch. The coordinator alone records each `todo → active` transition in the roadmap and log together. Record the owner, base commit, worktree, paths, acceptance check and next checkpoint. Serialize access to shared types and protocols.
2. **Build.** Give each writer a separate branch and worktree. Start with a reproducer or independent property, implement the change, then add adversarial cases. Commit each coherent step with its RF ID. Check in roughly every 30 minutes while active. Record failing seeds, blockers and the next action.
3. **Review.** Pin the candidate SHA and move the task to `review`. A different agent examines the diff, fixtures and relevant state transitions. Re-review changed candidates. Preserve the last known commit and confirm the old writer has stopped before reassigning a blocked task.
4. **Integrate.** Recheck prerequisites and ownership. Merge one candidate at a time, rerun `tools/check` on the combined tree and record evidence before marking it `done`. Run `tools/ready` again. Block affected dependents on a regression or introduce an explicit repair prerequisite.

Follow the [working agreement](../../AGENTS.md) for branch handling. Keep verification local and keep private vaults, model files and generated binaries out of commits. Do not use GitHub Actions. Workers run during staffed sessions.

## Property-based and compatibility testing

- Start with [independent expectations](../testing.md) from the pinned source and captured runs. Preserve provenance and input order. Never regenerate expected results from RoteFabrik. Keep the external reference installation separate from the offline test suite.
- Generate boundary inputs and operation histories in Blood. Compare optimized code with a simpler oracle, such as stable full sorting for top-k, a clean parse for incremental sync or exhaustive paths for bursts. Run fixed cases as well as seed sweeps. Save the smallest counterexample and seed as a permanent regression.
- Compare in stages, from parsed records and graph edges through token IDs, vectors, neighbours, candidate groups, filtering, sampling and saved history. Diagnose the first divergence. Check numerical tolerances separately from exact ranking, threshold decisions, wording, order and ordered note references. Exercise productive cases and abstention.

## State-machine audits

Give independent reviewers a pinned revision, a subsystem and its user-visible promise. Open each assignment with the same prompt.

> Find implicit state machines in this codebase. Map their states and transitions, and flag any invalid states, races, or lost updates.

Have one agent map guards, writes and commit boundaries while another tries to construct the shortest failing schedule. A model author reconciles the maps in bounded TLA+. A replay reviewer uses barriers, process exits or controlled clocks to exercise the witness against Blood. Repeat at integration and when storage, retries, timeouts or ownership change.

Run [EveryState](https://github.com/mattzcarey/everystate) through [tools/check-models](../../tools/check-models). Check [attempt settlement](../../verification/models/Attempt.tla), [journal recovery](../../verification/models/Journal.tla) and [history visibility](../../verification/models/Shadow.tla). Each safe configuration must pass. Its deliberately weakened control must fail the intended invariant. The [audit playbook](../audits.md) distinguishes a model counterexample from a reproduced product defect.

## Release checks

Set up the [offline toolchain and model](../../README.md#build). Supply the [closed v15 sample](../../tests/fixtures/import/README.md) through `RF_IMPORT_MARA_DB` for the independent import check. Run from the repository root.

```sh
tools/check
tools/check-burst
tools/build
tools/check-compat
tools/check-session
tools/check-encoder "$RF_MODEL"
tools/check-search "$RF_MODEL"
tools/check-clusters "$RF_MODEL"
tools/check-semantic-geists "$RF_MODEL"
tools/check-pipeline "$RF_MODEL"
```

1. **Require 100% compatibility on the recorded contracts.** Any failing check, missing input or unexplained difference leaves qualification open. Check the roster, raw and selected sessions, warm repeats, writes, recovery, migration and next-day novelty. Keep the fixture manifest and thresholds fixed during optimization.
2. **Measure equivalent work.** Follow the [benchmark protocol](../../benchmarks/README.md) only after verifying output equality. On a quiet host, match the vault copies, metadata, model, time zone, day and CPU budgets. Time fresh processes for init, first invocation, repeat and raw density. Run three repetitions per vault. Include startup time and report medians, peak RSS, database sizes and raw samples.
3. **Require a speed improvement.** Compare median elapsed time for each vault and phase with the reference. Investigate any loss, rerun correctness checks after changes and repeat the comparison before closing the release. Publish deltas as RoteFabrik minus GeistFabrik and speedup as reference time divided by port time.

### Original small-vault result

[RoteFabrik 82f9ae5](https://github.com/adewale/RoteFabrik/tree/82f9ae50e8fbdd61c7c7ab13490219d992fd916e) matched **112/112 ordered rows** across [six single-day comparisons](../../tests/fixtures/invocations/README.md) and [two consecutive days](../../tests/fixtures/history/README.md). The 15 warm replay rows matched separately. The [test evidence](../comparison.md#test-evidence) includes 21 generated properties with 1,000 seeds each and 100 additional burst seeds.

All 36 timed pairs showed lower elapsed time and peak RSS. First invocation medians were **5.70× to 9.74× faster** with **68.9% to 69.9% lower peak RSS**. See the [deltas](../../benchmarks/deltas.csv) and [comparison](../comparison.md) for per-vault results. These measurements cover three small samples on one host. The [initial scale study](../scale.md) then found errors in large vaults. The [qualification records](../../benchmarks/qualification/README.md) cover the repairs, new measurements and remaining limits. Track the native platform and release gates separately in the [roadmap](ROADMAP.md).

### Larger-vault follow-up

At [5344ba5](https://github.com/adewale/RoteFabrik/tree/5344ba5), all [six upstream profiles](../../benchmarks/qualification/minilm-v2/README.md) and the [fresh five-vault replay](../../benchmarks/qualification/scale-fresh.json) passed the recorded contracts. The [paired 4,096 and 5,001 runs](../../benchmarks/qualification/guarded/README.md) matched output and checked state on every pair. Every phase had lower median time on the measured Linux x86-64 AVX-512 host. The closed database grew at both sizes. See the [roadmap](ROADMAP.md#release-evidence) for the native testing required before extending the release to other platforms. [Porting lessons](../../Porting_lessons.md) gives other teams a reusable version of the process.

### Adversarial review and 10,000-note qualification

RF-275 through RF-282 separated process status, evidence validation and generator coverage. We added a direct exit receipt, injected wrapper faults, verified the identities and outcomes of all 45 generators, compared every filtered row before sampling and reopened the databases before and after diagnostic calls. The [failed comparison](../../benchmarks/qualification/large-v2/README.md) exposed two assignment errors despite matching output and in-tolerance vectors.

The [corrected build](../../benchmarks/qualification/minilm-v3/README.md) passed all six upstream replays and the [new three-pair benchmark](../../benchmarks/qualification/large/README.md). Repeat these checks on each future release candidate. The 10,000-note comparison includes empty results, ordered outputs, saved labels, a separate check for two groups sharing a label, and timing and memory for every phase. The native platform requirements in RF-266 and RF-270 remain open.
