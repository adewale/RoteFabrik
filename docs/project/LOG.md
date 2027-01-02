# Task log

This is the integration record. Each new entry should contain task ID, event, owner, revision, branch or worktree, paths, command and result, next step or blocker. For a log entry committed with its own change, find the revision with `git log --oneline --grep='^RF-004 '` using the corresponding ID. Keep previous entries intact.

| Task | Event and owner | Revision | Evidence and next step |
|---|---|---|---|
| RF-001 | Integrated by coordinator | b0624a3 | Defined scope in README and pinned GeistFabrik ca5ffd2. No runtime or reference capture in this step. |
| RF-002 | Integrated from core | 6a0abc7 | Calendar and ordered-neighbour cases passed on Blood 0.0.29. Both exports intentionally await their first application callers. Next RF-050 and RF-100. |
| RF-003 | Integrated from two audit agents and coordinator | df1c414 | EveryState 0.4.14 exhausted 11 journal and 24 attempt states. Both unsafe configurations failed with the expected named invariants. The native attempt trace matched, its mutation did not. Next RF-130 and RF-140. |
| RF-004 | Integrated by coordinator | This entry’s commit | Local tools/check passed on Linux x86-64 with Clang 19. Six tests on each engine, 1,000 seeds on each of three properties in VM, two models, two counterexamples, trace checks and roadmap validation. Added regression for indented rows after independent review. |

Bootstrap agents worked on disjoint paths under a single committer. Future writers follow the worktree protocol in [AGENTS.md](../../AGENTS.md). There are no active claims. Use `tools/ready` for the next assignments.

## First parallel implementation round

From 2f02be7, each worker checks in at the first passing test or 30 minutes. Review and verification run locally.

| Task | Owner | Branch | Paths |
|---|---|---|---|
| RF-010 | coordinator | rf/010-fixtures | fixtures, tools/check-fixtures, compatibility docs |
| RF-020 | inference | rf/020-weights | minilm*.blood, docs/weights.md, tools/check-weights |
| RF-030 | plugins | rf/030-plugins | plugin*.blood, docs/plugins.md, tools/check-plugins |
| RF-040 | storage | rf/040-storage | storage/, docs/storage.md, tools/check-storage |

RF-010 in review at 952d9f6. The imported 21 input digests match the independent corpus manifest. The receipt records an earlier reference engine (5cff8faf).

RF-010 integrated after independent comparison of all projected fields and digests with the archive. Local tools/check passed. From that merge the coordinator takes RF-050 on rf/050-parse (notes*, dates*, package manifest and lock) and plugins takes RF-060 on rf/060-rng (rng*). Check in after the first passing fixture or 30 minutes.

RF-020 at 62beffd and RF-030 at b9ec316 entered review. The model and real plugin tests passed on their individual branches.

RF-020 accepted at 62beffd after header, shape and bounds review and real weights test. Local tools/check passed. RF-070 assigned to inference from this merge in rf/070-tokens, owning tokenizer* and corresponding tests and docs, reporting at first smoke or 30 minutes.

RF-030 accepted at b9ec316 after independent review, tools/check and compiled process tests. Follow up on exit and deadline behaviour under RF-130.

RF-040 at 6daae58, RF-050 at 915837d and RF-060 at 06971be in review. Native storage cut sweeps, the 21-note reference projection and ordered five-suggestion selection passed separately.

The combined workspace at 763ebf2 passed local verification after independent review of RF-040, RF-050 and RF-060. The v15 write probe deliberately rejects the unsupported trigger. January note projection matches 21 records, 18 links and 20 tags. RNG replay matches the five recorded selection positions from 25 survivors. Extended cases for malformed links, Unicode whitespace and virtual entry spans remain in the parser follow-up.

## Second parallel implementation round

Branch base is the following claim. Report at the first working test or 30 minutes. Storage and plugin hosts share a managed directory but keep independent APIs.

| Task | Owner | Branch | Paths |
|---|---|---|---|
| RF-090 | storage | rf/090-sync | sync*, storage/sync*, docs/sync.md, tools/check-sync |
| RF-130 | plugins | rf/130-host | host*, storage/receipts.blood, docs/host.md, tools/check-host |
| RF-100 | coordinator | rf/100-graph | resolved*, parser follow-ups and tools/check-graph |

RF-070 candidate a56c315 entered review. Unicode classification, truncation and mask handling were inspected against the independent tokenizer cases.

RF-070 passed tools/check at c8604de (38 VM, 45 native) and 12 live tokenizer cases. RF-080 claimed by inference on rf/080-infer from this claim, owning encoder*, fixtures/embeddings, tools/check-encoder and docs/encoder.md. Next checkpoint at a vector or 30 minutes.

RF-100 review at 3ba4418 assigned to plugins. Local graph checks exercised virtual dates, ambiguous paths and source exclusion.

RF-100 reviewer identified an excluded date alias that bypassed the journal shortcut. Fixed and reviewed at 1de6812. Corrected the expected second empty template backlink row at ece5707, confirmed against the parsed fixture.

RF-105 claimed by coordinator from 0c9a07a on rf/105-sdk. Own sdk*.blood and docs/sdk.md. Check in at first green example or 30 minutes.

RF-140 claimed by storage from 583c6a7 on rf/140-journal. Own journal*.blood, storage/journal*.blood, tools/check-journal, docs/journal.md and journal model extensions. Check in at first green example or 30 minutes.

Combined RF-100 at 0c9a07a passed 43 VM, 50 native, all seeded sweeps, model controls and the graph fixture.

RF-105 in review at aa3aa38. Validated UTF-8 byte and scalar limits, typed rejection and plugin identity.

RF-080 in review at 2cd86dc. Compared binary vector sizes, source content and pairwise scoring loop. Native runs agreed on every ranked neighbour and 630 threshold decisions.

RF-090 in review at 6de4fa4. Review of cec42c4 found a potential ABA window between source snapshot and projection reads. The revised candidate takes a cooperating-writer lease through close and tests contention.

RF-130 in review at 3c3cc47. Independent review of b19847c and integrated review of trace checks. Status is durable once per attempt, response delivery is not replayable after a crash.

Integrated verification at a64b9b4 covered the combined SDK, encoder, host and incremental index. tools/check passed including the five-state native process trace. A late crash can still lose delivery of a plugin payload. See docs/host.md.

RF-110 claimed by coordinator from a64b9b4 on rf/110-density. Own density*.blood, fixtures/density and tools/check-density. Check in at first green example or 30 minutes.

RF-120 claimed by inference from a389078 on rf/120-search. Own semantic*.blood, time_notes*.blood, storage/vectors*.blood, fixtures/temporal, docs/search.md and tools/check-search. Check in at first green example or 30 minutes.

RF-200 claimed by plugins from 00d58cb on rf/200-plugins. Own tracery*, extensions*, grammars, fixtures/tracery, docs/extensions.md and tools/check-extensions. Check in at first green example or 30 minutes.

RF-160 claimed by storage from 03c1384 on rf/160-lexical. Own lexical*.blood, storage/lexical*.blood, fixtures/lexical, docs/lexical.md and tools/check-lexical. Check in at first green example or 30 minutes.

RF-140 in review at a3e1e44. Reviewed generation and digest branches, lease scope, content conflict checks, two-process cuts and limits (docs/journal.md). Independent writer crashes passed with 5, 6 and 7 observations.

RF-110 in review at 8e9c3de. Storage reviewer verified thresholds, medians and ordering. Compiled output matched both the nonempty nine-file case and empty January run. Shared cross-geist RNG and custom word counts need integration.

RF-145 claimed by coordinator from 35f59d5 on rf/145-cli. Own cli*.blood, tools/build, tools/check-preview. Check in at first green example or 30 minutes.

RF-055 claimed by coordinator from d41c191 on rf/055-kepano. Own notes*.blood, sync.blood, fixtures/kepano and tools/check-kepano. Check in at first green example or 30 minutes.

RF-145 in review at 2e5c658. Inference reviewer found a session-diff race between reads. Added storage/diff.blood to the claim, changed to a single query and rechecked. Raw preview, opt-in write and replay passed on the nine-note vault.

RF-120 in review at 7d6f80c. Reviewed semantic prefix, threshold comparators, recheck of parser fingerprints and pruning under the same transaction. All 420 directed neighbours and 1,260 threshold decisions matched the independent vectors. UTC estimates can still move after edits of undated files.

RF-055 in review at 544c226. Kepano differential test failed at 12 links and 193 words in Evergreen. Revised projection includes five YAML links and the nonbreaking separator. Source fingerprint version incremented.

RF-185 claimed by coordinator from 931aba7 on rf/185-boundary. Own boundary*.blood, quality*.blood, storage/history.blood and filter tests. Check in at first green example or 30 minutes.

RF-201 claimed by plugins from f54ea28 on rf/201-text. Own harvest*.blood, fixtures/harvest, tools/check-harvest, docs/harvest.md. Check in at first green example or 30 minutes.

RF-202 claimed by coordinator from 800d885 on rf/202-calendar. Own calendar*.blood, fixtures/calendar and tools/check-calendar. Check in at first green example or 30 minutes.

Integrated tree 931aba7 passed tools/check with 65 VM and 84 native cases. The compiled plugin, full CLI, journal crashes, overwrite protection, one-snapshot diff, and all 44 Kepano links passed. Temporal cache review included a second cold/warm replay and stale/prune controls. RF-150 will verify this integrated release path on scratch copies and document the invocation.

RF-180 claimed by inference from 116713f on rf/180-clusters. Own cluster*.blood, storage/clusters*.blood, fixtures/clusters, docs/clusters.md, docs/SCIKIT-LEARN-LICENSE, tools/check-clusters. Check in at first green example or 30 minutes.

RF-150 claimed by coordinator from 21230e3 on rf/150-preview. Own README.md, docs/testing.md, tools/check-preview and docs/preview.md. Check in at first green example or 30 minutes.

RF-160 in review at fd271c7. Reviewed watermark and pause logic, storage transaction, and sparse versus dense checks. Lexical scanner limitations in docs/lexical.md.

RF-200 in review at bb492fe. Reviewed external peer validation, reversed ordering, stock grammars and fresh recorded outputs. Scope is the bundled dialect.

RF-185 in review at f6d8cbf. Independent review of c62dbbd found path normalization and history ordering discrepancies. Corrected and reviewed f6d8cbf including resolved.blood and storage/history_tests.blood. Matched all 25 recorded candidates after quality.

RF-203 claimed by coordinator from 57cacc6 on rf/203-graph. Own network*.blood, graph prompt fixtures and checks. Check in at first green example or 30 minutes.

Verified 57cacc6 in tools/check including 79 VM tests, 102 native tests, targeted properties, two native plugin roles, and all three grammars. RF-200 and RF-160 have bounded scope as described in their respective guides.

RF-170 claimed by storage from dbb8da5 on rf/170-burst. Own burst*.blood, storage/burst*.blood, docs/burst.md, tools/check-burst and fixtures/burst. Check in at first green example or 30 minutes.

RF-150 in review at 4b3c1a8. Plugin reviewer confirmed guide and raw path. Release build also passed check-preview and check-kepano. The next CLI expansion will explicitly request the density geist and check command exit codes.

RF-206 may work concurrently with RF-201 using its pinned scanner candidate d662423 as an integration dependency. RF-210 still requires both to pass the combined suite.

RF-206 claimed by plugins from cd6ee4d on rf/206-metadata. Own metadata*.blood, fixtures/metadata, docs/metadata.md and tools/check-metadata. Check in at first green example or 30 minutes.

During the concurrent RF-150 rerun the VM decoded two 64 KiB YAML cases more slowly than the default 30-second test budget. Same assertions and inputs retained with a 120-second VM test budget scoped to that case. Shipped deadlines are unchanged.

RF-205 builds against the pinned RF-180 candidate 04a2389, with both required for the final per-geist gate.

RF-205 claimed by inference from 8787547 on rf/205-semantic. Own semantic_geists*.blood, semantic_math.blood, fixtures/semantic-geists, tools/check-semantic-geists and docs/semantic-geists.md. Check in at first green example or 30 minutes.

RF-204 claimed by storage from 9110ef9 on rf/204-temporal. Own temporal*.blood, storage/temporal*.blood, docs/temporal.md, tools/check-temporal and fixtures/temporal-geists. Check in at first green example or 30 minutes.

RF-207 claimed by coordinator from 68894b6 on rf/207-paths. Own paths*.blood, matching fixtures and verification scripts. Check in at first green example or 30 minutes.

RF-208 claimed by inference from f48dff6 on rf/208-season. Own season*.blood, matching fixtures and verification scripts. Check in at first green example or 30 minutes.

RF-209 claimed by plugins from bb19118 on rf/209-thinking. Own thinking*.blood, matching fixtures and verification scripts. Check in at first green example or 30 minutes.

The VM retry passed 79/79. The concurrently running native suite reached its 30-second test harness timeout in the bsqlite simulated crash sweep, with 101 other passes. Allow up to 180 seconds for a native case or 1,000-case seeded test on shared CPUs. This does not alter configured plugin deadlines, shrink the cut set, change assertions or skip tests. Run the complete suite again with the next integrated tree.

RF-170 in review at 296d827. Reviewed exact-ratio bounds, event evidence, resumable progress keyed to one immutable population and conservative refusal. Synthetic positive and negative cases. Coverage gaps documented in docs/burst.md.

RF-180 in review at 04a2389. Reviewed hierarchy, eligibility, cache population guard and deterministic tie policy. Twelve independent synthetic notes matched KeyBERT and TF-IDF labels and representatives.

RF-201 in review at d662423. Inspected shared stream advancement, Markdown scanner and both reference vaults. Compared 14 ordered suggestions across eight geists.

RF-202 in review at 6862c18. Storage reviewer confirmed grouping, ascending day tie-break, year rollover and first-session scope. Six matches on the leap-day fixture. Historical rewrites still require RF-204.

RF-203 in review at 63ebf25. Plugin reviewer found negative cosine pairs must be clipped before mean comparison. Fixed and reviewed. January matches include four abstentions and the ordered orphan references.

RF-206 in review at bcf29c6. Inspected metadata ordering, per-geist samples and independent fixtures. Eleven matches across two snapshots. Optional question titles pending.

RF-150 verification on 09642c1. Release preview, writes, recovery and extensions passed. Combined VM 79 of 79. Native 101 plus the single cut sweep rerun 1 of 1 after raising process test timeouts under build contention. Recheck all at integration.

RF-190 claimed by coordinator from 09642c1 on rf/190-filter. Own cli*, pipeline*, tools/check-pipeline, tools/build, tools/check-preview, calendar discovery.. Check in at first green example or 30 minutes.

RF-221 claimed by storage from dbe785c on rf/221-import. Own import*.blood, tools/check-import, fixtures/import, docs/import.md. Check in at first green example or 30 minutes.

RF-222 claimed by plugins from 7a8651f on rf/222-config. Own config*.blood, fixtures/config, docs/config.md. Check in at first green example or 30 minutes.

RF-211 claimed by inference from 28426ff on rf/211-speed. Own encoder*.blood, minilm*.blood and benchmarks/encoder.. Check in at first green example or 30 minutes.

RF-204 in review at 143ae16. Reviewer checked history cutoff, first-five targets and hysteresis. Storage passed 8 native and 100 generated cases.

RF-205 in review at c1f6b6f. Examined eligible ordering and scoped lookup. Native 5, VM 3, generated 1000 and three real encoder comparisons passed.

RF-208 in review at 3b1e897. Six ordered suggestions on a 52-note seasonal reference with 1000 winter cases and four native checks.

RF-207 in review at 36b6368. After review fixed bridge clipping, inline code and heading boundaries. Reran 2 VM and 3 native, including eight ordered reference prompts.

RF-209 in review at c9e05ab. Reviewed four dates, drift, rewrite and acceleration thresholds including floating-point edge caveat. Four ordered prompts matched the reference.

RF-223 claimed by plugins from 9a454c3 on rf/223-dates. Own notes.blood notes_files.blood notes_dates*.blood sync.blood sync_dates*.blood semantic.blood lexical.blood. Check in at first green example or 30 minutes.

RF-224 claimed by storage from 083175e on rf/224-evidence. Own journal*.blood storage/journal.blood storage/history.blood evidence*.blood. Check in at first green example or 30 minutes.

RF-190 in review at c4b8915. Release encoder pipeline matched all 25 rows through four filters and 5 selected outputs, CLI passed six dated suggestions in raw order plus preview, writes, recovery, diff and Kepano. Duplicate IDs follow invoke.py execution and later overwrite semantics. Add early exact-text rejection in RF-210.

RF-222 in review at 8971789. Reviewed default ordering and path checks. Seven native and 1000 generated settings passed. Hook into CLI in RF-220.

RF-212 claimed by inference from 140f268 on rf/212-partition. Own clusters.blood cluster_mara*.blood docs/clusters.md. Check in at first green example or 30 minutes.

RF-212 scope update at cc584fd. Include cluster_order.blood and the policy revision in cluster_history.blood for compatible tie ordering and cache invalidation.

RF-211 in review at 7b9daa0. Reviewed ordered four-task kernel and fallback. 1000 properties, 21 rows, 210 pairs, no changed comparisons. Reuse tested over 24 batches of nine rows.

RF-223 in review at f558728. Independent review checked H2 denominators, path matching and lease spanning refresh plus observation. Four VM cases passed, native and generated verification continuing.

RF-224 in review at 8ed9c32. Reviewer verified evidence publication and clearing in journal transaction. Recheck read-side snapshot for imported days in RF-221.

RF-212 in review at 9f6f2f5. Reproduced independently with gf --geist cluster_mirror --explain. Healthy empty on Mara with 21 unlabeled rows. Eight VM and ten native cases including both positive and empty partitions passed.

RF-221 in review at 56f9f34. Initial 4 native import tests passed on a populated v15 copy. Read reviewer detected shadowing race. Updated APIs capture imported and native results in a single transaction with digest verification.

RF-190 integration checkpoint. The combined tree at 243e3e3 passed 132 VM and 166 native tests. Blood refused a global --timeout with --seeds before starting generated cases. Use the documented environment setting for the seeded lane, keep the full seed range, and continue verification.

RF-225 claimed by coordinator from 4187fb5 on rf/225-retention. Own storage/vectors.blood storage/vectors_tests.blood semantic.blood docs/search.md. Check in at first green example or 30 minutes.

RF-226 claimed by coordinator from 2526583 on rf/226-shadow. Own models/Shadow* tools/check-models docs/audits.md. Check in at first green example or 30 minutes.

RF-226 in review at 6390861. Read native then publish then read imported violates OneVersion under the unsafe model. Safe exploration completed with 17 generated, 11 distinct and queue zero.

RF-170, RF-180, RF-190 and RF-201 through RF-209 verification. At the integrated 243e3e3 source tree (matching the staged a5549c8 apart from the two coordinator files), tools/check passed 132 VM and 166 native cases. Resuming after the seeded runner correction passed 19 properties × 1,000 seeds. The native-only burst objective also ran its independent 100-seed check. The reference compares at family level are recorded above. RF-210 and RF-212 own combined dispatch and cross-family consequences of linkage ordering. Continue the remaining executable probes and repeat the gates on the release tree.
RF-226 verification. The safe Shadow model explored 11 states and the unsafe control lost a day. The reviewer verified the RF-221 fix captures both rows in one database transaction.

RF-210 claimed by coordinator from 50c9e00 on rf/210-registry. Own cli*.blood, tools/check-compat, fixtures/invocations, pipeline*.blood except cache. Integrate full registry first, then add settings and cache in RF-220.. Check in at first green example or 30 minutes.

RF-210 in review at 78f876d. Registry matches all 42 stock code IDs and 3 grammar IDs from the independent config. The first trial matched the two smaller sessions and exposed RF-212 on Mara. Rerun tools/check-compat with the corrected partition, then freeze the CLI.

RF-225 in review at 16ad900. Compared against embeddings.py retention excluding current replay day. Two native DB tests passed including zero, one and two recent days plus a historical replay.

RF-211 and RF-212. Real release tests verified all 21 semantic vectors, 210 pair decisions, exact equality of nine embeddings over 24 repeated parallel batches, 19 eligible noise labels, 24 positive cluster labels, 12 representative ranks and 12 unchanged trajectories. A combined session replay remains the acceptance test for RF-210.

RF-221 through RF-225. Six native imports included a populated v15 database, checksums, idempotency, both versions of saved history and an unmodified source digest. Four journal tests covered fallback, CAS, clearing and prior-day replay. Seven native configuration cases and 16 date, sync and lexical tests passed. Both new properties passed 1,000 seeds each. Two vector retention tests passed. The CLI connects these APIs in RF-220. Repeat the native and portable gates after the connection.

RF-213 claimed by coordinator from 6faf401 on rf/213-discovery. Own tools/stage-sample tools/check-compat fixtures/invocations/*.order and manifest. Check in at first green example or 30 minutes.

RF-213 in review at 20acf97. Preserve the raw reference filesystem input. Two staging checks on tmpfs and overlayfs matched the captured directory listings and every source. Independent replay on the reference filesystem matched all six sessions and three warm repetitions.

RF-213. Both flat file manifests matched the independently captured order on Linux tmpfs and overlayfs, with no output rewriting or ordering relaxation.

RF-210 verification on a56fb01. Combined current release trial passed all 45 IDs, all 66 raw and 15 default suggestions, three warm repeats, summary counts, unchanged source files, compiled peer isolation and copied v15 import. The prior integrated executable and EveryState gates also passed after resuming at the supported seed flag.

RF-220 claimed by coordinator from a56fb01 on rf/220-cli. Own CLI, peers, pipeline, semantic task-pool wiring and operator docs. Integrate the tested detached trial and finalize import and retention switches.. Check in at first green example or 30 minutes.

RF-220 in review at 4747bc0. Fresh reviewer confirmed peer admission, both snapshot fixes and import integrity. The release tree matches the candidate source. Verified default and invalid configs, no writes before rejection, real v15 import with idempotent retry and external extension parity. Final combined checks running.

RF-220 verification on 24b581c. At 24b581c all application, fixture and tool bytes matched the detached build. Compiled offline on Linux x86-64. Release preview, write, session, diff, validation, settings, peer admission, import and all 81 fixed rows plus 15 warm outputs passed. Both implementations separately returned the identical alternate tmpfs order for the same source tree. All 143 portable cases passed. Finish final native, seed and workload totals in RF-230.

RF-230 claimed by coordinator from 24b581c on rf/230-release. Own tools/measure tools/compare-metrics benchmarks docs/comparison.md release checks. Check in at first green example or 30 minutes.

RF-230 in review at 6bcfaba. Reviewed medians against both raw CSV files and checked each timing pair. Final source matches release. Reference first in regular run. Reverse-order control excluded from medians.

RF-230 verification at the 82f9ae5 implementation, with report and two-day fixture at 6bcfaba. All code and original fixture files matched the detached release build. Linux x86-64 with Clang 19 and Blood 0.0.29 was the available platform. Local packages and materialized model data supported offline builds. Compiled CLI and three peers ran successfully from a separate directory with the three grammars. Other architectures and operating systems were not tested.

- Complete tools/check passed 143/143 VM and 191/191 native tests, 21 properties × 1,000 seeds, three safe EveryState models, each unsafe witness and executable trace checks. The extra native burst oracle ran 100 seeds. The seed sweep skips fixed tests by design. All fixed tests ran separately.
- The release passed tools/check-preview, check-kepano, check-cli including copied v15 import, check-compat, check-session, check-search, check-clusters, check-semantic-geists and check-pipeline. Release encoder validation at the integrated encoder revision matched all 21 rows. The roster is 45 IDs. Ordered compatibility results are 81/81 across six sessions plus 31/31 across two history-sensitive sessions. Three further warm repetitions matched 15/15. Same-day creation prompts also matched on a shared tmpfs vault with a different directory order.
- After compiler and verification jobs finished, both programs completed 36 timed commands. All 27 paired invocation outputs matched and source diffs were clean. The Blood executable used less time and lower peak RSS in every pair. A separate reverse-order cold Mara run also matched. See docs/comparison.md and benchmarks/ for deltas, raw samples, database sizes, method and limitations.

RF-240 claimed by coordinator from e026ecf on rf/240-spec. Own SPEC.md, PLAN.md, README.md, docs/search.md and docs/storage.md. Trace the released contract to the task graph, tests and comparison. Check in at first green example or 30 minutes.

RF-240 in review at 01772c9. Independent reviewers are checking the product contract and the delivery plan against the code, reference fixtures, task graph and release evidence.

RF-240 revised candidate f8acc0e. The plan review passed at 01772c9. The specification reviewer flagged how the boundary handles multiple visible notes and how reference outputs are captured. The two subsequent commits changed only SPEC.md. The reviewer verified both corrections at f8acc0e.

RF-240 verified at de4f737 in a fresh checkout. The [specification](SPEC.md) and [implementation plan](PLAN.md) cover the initial release, with all 49 implementation tasks mapped to milestones. The search and storage guides now describe the implemented vector retention and v15 history import. All local links in the five reviewed documents and roadmap resolved. Blood sources, tools, fixtures, grammars and models are unchanged from e026ecf.

- Offline `tools/check` passed 143/143 VM tests, 191/191 native tests, 21 properties × 1,000 seeds, all three EveryState models and their negative controls. The copied v15 import preserved the source on retry.
- `tools/check-compat` and `tools/check-session` matched 45 registry IDs, 112/112 ordered rows across eight recorded sessions and 15/15 additional warm rows.
- Recalculation from the published raw CSV files confirmed all 36 timing and memory comparisons and all 12 sets of medians and deltas. No new timings were taken. The measured implementation remains 82f9ae5.

RF-250 claimed by coordinator from 69c1035 on rf/250-scale. Own benchmarks/scale, tools/scale*, docs/scale.md and benchmark corrections. Check in at first green example or 30 minutes.

RF-251 claimed by coordinator from 107282b on rf/251-portability. Own external peer tests and platform notes under benchmarks/portability and docs/portability.md. Check in at first green example or 30 minutes.

RF-250 checkpoint at b9f7ba6. The comparison worker checked the recorded transcripts and storage projections independently. The reviewer found an unchecked input directory and missing CLI phase checks. The corrected scripts restrict the supplemental workload to the pristine narrative notes and validate execution summaries. The first three synthetic full runs exposed raw differences even when selected suggestions matched. Keep testing the unmodified release and report failures.

RF-251 checkpoint at d884d21. Extend the assigned paths to docs/plugins.md and docs/extensions.md for CLI contract corrections. An external package in a separate directory exercised all three compiled providers. The Linux AArch64 CLI ran under QEMU with a native host peer. Keep the cross-platform scale check behind the RF-250 generator at integration.

RF-251 in review at 67cbebd. A fresh reviewer will check the platform and peer scripts against the captured results. Integrate after the RF-250 generator. Standalone peer checks passed in the worktree. Linux x86-64 glibc, static musl and emulated AArch64 glibc matched the 45 registry IDs, three small platform cases and three linked density suggestions on 1,024 notes.

RF-251 reviewed at 37bb257. The reviewer confirmed that the malformed peer sends zero as its attempt ID and that the CLI refuses the oversized request before launching a peer. The revised documentation distinguishes both cases.

RF-250 checkpoint at f2474a6. The coordinator also owns README.md, the small-study cross-links in docs/comparison.md and benchmarks/README.md, and the comparison parser in tools/measure. Earlier saved transcripts still parse identically. In the first 4,096-note density block all four commands and both source checks completed, but the shell reported a parse error because the runner was edited during that block. Exclude it and repeat with a fixed runner. At 10,000 notes a managed-directory insertion changed enumeration. The reference completed before that check. Resume the other engine on a pristine copy at the same path and retain both order digests. Require matching initial enumeration and every original path, hash and mtime. Preserve strict post-run ordering for all full-roster comparisons.

RF-250 in review at be5da7c. A script reviewer approved the acquisition, input, comparison and ordering checks at f63e554 after replaying the earlier transcripts. The separate results review covers the full 47 command pairs, fresh and cached calls, differing transcripts and the independent timestamp diagnostic. Keep application code pinned during comparison.

RF-250 and RF-251 integrated at 763b443. The results reviewer independently checked 94 measurements, 34 derived rows, the 13 raw differences and the default mismatch at be5da7c. RF-251 gained an integration dependency on the RF-250 generator when the platform test expanded to 1,024 notes. It merged second. Branch checks used the exact combined tree in a clean checkout (no source or fixture differences).

- `tools/check` passed 143 portable cases, 191 native cases, 21 properties × 1,000 seeds, EveryState safe and unsafe checks, crashes, plugin controls and copied v15 import. `tools/check-compat` and `tools/check-session` still matched the 45 IDs, 112 original ordered rows and 15 additional warm rows.
- The [scale study](../scale.md) failed exact parity. Five full-registry inputs matched 201/214 raw rows, 24/25 default rows and all 5,926 semantic and calendar vectors. Each input had a different raw stream and at least one different label group. A separate 201-note probe reproduced two bridge changes. The clean 4,096-note rerun and 10,000-note density case both matched all three output rows per vault but stored different vector histories. `tools/scale-compare` correctly returned 1. The 4,096-note full run was slower both cold and on repeat. The 1,024-note first-invocation medians were effectively tied.
- The CLI parser and database negative controls passed. Regenerating the deltas reproduced the published CSV byte for byte. All 101 relative links in the reviewed guides resolved. Both `benchmarks/portability/check` and `check-peer` passed again on the combined tree. AArch64 used QEMU user mode and the additional native build used x86-64 musl. The peer was a separate x86-64 glibc program. See [coverage limits](../portability.md).
- The product code is unchanged. RF-260 through RF-267 track outstanding work. No general performance, portability or arbitrary-provider claim has been closed by this study.

RF-250 documentation follow-up from 77130f5. Added [comparative benchmarks](../../README.md#benchmarks-against-geistfabrik) to the README. Recomputed the five rows from the archived samples and output comparisons, checked the small-vault speed range and verified the separate 10,000-note density result. The regenerated scale deltas matched the published CSV byte for byte. No new timings were taken.

The rendered table and all 36 local README links passed verification. Offline `tools/check` passed 143 VM tests, 191 native tests, 21 properties with 1,000 seeds each, the EveryState checks and the copied v15 import. `tools/check-compat` and `tools/check-session` matched all 112 original rows and 15 additional warm rows. The larger-vault differences remain open.

RF-250 follow-up from 12efe50. Added a reusable [porting guide](../../Porting_lessons.md) and linked it from the README. Read the Blood 0.0.29 skill shipped at `share/skill/SKILL.md` before the repair campaign. Checked the reference corpus inventory and the source of each historical comparison.

RF-268 claimed by coordinator from 22cebf7 on main. Own CLI orchestration, journal, settings, release checks and adversarial fixtures. First check-in on a failing probe or within 30 minutes. RF-269 and RF-270 track upstream corpus replay and final qualification.

RF-261 claimed by groups from b4a375f on rf/261-groups. Own cluster*.blood, clusters.blood, docs/clusters.md and cluster tests. Check in at first green example or 30 minutes.

RF-264 claimed by speed from c65ba93 on rf/264-speed. Own encoder*.blood, minilm*.blood, semantic_math.blood, semantic.blood and inference tests. Check in at first green example or 30 minutes.

RF-260 claimed by words from ed38a9a on rf/260-words. Own burst*.blood, lexical*.blood, related tests and docs/burst.md. Check in at first green example or 30 minutes.

RF-262, RF-263, RF-265 and RF-269 claimed by coordinator from 554f20c on main. Own time_notes, candidate ordering, graph preview history, metadata payload admission and upstream corpus staging and replay. Check in on the first green probe or in 30 minutes. RF-264 also owns semantic_geists.blood and semantic_geists_tests.blood for scoring work. No other worker writes the CLI or those areas.

RF-269 checkpoint. Verified the 10,000 upstream Markdown files at Zettelkasten-Method/10000-markdown-files 40c11a4 against the published SHA-256 inventory d361aa39… and 46,635,807-byte size. Keep the README outside the note root. Separate measurements of live commands from archived reference results.

RF-260 review at ff55b66, RF-261 review at 3388b42 and RF-264 first candidate at a4d3645. Build the combined tree and independently replay before marking any task complete. RF-260 also owns docs/lexical.md. RF-261 owns storage/clusters.blood and its tests. RF-264 retains encoder and scoring changes. The three red RF-268 cases failed under native execution on 4a3457b. The upstream snapshot generator matched all four published manifest digests (32 weeks each for smoke, standard and large, and 24 Mara months). This verifies inputs only.

RF-260 and RF-261 completed. [Qualification receipts](../../benchmarks/qualification/README.md) include the old failures, all five replayed vaults, cold and cached controls at 128 notes and the detached 10,000-document comparison. The 37,616 initial term discrepancies were invisible in an empty suggestion list. One reader held a lock during a live writer's run. Discard the failed attempts and keep analysts on separate closed copies.

RF-262 and RF-263 in review. Both timestamp controls and the positive 201-note comparison passed. The weekly smoke case caught an additional creation-time bug. After preserving midnight versus noon, the 32-week sequence matched 448/448 calls. The two-day graph check saved 128 matching vectors per day. RF-265 checked the exact serialized limit and one byte beyond it with an independently built peer.

RF-268 follow-up. The independent review found a missing-note request could publish a temporary deletion before rejecting the lookup. Confirmed a restored file was marked changed. Added a pre-publication check, source-fingerprint guard for facts, atomic reading of the two history windows and observation of edits during ordinary syncs. RF-271 was assigned to groups from 51d28c2 for storage/sync.blood, time_notes.blood, associated tests and the necessary publication and semantic hooks.

RF-269 in progress. Both Mara modes passed 24 months. The 32-week trigram capture predates the reference's lifecycle changes. Preserve mismatches and repeat the comparison against an independently generated report from the pinned source. RF-264 introduced a separate x86-64-v4 opt-in candidate. Verify speed under isolation with equal outputs before updating claims.

RF-272 claimed by words from 1f174e2 on rf/272-words. Own lexical date selection, new-file evidence, tests and docs. RF-271 shares public date helper functions. RF-262, RF-263 and RF-265 met their individual acceptance checks. RF-266 remains independent of the x86-64 host checks. The current-reference tool runs only the external project's own benchmark against snapshot objects exported by the Blood generator.

Integration fd9663c includes the RF-271 and RF-272 date and observation repairs. Freeze a separate checkout for the final Blood check, lint and full local qualification. Confirmed the installed upstream environment resolves the pinned checkout. The optional reference script explicitly selects that source root for subsequent runs. Temporal comparison requires the production executor, checks semantic work was enabled where advertised and verifies the duplicated dated-cohort result agrees with its executor record.

RF-271 and RF-272 passed on the integrated fd9663c checkout. The full suite passed 170 VM tests, 224 native tests, the 22-property sweep with 1,000 seeds and three EveryState negative controls. RF-269 historical temporal replay at 481d359 matched 924/924 calls, 1,565 rows across the two 32-week profiles and the independently reported large two-week prefix. Separately the archived 32-week lexical run yielded only nine exact empty matches. Preserve the candidate hash inventory at b781982 before reading the new reference report.

RF-269 current comparison. The unmodified benchmark in GeistFabrik ca5ffd26 successfully processed 32 verified large snapshots with its production executor. On the same RoteFabrik output sealed in b781982, 64/64 calls and 165/165 rows matched, including nine shared empty calls. The 883 MiB raw report exceeds Node's maximum single string length. Keep the original, hash it and reduce with jq to the full executor records before comparison. RF-268 observation and missing-target guards passed on the portable and AVX-512 CLIs.

RF-268 complete. RF-266 is blocked on native hardware and operating systems outside this Linux x86-64 environment. RF-270 inherits that blocker. RF-267 will require three complete paired observations each at 4,096 and 5,001 notes. The independent reviewer requested recording closed file sizes, checking RoteFabrik diagnostics even after a successful exit and covering all phases in each pair.

RF-273 claimed by groups from 54c4f4b on rf/273-pivots. Own the ordering regression and cross-vault comparisons, with speed investigating the encoder separately. Check in on the four-note distance inversion. The rejected global v4 run lost one of 99 groups on 4,096 notes, and three of 98 at 5,001. The mixed-target build at 9c83088 passed the three-way fresh database test, all five retained scale comparisons and the standalone checks. The separate portable 5,001 run also missed those same three groups. Never change the pinned sort order or loosen tolerance to close this task.

RF-274 claimed by coordinator on main from 54c4f4b. Own storage/lexical.blood, the observation loop and stress checks. The independent GeistFabrik invocation on 10,000 original files exited successfully with one healthy abstention. Repeating the earlier RoteFabrik check on the integrated 9c83088 build exposed a database error on the second process after a successful init. Diagnose on a private scratch copy before accepting RF-269.

RF-274 diagnosis. A small Blood probe read 10,000 fingerprints, creation times and projections before the all-notes join failed with bsqlite.Error.ResourceLimit. The 346,069,400 bytes of lexical payloads alone exceed the locked bsqlite version's 134,217,728-byte retained query limit. The earlier init had not populated this cache. Keep the locked sync snapshot, sort indices by note path and read one payload at a time. A keyed-read prototype reopened the broken copy, produced the expected abstention without diagnostics and passed the virtual-section regression. Repeat from a clean vault and compare all terms.

RF-273 cache controls. The original vector-cache replay is now explicit via --legacy-cache, with a post-run byte and signature check on every old vector. The default replay removes managed state from the new scratch vault before initialization, preserving the original snapshots outside the input. Reprocessed the 9c83088 legacy captures with the new verifier. The receipt reproduced byte for byte.

RF-274 passed at 61f1c4f. The post-invocation reference database, fresh RoteFabrik index and two additional CLI processes reproduced the committed terms-stored.json byte for byte. Both RoteFabrik commands exited successfully with exactly the expected empty preview and no diagnostics. The reviewer identified the existing path sort at the sync boundary. Removed the duplicate sort in e0db6e1. The keyed virtual-section test passed again. The later encoder also changes phrase calculations, so ae1635e includes the semantic signature in the layout key and keeps past observations intact. RF-269 is back in review pending the live 32-week lexical replay.

RF-269 complete on the tested configurations. Replaying the entire 10,000-note lexical history with the keyed reader against the live projection returned 64/64 matching calls and 165/165 rows. RF-273 review on 5344ba5. The negative control d74a915 caught the reversed 5,001 comparison. The reference-order reductions of 5685575 passed all four sensitive inequalities in the independent check, then all 10,761 assignments including noise across 128, 512, 1,024, 4,096 and 5,001 notes. The first proposed reduction without the attention correction lost one 4,096-note membership. All subsequent release comparisons must start with fresh vectors.

RF-266 evidence update at 5344ba5. Repeated both additional Linux ABI matrices with the x86-64 host peer. Each also matched six ranked neighbours and 1,152 components on a real model with byte-identical warm results when the model directory was unavailable. Native ARM and additional operating systems are still unavailable here.

RF-273 fresh replay passed all five retained comparisons with no candidate database present at initialization. Candidate binary 6e10da9b matched 214/214 raw, 25/25 selected and 162/162 label groups. A temporary migration test also rejected the older encoder as a bitwise match and accepted an upgrade of five entries while preserving the prior day. Initial qualification used a similarly named snapshot with a date but zero saved rows. The import test failed correctly. The recorded input with SHA-256 18ee432a9d757be4d64d879fc62e3ebae71faa5121ff7d36c6f8704e37d51c12 passed, as did all 171 VM tests, 226 native tests and the 22 properties with 1,000 seeds.

RF-273 complete on 5344ba5. Fresh portable and mixed-target release builds passed the three-way comparison and cache migration test. The new portable probe independently passed all four pivot comparisons and five partition digests. Both 24-month histories and all weekly profiles passed check-summary.cjs on this commit. That includes the newly captured 32-week large lexical output, and only the two weeks present in the independent 10,000-note semantic archive. The separate physical corpus reopen also reproduced all 10,141,507 term counts. See benchmarks/qualification/minilm-v2 for the receipts and exact build digests.

RF-264 accepted. The 5344ba5 guarded build matched the full output and stored-state checks at 4,096 notes in three paired runs. First-use medians were 61.012 s for GeistFabrik and 49.437 s for RoteFabrik. Repeat medians were 15.663 s and 1.772 s. RF-267 claimed by coordinator on main at 20ad8d7 for review and publication of the complete six paired blocks with benchmarks/qualification/check-pairs.cjs, supporting data and README. Require all six comparisons to agree, a complete process inventory and independent verification.

The new portable release finished tools/qualify on 5344ba5. The three EveryState weakened models and mutated trace failed as intended. The independent compiled peer also accepted a 4,194,304-byte request and rejected a 4,194,305-byte request. A separate blood lint run exited 1 with 20 warnings (11 unwired exports, seven catch-all handlers, one conditional assertion and one clone in a loop) plus 45 suggestions. Preserve these as maintenance findings. No lint configuration or test thresholds were relaxed.

RF-267 complete, 5f965d0. All six full paired blocks passed, including the 99 and 98 stored label groups. All 60 timed subprocesses exited zero. The outer measurement command returned 1 after writing the three tables. Repeating the complete postprocessing section on unchanged closed blocks exited zero and produced byte-identical samples, evidence and deltas. An independent reviewer matched original timer records, statuses, transcripts, binary and model identities, diagnoses and database sizes. No observation was dropped. The unexplained outer status is recorded in the report. check-pairs.cjs also rejects the earlier global build.

On the guarded CPU build each of the 30 paired phases used less elapsed time and peak RSS. Median first invocation improved 19.0% and 27.5%, repeat improved 88.7% and 92.6%, and the databases grew 11.2% and 11.6%. RF-266 and its dependent RF-270 remain blocked on native targets. No release-wide portability claim follows from the two Linux ABI checks.

RF-275 to RF-277 claimed from 2c36eb3. The wrapper reviewer owns exit propagation and its fault-injection tests in rf/275-status, the artifact reviewer owns check-pairs.cjs and mutation tests in rf/276-artifacts. Coordinator owns the CLI, scale-run, scale-compare, paired and release evidence. Independent registry reviewer checks coverage. First checkpoints are a non-benchmark exit reproducer, a corrupted report accepted by the previous gate and the missing generator and filtered-output checks. Do not relax the 10,000-note discovery order requirement or alter historical ratios.

RF-275, RF-276 and RF-277 integrated at 9097a8b. The adversarial reviewers reproduced the login-shell status overwrite and the independent loss of an empty failed comparison. The new direct-child receipt passed the logout, signal, exit, collision and launch controls. All 18 paired fault scenarios passed. The independent artifact checker rejected 40 damaged reports including four further counterexamples from a fresh reviewer. Rechecking all six closed historical pairs reproduced the committed evidence and medians byte for byte. The old captures lack per-generator receipts and unsampled filtered output.

RF-277 added explicit completion diagnostics behind RF_AUDIT_GEISTS=1, per-phase discovery checks, a full filtered preview and an untimed explanation after a closed database copy. Registry tests rejected 26 mutations. The first 128-note development run returned 2 after the running script was edited. We discarded its timings and repeated on a new directory with the script fixed in place. The repeat exited 0, verified all 45 identities (17 producers, 28 abstentions), 38 raw rows, 26 filtered rows, five selections and three isolated graph results. tools/check passed 171 VM tests, 226 native tests, 22 properties with 1,000 seeds each, the v15 import and integration checks. The guarded build also passed check-compat, check-session and check-adversarial.

RF-278 claimed from 9097a8b by coordinator on main for benchmarks/qualification/large, documentation and verification. Next check-in at the first complete 10,000-note comparison. The artifact reviewer is also extending RF-276 on rf/276-artifacts with a separate read-only check-preview.cjs on copies after timing.

RF-278 first run on 5b384c5 stopped with a recorded direct exit 1. The two 10,000-note copies made by cp -a had different enumeration hashes (68ee0d7e and 5279fd9e). All six reference phases finished but there was no candidate timing or valid pair. No speed estimate uses that run. Five independent numeric-order creations with the same empty .obsidian directory produced the same enumeration (749eaf95) before and after adding either managed directory. Require both regenerated inputs to pass the same SHA-256 manifest and order comparison before starting either timer. All 19 wrapper controls including missing GF_CHECKOUT passed. The separate closed-state audit rejected 10 corruptions on disposable copies of the completed 128-note smoke run.

RF-279 and RF-280 claimed from 49056d9. A second review of the original aborted run found that raw directory iteration agreed on every Markdown file. GNU find alone differed, at 6,566 positions. Our original interpretation overstated what the manifest measured. The registry reviewer owns calendar_order.blood and its nested-vault regression in rf/279-nested. The coordinator owns a separate direct traversal check and documentation. Compare first on the reference and the measured build after the timed processes exit. No concurrent builds or changes to the timed executable.

RF-281 claimed from 12d46b3 on main after the first valid 10,000-note pair failed. All 95 ordered outputs (including the repeat) matched, all 45 generators completed, and all 10,000 embeddings and calendar vectors passed their checks. The 288/290 stored label comparison detected two reference members classified as noise by RF, Field 04555 and Field 09586. The other paths agreed. Investigate the mutual-reachability ties and encoder reduction order independently on closed copies. Retain all timings as diagnostic pending resolution. A run with a valid mismatch must still fail. RF-282 requires corrected behavior and measured data on the same workload.

RF-278 complete on 49056d9. All three alternating pairs failed on the same two notes, with 95/95 output rows agreeing in each block. Direct status and independent verifier both returned 1. Preserve the results in benchmarks/qualification/large-v2. RF-280's directory check confirmed all ten actual ordered creation citations on every run. The stored-state reviewer independently matched all three closed reports and process receipts.

RF-279 integrated in 12d46b3's follow-up work. The six-note reproducer matched GeistFabrik on CPython 3.12.14, failed on the measured build (first child before second sibling), then passed on a fresh development build with the sibling groups fixed. It is now part of tools/check.

RF-281 implementation checkpoint at dbde446. All 9,999 tree endpoints agreed. A reversed comparison of two different edge lengths moved a sort partition from 334 to 335, changing two equal-distance decisions. The initial layer inputs and projections of Field 01003 matched the reference exactly through the first intermediate affine projection. The first difference was at GELU. Three reviewers isolated the activation, attention and layer normalization with independent CPU probes. Welford normalization already agreed on 786,432 scalar outputs. The oneDNN-compatible scalar GELU matched 393,216 binary32 inputs and the adjusted pooling, activation and batch widths matched 21,888/21,888 held-out components across 57 notes. The four earlier pivot comparisons and the new one all had the right sign. A separate 65-token attention tail led to the singleton correction. The new cache signature invalidates v1 and v2 entries. The check against real upstream CLI databases is still required before accepting the change.

RF-279, RF-280 and RF-281 accepted at dbde446. The nested test passed on the reference and final guarded CLI. The adjusted release matched all 5,926 semantic vectors in the five-input replay with zero maximum error, all 162 label groups, and 100% of raw and selected rows. The separate 5,001 and 10,000 comparisons matched every cached semantic vector bit for bit, all 98 and 290 stored groups and all 4,072 and 7,599 assigned paths. The portable partition probe passed all five independent populations. The three-way build check and v2 cache migration kept the historical vectors intact. See benchmarks/qualification/minilm-v3. The local qualification run has passed 176 VM tests, 231 native tests and 22 properties with 1,000 seeds each.

RF-282 claimed on main from 3551bd6. Coordinator owns benchmarks/qualification/large, final checks, README, guidance and the roadmap. Use binary 6625c7e2 after the upstream and integration checks have finished. Retain all measurements and require all three database comparisons, the direct status receipt, independent timer and registry checks and closed preview checks.

RF-282 verification checkpoint. tools/qualify exited 0 with the official v15 import, the mutated EveryState controls, independent peer boundary tests, 21 matched model fixtures, 210 rank comparisons and no threshold changes. The new CLI and probe completed all six upstream histories, 1,180/1,180 comparisons including 48 saved read-backs. Re-encoded all five cluster populations separately. All matched their independent assignment digests. Started a clean three-pair run on the otherwise idle host using the published guarded CLI digest and the same reference commit.

RF-282 accepted on the guarded dbde446 executable, runner 6dabc0e and independent report checks at c1bdbea. The direct child exited 0 in 2,108.741 seconds. Independent reviewers checked all 36 timed records against the timer files, three comparison exits, aggregate evidence and all build hashes. On each of three alternating pairs the reference and candidate agreed on the outcomes of all 45 generators (24 produced output and 21 were healthy empty), 95 ordered rows, 290 stored label groups and 7,599 assigned paths. The closed database checks matched 286,646 path-term counts, 10,000 bit-identical cached semantic vectors and every calendar triple per pair. All 18 timed phase comparisons showed lower elapsed time and peak RSS. Median first invocation used 39.0% less time and repeat was 11.07× faster. Main database files grew 10.7%. See benchmarks/qualification/large for raw samples, installed reference package versions, paired receipt, preview checks and scope. The earlier large-v2 comparison still exits 1 with three database mismatches.

The final adversarial pass found a standalone checker that accepted the same false counts in every block. The first new control reproduced the false acceptance. We pinned the measured reference inventory, stage counts and assignment totals. A separate reconstruction on reference vectors distinguished groups of six and 72 notes with the same saved label. The full RoteFabrik layout matched the reconstructed assignment digest in the six closed snapshots. The independent SQL projection in docs/clusters.md matched on all three GeistFabrik copies. The new collector rechecked the raw measurements without changing the samples, aggregate evidence, receipt, build hashes or timings. Controls passed for 19 wrapper scenarios, 45 damaged reports, 26 generator mutations, 12 preview corruptions and 13 altered publication records. The slower valid control survived. Native cross-platform qualification remains open under RF-266 and RF-270.

RF-283 claimed from 83ba680 on main. Coordinator owns the porting guide and links from the README, plan, log and global-v4 report. Check in after validating the worked example against the archived measurements and checking each renamed link.

RF-283 ready for review at 110dfe5. The example in the guide rejected all three old database mismatches, accepted the corrected evidence and caught 13 altered publication records and 45 damaged reports. All four links to the guide now use its new path, including the link to the numerical investigation.

RF-283 accepted. An independent reviewer verified the rename, the guide's 50 local references and the runnable example at 110dfe5. Checked 163 local references across the changed documents, including 31 section anchors. No tracked links use the old path. The local tools/check suite passed with Blood 0.0.29, including 176 VM cases, 231 native cases, 22 seeded properties and the integration checks.

RF-284 through RF-286 claimed at 097377b. The calendar worker owns the Blood calendar, its call sites and boundary tests in rf/284-calendar. The coordinator owns reference captures, reported measurements, documentation, and verifies journal and attempt safeguards. Independent workers fix the original's journal and timeout handling from ca5ffd26. Next check-in after the first regression cases.

RF-284 accepted. Regenerated calendar, combined sessions and two-day history with the corrected GeistFabrik 03ead346. Only creation-burst order changed. All three offline vaults matched 66 raw and 30 selected rows including warm repeats. Both histories matched 31 rows. The two live CLIs matched six nested references in each creation order and the 100, 101 and 102 boundaries on 404 notes each. The isolated malformed-reference control still fails as intended.

RF-285 accepted. The original now disarms deadlines before host success handling and scopes journal cleanup to a generation under the database lock. A second process-death case on 03ead346 revealed loss of a hand edit when the pending write had the same suggestions. GeistFabrik 82fd3db records the generation with the rows. RoteFabrik already did so. Enhanced its crash probe to exercise same-row forced rewrites before and after commit. tools/check passed 177 VM tests, 232 native tests, 22 seeded properties and the model and process checks. The extended tools/check-journal also passed.

RF-286 checkpoint. GeistFabrik 5466be6 passed the selected local unit and integration tests, including the optional vector backend and a separate missing-backend run. RoteFabrik passed the extra fixtures, fresh v15 import and idempotent retry, model probes, pipeline, peer controls and the release CLI checks. An initial import test correctly rejected an empty preview database. The replacement was written by the reference and independently checked against the five pinned Mara texts. Added a three-pair audited profile at each of five sizes, with an alternating start order, independent population checks, raw measurements and a verifier for the published tables. The wrapper controls, archived evidence and 128-note live preflight passed before measurement.

RF-286 accepted. GeistFabrik 5466be6 and the guarded RoteFabrik release built from 76edd58 completed 15 full-registry pairs across five generated sizes. The runner at 883e9b9 recorded a direct exit of zero. Independent replays checked 180 timings, 30 closed database sizes, 35 summary rows, 675 generator outcomes per engine and all 1,353 ordered results. All pairs matched. RoteFabrik used less time, CPU and peak RSS in all 90 phase comparisons and more storage in every pair. Only 25 distinct IDs produced on these vaults. The 166-note upstream narrative check separately matched 36 raw, 36 filtered and ten selected rows including the repeat. See [the measurements and scope](../../benchmarks/qualification/matrix/README.md).

RF-287 through RF-290 claimed at bc83187. The calendar worker owns lexical gating and the pause regression in rf/287-lexical. The host worker owns admission and settlement in rf/288-probe. The reporting worker owns history queries and formatting in rf/289-stats. The coordinator owns the CLI, integration, direct comparison, README and lessons. Each worker starts with a failing example and reports the first verified change or obstacle. The next check-in is within 30 minutes. All use Blood 0.0.29 and its bundled share/skill/SKILL.md, and compare against GeistFabrik 5466be6.

RF-287 97cc2b5, RF-288 f9ea98d and RF-289 e4b0e86 are in integration review. The reporting worker checked RF-288. The host worker checked RF-287 and RF-289 and identified a graph discrepancy. RF-292 is assigned to the host worker at e4b0e86 on rf/292-graph for the stats-specific graph and tests. RF-293 is assigned at 933615a on rf/291-feature-pair to the calendar worker for tools/check-feature-pair and its verifier. The next checkpoint is the first integrated run of the six public commands. The coordinator retains RF-291 for the combined evidence and documentation.

RF-287 through RF-289 accepted on the integrated tree. RF-287 matched four two-generator comparisons in both orders, including all 16 references. The pause, restart and resume test preserved the observation baseline. RF-288 recovered each of the three external peers only after a successful diagnostic. The process trace matched the five observations of Attempt. RF-289 matched the copied Mara day, its five suggestions from three generators, vector-only sessions, date ranges, imported history and corrupt payload tests.

RF-290 and RF-292 reached review at 8134667 including 906fae7 and 8f56035. The reviewers reproduced a root-title collision and a paused registry incorrectly writing an empty journal. The fixes retain ambiguous matches and preserve journal contents while refreshing supplied vectors. The repeated grammar test failed even after fixing the random stream. Reusing the session's sampled pool fixed the remaining note differences. The integrated local gate passed 190 VM tests, 250 native tests, the 22 property tests with seeds 0 through 999, EveryState controls and CLI checks. RF-293 c5c4d2d and b068f61 added differential checks including ordered post-write survivors. A review caught a missing check for journal date and mode. The runner now checks the complete file against each expected format.

RF-290, RF-292 and RF-293 accepted. RoteFabrik 8134667 and GeistFabrik 5466be6 passed all 29 command pairs on independent vault copies, including the one expected failure. The comparison checked 107 ordered outputs, all 45 individual test outcomes and validation records, 24 similarity labels and both complete journal formats. After the write, novelty removed 11 of 21 rows. Both programs returned the same surviving ten. The independent controls rejected all 11 corruptions and restored the original outcome. See [feature evidence](../../benchmarks/qualification/features/README.md).

RF-291 claimed at f1ac374 by the coordinator for the combined release evidence and links. The standard release matched the original first pair at 128, 1,024, 4,096, 5,001 and 10,000 notes. The replay checked 451 positions, all 20,249 indexed note instances and 15,796 stored label assignments. The additional partition comparison uses the archived RoteFabrik output because GeistFabrik stored labels only. Its 10,000-note snapshot has 291 groups with 290 unique labels. The original 12 preview controls still fail as intended.

RF-291 accepted on Linux x86-64. The release binary from the README build matched the feature-test executable byte for byte. The recorded CLI, two-day session, calendar boundary pairs, diagnostic recovery, saved evidence, lexical resume, clock, metadata, text, inference, search, clustering, semantic, pipeline, platform and independent compiled-peer checks passed. Blood lint still reports 18 warnings, all present among the 20 at bc83187. These concern unused public entry points, silent catches, a conditional test assertion and a clone inside a loop. The controlled peer recovery fix removed two warnings.

The README now leads with a reproduced suggestion. The documentation check runs both examples, compares the quotation and checks the matrix counts and numbers. Three new 128-note audited pairs ran on CPUs 0–3 after the other tests finished, using the guarded release of 8134667 and GeistFabrik 5466be6. Median first preview was 10.811 s versus 2.908 s, repeat 8.912 s versus 0.059 s, reference first. The port used 5.4% more database space. The 10,000-note timings remain pinned to 76edd58. See the [command, scale and timing results](../../benchmarks/qualification/features/README.md). RF-266 and RF-270 still need native platform evidence.

RF-294 through RF-297 claimed at 2635edd on rf/294-layout. The coordinator owns the five-size report, file moves, scripts, documentation and release checklist. The reporting worker owns only benchmarks/qualification/footprint.cjs and its regression checks on rf/297-accounting. Check in at the source move and after the 15-pair run. Keep the timing checkout and pinned binaries separate from edits.

RF-295 and RF-297 review at 8c350ba and cfe581f, integrated at 3f3e8b9. The repository root went from 178 tracked entries to 16 including community files. Source moves preserved the 179 moved Blood files after accounting for extracted tests, two standalone probes, empty lines and fixture paths. The 184 non-README fixture files are byte-identical. The review identified two missing checks. In 9cc55e8 the standalone RF/1 package runs its sibling test and the footprint controls cover extraction of embedded tests. CLI accounting now finds nine shipped modules at 2635edd. The old 76edd58 report still reproduces exactly.

RF-296 review at 7aa8a47. The walkthrough now starts with Mara's note and asks the reader to use a copy of their own vault. The review led to e76fdf0 and checks of the rendered links, statistics and the standalone density test. All 682 local documentation links currently resolve. The five-size timing process runs separately on 2635edd. Wait for it to finish before running the combined native suite or exercising the walkthrough.

RF-298 claimed by the coordinator at 809a3c3 on rf/294-layout. Own toolchain pin, lock, build guidance and qualification of the updated compiler. Blood 0.0.30 supersedes the 0.0.29 benchmark in progress. Stopped the old runner with SIGTERM after eight completed pairs. Exclude that partial run from all timings. Restart RF-294 from the first pair using the updated workspace and check the four executables, source pins and dependency versions.

RF-298 candidate 7e416fe pins Blood 0.0.30 (compiler b47e811c) and locks bsqlite and yaml at c28f0905. Both dependency content hashes are unchanged. The upgrade changed the compiler and the four executable hashes. The rebuilt standard CLI and guarded benchmark CLI passed the sample and session walkthroughs. Source-only guidance and report changes after 7e416fe do not change these binaries.

The local qualification ran 190 VM and 250 native tests and 22 properties over 1,000 seeds each. It passed the EveryState checks, independent peer unit and integration tests, recorded sessions, v15 import, recovery, settings, history, adversarial cases, semantic comparisons and targeted tests for the moved files. The independent CLI run matched 29 command pairs and 107 ordered positions. Eleven deliberately damaged command cases failed as expected. A separate read-only extraction worked from an unrelated directory and detected missing assets. The ordinary build needs x86-64-v3 and glibc 2.38. Blood lint exits 1 with 18 existing warnings. After omitting paths and locations, the diagnostic messages match the pre-move baseline exactly.

RF-294 review at 57d6d96. After other jobs stopped, 15 fresh pairs at five sizes took 3,886.251 seconds with the guarded 7e416fe binary and GeistFabrik 5466be6. The run and all comparisons exited zero. All 1,353 ordered positions matched. RoteFabrik was faster and used less CPU and peak RSS in 90 of 90 measured comparisons. Closed databases were 5.4% to 8.6% larger. Rebuilt the metrics and deltas from raw samples and rejected 19 corrupted versions of the evidence. The [report](../../benchmarks/qualification/matrix-7e416fe/README.md) records conditions and limits.

RF-294 through RF-298 accepted on main after integrating aef2dbe. An independent reviewer recomputed the 35 timing rows and 90 phase comparisons from the 180 process records. A second reviewer checked the links and corrected the CPU requirement and generated topic count. Both standard and guarded builds reproduced the README. The integrated checkout passed tools/check, tools/build, tools/check-readme and tools/check-compat. All four standard executable hashes and three grammar hashes matched the tested worktree. The [release checklist](../release-0.0.1.md) separates this result from qualification of a versioned distribution. RF-266 and RF-270 remain open.

RF-299 through RF-302 claimed from 0d7a60e. History owns src/history and verification/journal_probe.blood on rf/299-history. Exports owns burst, lexical, network, rng and tracery on rf/300-exports. Recovery owns the plugin, sync and storage tests on rf/301-recovery. Coordinator owns version, build, corpus qualification, documentation and integration on main. Check in at the lint rerun and after replaying the staged candidate.

RF-299 through RF-302 entered review at 0bc1fe3. The coordinator integrated dd4c6fb (journal and import), 0b1300a (specific plugin, lock and storage errors) and 08764ee (export visibility, network copies and three-process lexical checks) and reran lint. The 18 warnings fell to zero without suppressions. Blood 0.0.30 separately reports 34 advice items. Independent reviewers checked the production lookup, lexical recovery, negative tests and package contents. The first package exposed a read-only scratch-copy failure. We fixed permissions on disposable copies, restricted temporal snapshots to explicitly designated benchmark vaults and rebuilt before replay. Results and release documentation are on rf/302-evidence while main stays at the measured commit.

RF-299 through RF-302 passed integrated verification. The original 0bc1fe3 package and licensed rebuild from 8ea8f85 used Blood 0.0.30 and Clang 19.1.7 on Linux x86-64-v3. All four executable hashes, all three grammars and third-party notices matched. Only the license, build identity and README changed. Both read-only extractions passed relocation, explicit plugin, missing-asset, journal and source preservation checks. The owner chose MIT for RoteFabrik’s original work. See the [release checklist](../release-0.0.1.md) for the licensed archive checksum and remaining approvals.

Each checkout passed tools/qualify, including tools/check (190 VM and 250 native cases and 22 properties with 1,000 trials apiece), the model checks and EveryState traces. We also ran tools/check-import with the closed v15 snapshot, tools/check-lexical, tools/check-sync, tools/check-features, tools/check-readme, blood check and blood lint. The three-way encoder control matched all 1,920 components. Repeating tools/check-candidate on each extraction gave identical [six-profile summaries](../../benchmarks/qualification/matrix-0bc1fe3/README.md#six-corpus-profiles). Each run passed 1,180 comparisons including 48 saved-session readbacks. Negative checks rejected a different source revision, modified build metadata and eight damaged profile summaries.

Both packages matched 29 live pairs and 107 ordered positions against GeistFabrik 5466be6. All 11 command controls were rejected. The [measured study](../../benchmarks/qualification/matrix-0bc1fe3/README.md) ran before the MIT repack. A reviewer recomputed all 35 rows from 180 timed processes. Each of 15 pairs passed registry, index and output checks. The receipt verifier rejected 19 corruptions. We corrected the source inventory to count the guarded and ordinary CLI targets once. The older study still regenerates unchanged.

The swarm also reproduced a [GeistFabrik journal rollback defect](../../Porting_lessons.md#test-exceptions-at-the-same-boundaries-as-crashes) in six post-publication exception cases. Four controls before publication preserved state. These are separate from corpus parity. No tag, release or upstream edit was made. RF-266 and RF-270 remain blocked.

Final review of cf3694d and 3eed8db corrected the weekly count to 14 comparisons across 13 generators, retained separate live results and rejected empty, malformed or misnamed archive checksums. The integrated tools/check passed. Its preview step left development executables in build/. Running tools/build restored all four control hashes. Both ordinary and licensed executables reproduced the README. The extracted candidate and its archive remained unchanged.

RF-303 claimed from 712b02f by the coordinator on main. Own the dependency guide, navigation, import and release notes, roadmap and log. Independent readers are checking numerical contracts, storage and extension interfaces, and the licensed archive. Next checkpoint is the source and archive cross-check before final review.

RF-303 entered review at a234c41. The guide maps callers to source, durable keys, focused checks and a reversible package migration. Corrected the v15 guide to use the public single-transaction API. Verified the licensed archive against the repository digest, 21 installed hashes, runtime dependencies, notice files and the timed executable and grammar hashes. The scope decision and publication remain with the owner.

RF-303 completed with documentation only. Review through d5b2783 added the guarded compiler’s symbol dependency, the dense detector boundary, the extraction example and import retry rules. The [dependency map](../dependencies.md) and [release checklist](../release-0.0.1.md) distinguish future package work from approval of the Linux preview. Native ARM and additional hosts are still open in RF-266 and RF-270.

Local verification passed tools/check (190 VM and 250 native cases plus 22 seeded properties), the seven sampler tests, tools/test-avx512, the closed-copy import tests, a separate CLI import and retry, and the installed README checks. After tools/build all four ordinary executables and three grammars matched their control hashes. Blood check passed and lint still reports zero warnings and 34 advice items. Both sets of retained corpus summaries and the 15-pair study verified. The archive verification commands passed on a fresh extraction. The measured binaries were unchanged, so no new timing or six-profile run was needed.

RF-304 claimed from 6bed9eb on main. The coordinator owns Porting_lessons.md and the tracking documents. Check in at the independent review of the worked example and release guidance.

RF-304 entered review at 032b9d3. Ran the sampler example and the failed and corrected report examples from the guide. The original fixture passed. Exchanging the first two selections kept membership and length unchanged and made the position check fail.

RF-304 completed after independent review of 032b9d3 and clarification of the fixture verdict in 0df56fc. The guide covers extracting one operation, preserving caller state and cache behavior, and checking what users receive. Verified the seven sampler tests and the reordered control, the benchmark examples and the 24 versus 25 producing generators across the 15 recorded pairs. The local suite, release rebuild, README checks, AVX-512 layout controls and frozen Blood checks passed. Only documentation changed. No release was published.

RF-305 claimed by coordinator from f088af1 on `rf/305-encoder-stress`. Own `verification/encoder_stress.blood` and `tests/README.md`. The branch audit found the RF-211 stress driver in a scratch checkout only. Next check-in after replaying the repeated batch comparison on the pinned model.

RF-305 entered review at eede4d1. The native driver matched the serial encoder on all 24 rounds of nine inputs with one pool and one model. Peak RSS stayed at 183230464 bytes during this run.

RF-305 review follow-up at 0802533. Lint identified a redundant error declaration in the recovered driver. Removing it restored the prior 34 advisory messages with no new diagnostics. The frozen check and all 24 rounds passed again.

RF-305 completed at 61fa33b after independent review of eede4d1 and 0802533. All local branch tips are included in main. Detached trial merges had no unique file content. Left generated vaults and superseded drafts in their scratch checkouts.

The merged tree passed frozen check and lint (zero warnings), tools/check (190 VM tests, 250 native tests and 22 properties with 1,000 seeds each) and the README checks. The release rebuild preserved the CLI checksum. The 21 reference embeddings had zero absolute error and all 82,944 component comparisons across 24 parallel batches passed. The release CLI matched 96 ordered fixture suggestions and 31 across two full sessions. The adversarial checks passed.

RF-306 claimed by coordinator from cd7da47 on `rf/306-readme`. Own `README.md`. Next check-in after checking both examples against the recorded and installed CLI output.

RF-306 entered review at ed2c828. Ran the README examples against the licensed preview from 8ea8f85. The targeted question, default five suggestions, user preview and journal write all matched.

RF-306 completed at 6954c51 after independent review of ed2c828. The README links to the talk and shows how sampling and reader choice work. The combined tree passed the frozen check, tools/check (190 VM tests, 250 native tests and 22 properties with 1,000 seeds each) and a release rebuild. The licensed 0.0.1 preview reproduced the question, five ordered suggestions, personal vault preview and journal write in tools/check-readme.

The README demo builds a fresh index from 21 tracked files. Full qualification also needs a detached [GeistFabrik v15 history snapshot](../../tests/fixtures/import/README.md). Separately verified that all six tools/check-import tests passed with the original documented snapshot and that its checksum stayed unchanged. The CLI and statistics checks in tools/check used a later capture with the same five ordered suggestions.

RF-307 claimed by mara from 9226a80 on `rf/307-mara`. Own `tests/fixtures/import/README.md`, `docs/import.md`, `docs/testing.md`, `docs/release-0.0.1.md` and optional `tools/stage-mara-history`. Next check-in after a fresh, detached capture from the synthetic sample.

RF-308 claimed by inventory from 9226a80 on `rf/308-features`. Own `docs/features.md`, `docs/README.md` and `README.md`. Next check-in after reconciling the list with the registry and CLI.

RF-308 entered review at 8b9c348. The feature guide covers 45 unique registry IDs in seven groups. Local links and README metadata passed on the worker branch.

RF-307 entered review at 0e978aa. A new capture from the original revision passed SQLite integrity checks with 21 notes and all five ordered texts. No database or sidecars are staged.

RF-308 review follow-up at a37527e. Clarified disabled IDs and the semantic snapshots retained for a note.

RF-307 review follow-up at c46c4e3. Stage the input with a current checkout before switching revisions. Added the explicit model checksums used to verify the pinned model directory.

RF-307 and RF-308 completed together at 5a0d97e after independent review of c46c4e3 and a37527e. The RoteFabrik guide matches all 45 IDs, covers intended readers and use cases, and links to the command, configuration and extension guides.

Generated two fresh Mara v15 snapshots from the tracked notebook, including a clean source export and a destination containing a space. Both used the pinned ca5ffd26 source with the existing external dependencies. The lockfile and both model hashes checked out. A new multi-GB dependency download was not exercised. The helper rejected existing and in-tree destinations, sidecars and a changed block order. Each good snapshot had one session and five ordered suggestions from three geists. All six import tests passed with a fresh snapshot. The packaged CLI imported the other one, inserted nothing on retry and left its bytes unchanged.

The integrated tree passed the frozen check, tools/check (190 VM, 250 native and 22 properties with 1,000 seeds each), the release rebuild and README checks against the licensed archive. All 942 local documentation links and the five benchmark rows passed. No database, personal vault, model or generated journal is tracked.

RF-309 claimed by inventory from 8e54970 on `rf/309-inventory`. Own `docs/features.html`, the optional offline exporter in `tools/`, `docs/README.md` and `tests/docs.cjs`. Next check-in after comparing the offline guide with the 45 generator descriptions.

RF-310 claimed by coordinator from 8e54970 on `rf/310-film`. Own `README.md` and `docs/media/`. Next check-in after verifying the inline film and testing the rendered Markdown. Integrate with RF-309 before publication.

RF-309 in review at 1b46f6f75cba3f309b17d685782386f69c29d899. Two exports matched. The offline inventory check covered the seven groups, 45 IDs and 180 table cells. Seven altered inputs were rejected.

RF-309 passed independent review of content, offline use, registry IDs and link targets. Integrated at 7ad8a6a. The README check now has the previously missing HTML target.

RF-310 in review at 18221fe3a055b133a5cfe7a92b71cfa8605418b5 on 7ad8a6a. The original 30-second Bloodshot MP4 matches the supplied file byte for byte. GitHub's Markdown renderer kept the linked animation and reduced-motion source, the inventory and the full Speaker Deck link. The animation has 360 frames covering 30,000 ms. All 946 local links passed with RF-309 present.

RF-309 and RF-310 done on f242458 after independent review of the film, motion preference, inventory and links. The committed 1080p MP4 decoded in full. GitHub strips the video element from Markdown, so the README embeds the whole sequence as an animated WebP with a link to the original MP4 for sound. The HTML is a standalone download. Search, clear, no results and local links passed at 390 and 1,380 pixels wide. Regeneration left the file unchanged.

The integrated tree passed the frozen check, six import tests with the Mara v15 database unchanged, tools/check (190 VM, 250 native and 22 properties with 1,000 seeds each), the release rebuild and the README examples against the licensed archive. All 946 local links, seven groups, 45 geists and five benchmark rows passed. No GitHub Actions or hosting changes.

The macOS and ARM work below was done locally as RF-306 to RF-310 while the tasks above were published under the same numbers. It is renumbered here as RF-311 to RF-315, in the same order. Its commit messages and branch names, from 77d1c94 to fa30bba, keep the old numbers.

RF-311 claimed by coordinator from cd7da47 on `rf/306-macos-arm`. Own `tools/`, `benchmarks/portability/` and `docs/portability.md`. The host is an Apple M2 Ultra on macOS 27.0.1 with Apple Clang 21, Blood 0.0.30 and EveryState 0.4.14. Next check-in after the first native build and `tools/check`. RF-312 holds the full macOS qualification.

RF-311 entered review at aef7a7e. On native macOS ARM tools/check passed (190 VM tests, 249 native tests with one skip for the missing Mara v15 database, and 22 properties with 1,000 seeds each). The platform checks, semantic smoke test and five MiniLM checks also passed, with zero absolute error on the 21 reference embeddings. Only check scripts and the portability notes changed. The edited scripts have not been rerun on Linux. Next is an independent review.

RF-311 rejected at aef7a7e. The reviewer reproduced every recorded pass but found six failing checks that the portability notes omitted. The task is active again. The repair ports the scripts instead of listing them as failures. Next check-in after a native Linux run of the edited scripts.

RF-313 claimed by coordinator on `rf/308-symlink-message`, stacked on `rf/306-macos-arm`. Own `src/config/config.blood`, its tests and `src/cli/cli.blood`. The refusal itself stays. Next check-in after the focused tests.

RF-311 and RF-313 entered review together at b9d9fe5 on `rf/308-symlink-message`. tools/qualify exited 0 on macOS ARM and on Debian 13 ARM in a virtual machine, with 250 native tests and no skips. On macOS the six corpus profiles, five scale replays, the feature pair and the burst pair also passed.

RF-311 and RF-313 rejected at b9d9fe5. The portability notes missed scripts outside tools/check, and temporal-snapshot refused a symlinked vault without naming the real path. The repair at 51761fb covers every command and ports seven more scripts. The rest are listed with what they need. Both tasks stay in review for a check of the repair.

RF-311 and RF-313 accepted at 51761fb and integrated at 23141be. tools/check passed on the merged tree with 190 VM tests, 249 native tests and one skip, because that run had no Mara v15 database. Both qualify runs on the candidate had it and skipped nothing.

RF-314 entered review at a5cb2cb on `rf/309-listing-order`. The owner asked for tests of behaviour instead of implementation details. tools/check-scale-replay had required the listing order of one Linux filesystem. It now checks names, contents, timestamps and every ordered row. It passed in the ARM container at all five sizes and on tmpfs at 128 notes. It still rejects a wrong timestamp, a missing note, a changed note and a changed row. A build without path sorting fails tools/check-compat and tools/check-notes. It passes tools/check-nested, so that script is not evidence for this.

RF-312 entered review on the evidence in [the ARM results](../portability.md#native-arm-on-macos-and-linux). The same review covers whether RF-266 can close.

RF-314 accepted at a5cb2cb and integrated at 11f1ae6. The reviewer damaged saved replays in twelve ways and every one that matters was rejected. RF-312 is done. Its review found that APFS can hold the journal folder under different capitals, which lets saved sessions back in as notes. GeistFabrik does the same. It is recorded in the portability notes and tracked as RF-315.

RF-266 is done. macOS ARM and glibc Linux ARM passed the semantic, peer and recovery cases, and the untested targets are now listed. The coordinator took one additional operating system as enough, because Windows support in the pinned toolchain is experimental. RF-270 waits for the owner to choose the release scope and approve an archive.

Owner decisions on 2 January 2027. 0.0.1 will not be released until Mac support is verified. The journal folder problem goes to GeistFabrik first, filed as [issue 102](https://github.com/adewale/geist_fabrik/issues/102) after reproducing it at 5466be6. RF-315 is blocked until that is settled.

Merged origin/main at f97b9e9 as 7c64fb8. tools/check passed on macOS ARM with 190 VM tests, 250 native tests and 22 properties, and nothing skipped.

RF-316 and RF-317 claimed by coordinator from 7c64fb8 on `rf/316-macos-archive`. Own `tools/package-rc`, `tools/check-candidate`, `tools/stage-mara-history`, `benchmarks/corpora/check-candidate.cjs`, `docs/distribution*.md`, `docs/release-0.0.1.md`, `docs/portability.md` and `tests/fixtures/import/README.md`. Next check-in after a macOS archive passes the candidate checks.

RF-316 and RF-317 rejected at 4eaf3f3. The bash on macOS ignored 15 bare checks, so four packaging checks and one in the Mara capture could not fail there. The timing report also omitted that GeistFabrik used the GPU. Both were repaired, and tools/check now runs tools/check-shell.

RF-316 and RF-317 accepted at 4a9c3f7. That archive passed every candidate check on macOS 27.0.1 and the clean Mac check on 15.0 and 15.6.1. The reviewer held the release because the changelog said users could add geists and that most geists need the model. Neither is true. The text was corrected at f42ac53 and integrated at f862ab3.

An archive built with a used compiler cache had a different `rf` from the same source. Both passed the same checks. The cause was not found, because the cache had since been pruned. Packaging now starts with an empty cache, and repeated builds match.

Owner decisions on 2 January 2027. 0.0.1 is for macOS only and is not signed by Apple. Publish it once everything is fixed.

RF-270 is done. [0.0.1](https://github.com/adewale/RoteFabrik/releases/tag/v0.0.1) was published on 2 January 2027 for macOS on Apple silicon, from 377d849 tagged `v0.0.1`. The archive has SHA-256 `a4ccababda922672d33d379b38c0f6bc9325e679d134dba5c6d662193cc01c60`. Before publication it passed tools/check-candidate with 1,180 corpus comparisons, tools/qualify, the live pairs and the five scale replays, and an independent review found it fit to publish. The public download then passed tools/check-clean-mac on macOS 27.0.1 and 15.0, and the published install steps worked on 15.0 with the browser mark set by hand.

The tagged changelog omits that running geists without the model needs `--no-filter`. The release notes and main have the correction. RF-315 waits for GeistFabrik issue 102 and RF-318 for an x86-64 machine with AVX-512.

RF-318 claimed by coordinator from c7f717f on `rf/318-linux`. Build a Linux archive at the published tag 377d849 and check it on this AVX-512 host. Own release evidence, distribution guidance and the release page. Next checkpoint after the candidate checks.

RF-315 claimed by folders from c7f717f on `rf/315-folders`. Own note discovery and exclusions, related tests and folder guidance. Coordinate with GeistFabrik issue 102. Next checkpoint after reproducing the casing problem.

RF-319 claimed by metal from c7f717f on `rf/319-metal`. Own encoder, opt-in Apple GPU support, its build hooks, tests and encoder documentation. Next checkpoint after the interface and fallback tests.

RF-320 claimed by macbench from c7f717f on `rf/320-macbench`. Own the native timing runner, validation and macOS measurement documentation under benchmarks. Next checkpoint after testing both new sizes in the runner.

RF-320 runner in review at 3b167a286ceb27417fecb40cb2d3079f320a8fb7. The tests detected a previously accepted duplicate repetition. Replaying 144 earlier Mac samples preserved the published medians. Native timings require an Apple silicon host. RF-318 built the Linux package at 377d849 and passed the read-only extraction, plugin and journal checks. The longer corpus and command checks are in progress.

RF-320 returned to macbench. Review of 3b167a2 found three corrupted GeistFabrik records that still allowed speedups. Reject inconsistent filter stages, inflated generated counts and an error on stderr. Review the next candidate independently.

RF-319 in review at 32ff64a6cc401eeca85c7ea3c77169b4119af964. The Linux test caught the previously ignored switch. Three layout and batching tests passed. The Darwin ARM build emitted LLVM IR. No on-device measurements or GPU execution have been reported.

RF-320 back in review at c2a78a7c753de6e5528b2908ebbcc64e5a886eb8. Reproduced seven previously accepted corruptions on an adapted local pair. All were rejected after the fix, while the unchanged control still passed.

RF-315 in review at 382ae7a925d054f8f302b59d2f93adb9e2b2ef7a alongside GeistFabrik 9e042ad0ed07e45ef896f5fff45c7285479cd1ce. Directory identity simulations reproduced the issue before both fixes. Separate case-sensitive directories stayed distinct on Linux.

RF-319 and RF-320 passed independent review at 32ff64a and c2a78a7 and were integrated at 29847a7. The Mac checker rejected Linux and the corrupted results. Metal host code assembled for ARM64 Darwin. Native validation remains outstanding.

RF-319 and RF-320 remain blocked on native Apple silicon. The experimental implementation is opt-in. CPU execution is the default, and asking for Metal on Linux fails explicitly. A Darwin ARM object verifies the host code can assemble. It cannot establish shader compilation or numerical agreement. Run [the encoder check](../../tools/check-metal) on macOS before benchmarking the same executable in CPU and GPU modes. Use the [Mac procedure](../../benchmarks/qualification/macos-arm64/README.md#measure-the-two-missing-sizes-on-a-mac) for the published archive as well. Keep the checks separate from the existing three-size table. Report no speedup for a size with different outputs.

RF-319 and RF-320 integration at 6325126 passed `tools/check` on Linux with 193 VM tests, 253 native tests, 22 properties over seeds 0 through 999 and all three EveryState controls. Frozen lint reported no warnings. The non-Mac rejection check, registry mutations, recorded Mac samples and Markdown checks passed. The added setup step resolves the scratch directory before calling the CLI.

RF-315 passed independent review at 382ae7a and 9e042ad. [GeistFabrik PR 103](https://github.com/adewale/geist_fabrik/pull/103) merged at 23a0b96 and closed issue 102. All 2,281 selected tests have a pass across runs, including two timeout retries and an optional-dependency check. The final citation guard passed 368 focused checks.

RoteFabrik integration a1c7ad0 passed `tools/check` with 193 VM tests, 255 native tests and 22 properties over 1,000 seeds. Frozen lint reported no warnings. The CLI matched Linux directory identity, and a simulated case-insensitive lookup caught saved sessions and templates. The README example and recorded ordered outputs matched. Native APFS still needs a run. This change applies to source builds after 0.0.1. The release still needs the lowercase journal folder.

The review also noted two separate cases outside RF-315. The scanner still recognizes managed directories by exact spelling. The alias helpers stop at a wildcard character even in a literal prefix. Neither case is covered by the journal and template tests.

RF-318 in review at 637d47fca523bce2da3676515c430be0c744471e. The archive built from 377d849 passed all 1,180 corpus comparisons, 29 live pairs and 451 positions across the five scale replays. An earlier candidate’s result failed the new verification, as did missing files. The complete report and the README examples passed. Tag-level qualification and independent review precede publication.

RF-318 updated candidate 9ef56839a29734ba5a232050fd0df46936609b28 now describes the verified package independently of download availability. The upload endpoint rejected both the CLI and API requests. Tag qualification, import, lexical, sync, frozen lint and the integrated checks have all passed.

RF-318 complete. Reviewers approved 637d47f and the updated release wording at 9ef5683. The tag passed `tools/qualify` with 190 VM tests, 250 native tests and 22 properties, plus separate import, lexical, sync and frozen lint checks. The integrated tree at 7d9c2da passed `tools/check` with 193 VM tests, 255 native tests and 22 properties. The [Linux report](../../benchmarks/qualification/linux-x86_64-v3/README.md) and README examples passed against the extracted package. The archive SHA-256 is `086892d254cc2ba8877134020c39fa3a050b64356af94490f2c7ffe56a71aab4`.

RF-321 is blocked on release upload authentication. GitHub returned HTTP 401 at the upload endpoint. The original two Mac assets were unchanged. Use the verified tarball and sidecar, preserve the existing tag and Mac files, download the new assets and check the digest against the Linux report before updating the platform list.

## 0.0.2 completion and release

RF-319, RF-320, RF-321 and RF-322 claimed from 231e68ce284bd8fcc93b760e44743900519285b6 on 2 January 2027 at the owner’s request. Coordinator owns integration, shared roadmap/log, Linux publication and release records on `rf/322-release-coordination`. Metal owns encoder, Metal build hooks, encoder tests and `docs/encoder.md` on `rf/319-native-metal`. Macbench owns `benchmarks/qualification/macos-arm64/` on `rf/320-native-macbench`. Folders owns native APFS verification, focused folder fixes/tests if needed and `docs/portability.md` on `rf/322-native-apfs`. Each worktree starts at this accepted claim. No concurrent owners of files. First checkpoint: a focused native check or 30 minutes. Native benchmark collection is serialized after builds/tests to avoid contention. RF-323 gates archive preparation on integrated evidence from all four items; RF-324 gates publication on independent archive review. No changes to the existing tag or Mac assets are permitted.

Initial coordinator checks at 9f99236 passed `tools/test-ready`, `tools/check-shell`, `tools/check-fixtures`, `tools/check-readme --docs-only` (1,017 links) and the Mac runner tests under native Node 24.22.3. The detached Mara v15 database and published Mac archive were recovered from local developer storage. The macOS 15.0 VM booted with no command-line developer tools and was stopped before measurement. The original Linux archive is not present here; an isolated x86-64 emulated rebuild is attempting exact-byte recovery, not new qualification.

RF-320 preparation candidate 47febe1 preserved the old archive receipts and recorded the published tag separately. Independent extraction verified its archive digest and all 21 file hashes. Review rejected its new regression guards after in-memory mutation checks showed that substituted archive and packaged README hashes could still pass. The worker is repairing those guards; no native timing has started. RF-319 completed its first real GPU run with 30 bit-identical CPU/GPU embeddings, matching ordered suggestions and a one-row tail. RF-322 reproduced the old folder-casing failure on case-insensitive APFS and passed the current probe on both APFS variants. Both native tasks remain active pending final candidate evidence and independent review.

RF-319 entered review at immutable a1e2aa876a42239e3a6d98cc7b78f0cd1e8cbe47 and RF-322 at 8ad3fb092e491a3f54c66ad8d88eb58eaf7010dd. Fresh reviewers approved both after independently rerunning their focused native checks. The Metal review mapped backend selection, GPU completion, cache publication and saved-day transitions; device loss, post-submit faults and external-edit races remain outside the new evidence. The APFS reviewer rebuilt the old/current probes, reproduced the released CLI failure, and verified cleanup under injected probe and detach failures. No production change was needed for either task.

RF-320 repaired preparation candidate afca7986b4a9cbe31166cb8dcad2edee839b5d12 passed fresh independent review. Both previously accepted receipt substitutions now fail; all restored controls pass. This approves preparation only. Baseline `tools/qualify` on d292d8a exited zero with the real model and detached Mara v15 database under Node 24.22.3. Integration and combined-tree checks follow before any timing collection.

RF-319 integrated at 1e46e992b9a7655fe2d45af608d619726574c8ab, RF-322 at 510b431f4499418e77d6930663c813dde3daa328 and the reviewed RF-320 preparation at a5e60c86ae901b7d6757e5673826681237501bbe. `tools/check` passed after each serial integration with 193 VM tests, 257 native tests, 22 properties over seeds 0–999, all three EveryState safe/unsafe controls, process and journal traces, the real copied Mara import and the CLI/extension checks. The Mac receipt mutations passed on the combined tree. RF-319 and RF-322 are done within their documented native scope; RF-320 remains active for larger-vault measurements. No performance claim follows from these correctness checks.

RF-325 claimed from 8a908569400b88ea0747c338d326f24d19f96cf3 on `rf/325-metal-lint`, owner metal-lint, paths `src/encoder/encoder_metal_tests.blood` and focused native evidence in `docs/encoder.md` if needed. First check-in at the frozen-lint result or 30 minutes. The coordinator's explicit Apple M1/minimum-macOS-15 candidate build and strengthened Metal check both passed, but frozen lint exited 1 with two new `conditional_assert` warnings: non-Mac runs can pass the new native tests without any assertion. RF-320 is blocked until this repair is reviewed and integrated; RF-323 also depends on it. Assertions and lint thresholds must not be weakened. The benchmark candidate has not been frozen or timed.

RF-321 recovered the exact qualified Linux archive from unmodified tag 377d849 using the verified public Blood 0.0.30 Linux distribution and Debian Clang 19.1.7 under ARM-native QEMU 10.0.13 with an explicit x86 CPU. The unmodified packaging command completed in 816 seconds. Its SHA-256 exactly matches the existing receipt, `086892d254cc2ba8877134020c39fa3a050b64356af94490f2c7ffe56a71aab4`; the coordinator independently checked all 21 file hashes and byte-compared BUILD.txt and SHA256SUMS. The tarball, sidecar and reproduction evidence are preserved in developer storage outside Git. This is byte recovery, not a new qualification or timing claim. RF-321 is in review against that immutable archive digest before upload. The existing tag and Mac assets remain unchanged.

RF-325 entered review at 502e4fd20ca613c600a6acd8b981d497581e3796. The worker reproduced both lint warnings, added real non-Mac `metal_mode()` rejection/diagnostic/audit/recovery assertions and retained every Mac GPU assertion. Native Mac and native Debian 13 ARM each passed five tests plus three portable VM cases. An incorrect expected Linux error failed exactly the two repaired branches. Fresh review independently passed frozen lint with zero warnings, all Mac focused cases and the Metal lifecycle script, and inspected the retained native ARM Linux evidence. No production code, exclusions or lint policy changed. Integration checks follow; RF-320 remains blocked until those pass.

RF-325 integrated at ea4e9013e3755747589dd99b918abaa0d8eeb6f4. Combined `tools/check` passed again (193 VM, 257 native, 22 properties × 1,000 seeds, models and integration checks), and frozen lint exited zero with no warnings. RF-325 is done and RF-320 is active again. The benchmark executable was built from 8a908569400b88ea0747c338d326f24d19f96cf3 with `BLOOD_CPU=apple-m1`, deployment target 15.0 and an empty object-cache setting; its SHA-256 is `c77ac05ee8cbd115a8ce718e24742dae88ae2d09f602232b016943e00f99ef04`. It passed the strengthened Metal script and is frozen read-only with its peers and grammars. The repair changes tests only. No build or full-suite work may overlap the forthcoming timed pairs.

RF-321 is done. Fresh review approved the recovered archive before upload. The coordinator attached only the qualified Linux tarball and sidecar to v0.0.1, downloaded both and verified their exact bytes. An independent reviewer repeated unauthenticated public downloads and accepted publication: the archive is 4,828,944 bytes with the recorded digest, the 106-byte sidecar matches the receipt, and the two Mac asset records and existing tag are unchanged. Release notes now describe both downloads and retain the distinction between compatibility qualification and earlier timing evidence. No new Linux behaviour or performance claim was made.

RF-326 split from the broad RF-323 outcome and claimed from f844ca26cb5c264eac71632ea117e3a0258444c3 on `rf/326-002-preparation`, owner release-prep. Own `package.blood`, CLI version output only, README/changelog, distribution and release-checklist docs, `docs/encoder.md`, `docs/README.md`, `tests/docs.cjs`, `tools/check-clean-mac` and the optional packaged-CLI entry in `tools/check-folders`. The pre-release reader found that the clean-Mac runner records but does not assert `test-all` status and that the APFS probe alone does not verify the extracted CLI. Prepare the smallest corrections while RF-320 owns the timing slot: no builds, native tests, models, VMs, mounts or full suites until collection stops. Source/docs preparation is not publication; RF-323 still requires RF-320 and all other completion evidence. First check-in after source-only preparation or 30 minutes. Proposed binary scope is Mac 0.0.2 with CPU default and experimental opt-in Metal, retaining the separately qualified Linux 0.0.1 download; no Linux 0.0.2 artifact or new qualification may be implied.

RF-326 source-only candidate 33e8b67a58f7122fd1edba2b57d657f5bd193dc5 received conditional static approval. Package and CLI versions agree, historical receipt checks are preserved, and the clean-Mac and APFS CLI gates are additive. Node 24 documentation checks passed 1,063 links; syntax and changed-file link checks passed. Native and failure-sensitivity validation is explicitly deferred until RF-320 releases the timing slot. The candidate is not accepted as a qualified archive and RF-326 remains active. The packaged guide and release wording must be finalized before freezing the archive source, while retaining an external main-branch evidence record rather than shipping a pending-qualification claim.

RF-320 checkpoint: the six published-0.0.1 Mac pairs (three per missing size) completed with all timed children successful and unchanged executable/model identities. Collection and retained-report verification both returned 1 because live Mac GeistFabrik differed in `cluster_mirror` and stored cluster groups; every RoteFabrik stream passed the recorded x86 reference checks. Default first/repeat and graph rows matched live GF, but raw/full rows differed, so both sizes' reports withhold GF speedups. This is retained diagnostic evidence, not a newly fixed parity claim. The fixed candidate CPU series is running next, followed by the same binary in Metal mode. No project builds, native checks, VMs or model hashing have overlapped collection. Independent result review and RF-320 completion remain pending.

RF-326 is blocked, owner release-prep, solely on RF-320 releasing the exclusive native timing slot. Source-only preparation is complete and retained at 33e8b67. Unblock by confirming collection has stopped before authorizing its native harness sensitivity, source qualification and extracted-CLI checks; no second writer is assigned. The four requested completion items still gate RF-323 and publication.

RF-320 confirmed that all three timed series finished and released the exclusive slot. Its writer is preparing retained results and a narrow exact CPU/Metal parity helper; no further collection is authorized. RF-326 is active again, same owner and branch, with permission for native source/harness validation. New archive qualification and publication remain separate pending outcomes. No native work began while collection was active.

RF-326 entered native acceptance review at unchanged candidate 33e8b67a58f7122fd1edba2b57d657f5bd193dc5. Worker source qualification passed 193 VM tests, 257 native tests, 22 properties × 1,000 seeds, models and integration stages; separate import/lexical/sync checks and frozen lint passed with zero warnings. The 0.0.2 source-build CLI passed both APFS positive/repeat contracts and unchanged legacy controls, failed when the old CLI was supplied as current, and safely cleaned up an injected sensitive-volume probe failure. On the real checksum-verified 0.0.1 archive, a real-test-all-plus-status-73 injection reproduced the old harness's false pass and made the corrected harness fail. Restored controls passed, stderr was retained, and a real-CLI environment adapter proved Metal variables cleared before all 15 calls while the omitted-sanitization control failed. This is source/harness acceptance evidence, not final 0.0.2 archive or clean-minimum-OS qualification. Reproducers and logs remain outside Git under `/private/tmp/rf326-validation.TPcbK4/`; fresh runtime review follows.

RF-320 entered review at immutable candidate 7daed28ce4e5083bdb0fa558721298cf154a1b84. The 18 pairs contain 216 successful timed child samples. All three collection/replay verdicts are diagnostic 1, never invalid-evidence 2: only live Mac GF `cluster_mirror` raw/full rows and persisted groups differ, all recorded x86 RoteFabrik row checks pass, and GF speedups remain withheld. CPU/Metal first-preview medians were 23.928/34.576 seconds at 4,096 notes and 67.485/86.197 at 10,000; Metal was slower in elapsed time but used less process CPU. These are sequential desktop modes under recorded load, not reserved randomized measurements. A narrow benchmark-only helper found exact ordered outputs, 42,288 semantic vectors, 42,288 session vectors and 32,367 complete label rows, excluding only the intentional Metal cache prefix. Nine corruption controls were rejected before restored passes. Raw data and full identity logs remain under `/private/tmp/rf-320.bNF0jv/`; about 95 KB of small reports/receipts are proposed for Git. Candidate benchmark bytes report 0.0.1 and are not final 0.0.2 release bytes. Collection ended and released its slot at 13:11:31Z. Independent review follows before acceptance.

RF-326 is done, integrated at 7aea0d3188db1d1a2bd7afa2742a8e06ee0984f0. Fresh runtime review independently reproduced the same 0.0.2 source-build bytes, both APFS contracts/legacy and cleanup controls, uncached real Mara import, old/new status-73 harness control, retained stderr and positive/omitted Metal-environment sanitization controls. Its own evidence is `/private/tmp/rf326-independent.vo1VOt/RESULTS.md`. The coordinator reran combined `tools/check`: 193 VM and 257 native fixed cases passed with zero skips; 22 properties passed the 1,000-seed lane, followed by models and integration checks. Frozen lint had exactly 35 advice diagnostics and zero warnings/errors. No final archive or minimum-OS acceptance is implied; those remain RF-323. RF-320 is still in independent review.

RF-320 is done, integrated at 4a3eaa7d03c80979ccdee5db7dc91995f10df2b3. Fresh review independently replayed all three raw modes (exactly diagnostic status 1), byte-compared all 15 receipts, checked all 216 exit-zero timed samples, reproduced exact CPU/Metal comparison, and rejected nine supplied plus 14 additional corruption controls. It recomputed the medians and confirmed all stated desktop/identity limits and withheld GF ratios. Historical receipts and existing checker/tolerance code are unchanged. The combined tree passed `tools/check` again: 193 VM, 257 native, 22 properties × 1,000 seeds, model controls and integration stages; frozen lint contains exactly 35 advice diagnostics, zero warnings/errors. All four originally requested completion tasks now have integrated evidence. Archive qualification and publication are still pending; no 0.0.2 tag or release exists.

RF-323 claimed by release-coordinator from a8b7b39d686fc3784d8da9c3c7c4e6e8210a6871 on `rf/323-002-qualification`, separate worktree `../rf-323-002-qualification`. Own README/changelog, macOS distribution/encoder/release docs, current-release checks in `tests/docs.cjs`, and new `benchmarks/qualification/macos-arm64-0.0.2/` evidence. No production/version/protocol/math/cache changes are authorized. Finalize timeless shipping wording before freezing committed source C, build with `tools/package-rc`, independently pin and freeze the actual extraction, then qualify those exact bytes: six corpus profiles, 29 live pairs/controls, five scale replays, extracted CLI/import/Metal/APFS, clean 15.0 and 15.6.1, complete identities and zero-warning source checks. Qualification records are committed after the build and identify C; do not rebuild a different archive merely to put its own digest into its source. Fresh source/archive review precedes serial integration and publication. Keep Mac 0.0.2/Linux 0.0.1 scope and candidate-only timing attribution. Next check-in after archive identity and minimum-OS runs or 30 minutes; no tagging/upload under this task.

RF-323 checkpoint: frozen source C is 06a35f926aded231d89e1b7f5c7c8813809b805f. Static review approved the five documentation-only changes, including a timeless packaged guide and explicit pre-build snapshot/current-main evidence separation. The native package is 4,145,068 bytes, archive SHA-256 `da4962c03d59394a6cc6f744fbf762da4a378ef0f59056833011fd2f48e812dd`; independent reconstruction from C in a separate detached worktree and fresh cache reproduced every archive byte. Full inventory is 26 entries, 22 regular files/four directories and 21 unique manifest rows; all four programs are arm64, minos 15.0, strictly valid ad hoc signatures with only system dependencies. The extracted CLI hash is `6cbecd803ef7aef799696d6fd2ecdef82e8dfb4e7a0f080a587bb24c67d91e53`, exactly the independently reproduced RF-326 version-0.0.2 build. Source C passed uncached full qualification (193 VM, 257 native, 22 properties × 1,000 seeds), separate import/lexical/sync and zero-warning lint. Against the read-only extraction, CLI/import, stats, nested, real Metal and both APFS gates passed; the old CLI supplied as current was rejected at 8 != 5. Native GPU checks covered 11,520 exact components, empty-note tail, 60 saved vectors and four negative controls. Corpus/live/scale qualification and clean 15.0/15.6.1 evidence are being completed separately; no final acceptance or publication is claimed. All raw data is outside Git under `/private/tmp/rf-002-final.jpeuK9/`; independent identity evidence is `/private/tmp/rf002-independent-identity.HW9k9r/RESULTS.md`.

RF-323 entered final review at receipt candidate D 5a6363a5ba244fa43fbc45d461146ed9fa8ceb87; BUILD source remains frozen C 06a35f926aded231d89e1b7f5c7c8813809b805f and no production/fixture/grammar/tool change exists between C and D. Actual-archive `check-candidate` passed six profiles/146 days/1,180 comparisons/5,595 exact positions; 29 live pairs covered 107 positions and 11 rejected controls; all five sizes/25 scale output phases passed (no scale-database equivalence claim). Both clean VMs, 15.0/24A335 and 15.6.1/24G90, passed all 24 driver assertions with 45/45 geists and zero errors in every test-all call. All 52 ordinary and 20 peer comparisons against native matched; an independent recorded-fixture comparator passed 60 checks over 243 primary suggestions and two controls; all 42 ordinary/peer stderr files were empty. Both guests actually expose AppleParavirtGPU: each cold GPU request completed 21 notes, with exact suggestions plus all 8,064 semantic and 8,127 session components matching CPU; 84 model/source-signature checks passed. No nil-device/GPU-less Mac, device loss or browser Gatekeeper UX was induced; those limits are explicit, not passed gates. Full raw evidence stays under the final scratch root. New small receipts pin source/archive/manifest/inventory and preserve every historical check. Thirteen disposable receipt-corruption cases were rejected with restored passes; initial copied read-only receipt permissions caused a control-setup EACCES and were fixed only in disposable copies. The old preparation-only guard first rejected completed identities; updated actual-receipt checks and documentation now pass. Fresh final review must assess these precise scopes before integration; no tag or publication exists.

RF-323 is done, candidate D 5a6363a5ba244fa43fbc45d461146ed9fa8ceb87 integrated at a2786b6afe660b4ae99b686affd1e0bcb16964fd. Fresh review accepted exact archive `da4962…`, source C and receipt scope with no blockers, reran actual extracted CLI/import/stats/nested/Metal and APFS controls, verified every clean-validation artifact hash, fixture/vector comparison and identity, and rejected 13 supplied plus 20 additional receipt-corruption cases with restored passes. It explicitly accepted available-VM GPU evidence without claiming a nil-device Mac or browser UX test. Evidence is `/private/tmp/rf323-final-review.BtOdTA/RESULTS.md`. Combined `tools/check` passed 193 VM, 257 native and 22 properties × 1,000 seeds plus models/integration; frozen lint had exactly 35 advice, zero warnings/errors. Source C and archive bytes remain unchanged; C, not receipt/integration HEAD, is the eventual tag target. The user's request now permits separately claimed RF-324 publication after normal branch integration. Public download identity and clean-Mac verification remain mandatory before RF-324 is done.

RF-324 claimed by publisher from 2e7df418b30a634f60946139f1e4b8d452662e1a on `rf/324-002-publication`, separate worktree `../rf-324-002-publication`. The user's original request explicitly authorizes this publication now that all four tasks and RF-323 are integrated and accepted. Own publication/release records, new public-download receipt and additive documentation verification only; no product/build/archive changes. First merge the reviewed coordinator PR through the normal process, then create annotated `v0.0.2` targeting exactly C `06a35f926aded231d89e1b7f5c7c8813809b805f`. Publish only the accepted Mac archive `da4962…` and matching sidecar, with Mac 0.0.2/Linux 0.0.1 scope, CPU default, experimental slower-candidate Metal and no transferred timing claims. Preserve every v0.0.1 tag/asset identity. Independently download public bytes, verify complete identity/inventory and run the public-download clean-Mac gate before recording done. Qualified bytes are preserved read-only under developer storage `0.0.2-macos-qualified/`. Next check-in after remote publication/verification or 15 minutes; a remote identity race is a stop condition, never permission to overwrite a tag or asset.

RF-324 publication checkpoint: PR #4 merged through the normal merge operation at 74c7b9d5ebabe6a454dfce65ca9580537f5c6ae5. Annotated `v0.0.2` object `1129acdad7b20e40ad0216c2229d7ba35a90aa8c` peels to exact BUILD source C. Release 507711099 became public at 14:37:28 UTC, with only Mac archive asset 990152103 (4,145,068 bytes, `da4962…`) and sidecar 990152102 (102 bytes, `8bcd44…`). The draft lookup-by-tag endpoint returned 404 before publication; the coordinator identified the single owned draft through the authenticated release list, validated both uploaded asset identities and source, then published that same ID. No duplicate release, retagging or overwrite occurred. Fresh unauthenticated coordinator downloads exactly match the accepted read-only archive and sidecar. All four v0.0.1 asset records, release body and tag refs remain unchanged; latest is v0.0.2. A separate verifier owns fresh public downloads and the clean-15.0 gate before completion. RF-324 remains active until those results and final record review are integrated.

RF-324 is blocked, owner publisher, on RF-327 receipt repair. Fresh public downloads, all 26 ordinary VM/native files and independent frozen fixtures agree, but the public verifier rejected the task's copied raw-count labels. D's clean-Mac summary incorrectly labels the three raw counts as Mara/density/kepano = 21/20/25; frozen C fixtures and actual outputs give **25/21/20**, with defaults 5 each. The total 243 primary suggestions and every actual output comparison remain correct. This is a mislabeled receipt field, not an application/archive regression; source C, public archive, tag and assets must not change. RF-327 will correct the metadata and derive its guard from frozen independent fixtures rather than handwritten counts, then receive fresh review before RF-324 completion. The verifier may report PASS for actual public-byte/VM execution with this discrepancy explicitly recorded, not overall record acceptance.

RF-327 claimed by receipt-repair from 9574129961561549ae15d0d3d5a94de31ca9d542 on `rf/327-clean-receipt-labels`, own worktree `../rf-327-clean-receipt-labels`. Own the versioned clean-Mac JSON, receipt checker/control script/control result/README and additive `tests/docs.cjs` receipt-control message. Start with a corruption case that the old checker wrongly accepts; derive expected raw/default counts and the primary total from C's independent recorded invocation fixtures, correct only the mislabeled fields, then require red/green controls and fresh review. No production/build/archive/runtime-output/model/tag/asset changes. RF-324 stays blocked until integrated repair acceptance. Next check-in at candidate review or 15 minutes.

RF-327 entered review at ee3654fc5abe50f486099af961f854b66006986c. Red task-branch commit 69cdb7b corrected the three metadata labels and added a transposition control; the old checker accepted the damaged map and the new control failed as expected. The minimal implementation derives raw/default labels, array count and total from all six nonempty frozen-C invocation fixture arrays; the corrected 25/21/20 map and fourteen corruption/restored controls pass. Documentation checks pass, and no production/build/fixture/grammar/tool/archive/runtime-output changed. RF-324 remains blocked for fresh review/integration. Independently, its actual-public-byte and fresh clean-15.0 gate has passed; that report explicitly retains the metadata-label discrepancy and overall hold.

RF-327 is done via PR #5, integrated at d3c3dfadaf7340dc3876e46e2663cea607c9102a. Fresh review accepted ee3654f, independently reproduced RED and GREEN, checked all six frozen arrays against native/both qualification VMs/fresh public VM (24 ordered comparisons), and rejected 14 supplied plus 10 further same-total/missing-label/compensated-count corruptions. Combined `tools/check` again passed 193 VM, 257 native and 22 properties × 1,000 seeds; frozen lint remains 35 advice with zero warnings/errors. Source C, all runtime outputs and public bytes/tag/assets are unchanged. RF-324 is active again; its public-download/clean-15.0 result remains valid and the recorded blocker is now resolved by integrated evidence. Both test VMs have been restored to their initially stopped states. Only final public receipt/record review remains before completion.

RF-324 entered final record review at 8bea8615a7c818ee690bcfed79a46fa6f1f4e199, base afc30cb3fd58a880fefda319a91cb3e5272f5460. Four assigned documentation/receipt/test files record the independently downloaded public assets and actual fresh clean-15.0 run, preserve the original diagnostic/hold chronology and point to integrated RF-327 resolution. The independent public verifier passed 197 checks, all 26 ordinary/ten peer comparisons, 20 frozen-fixture checks including two controls, all 14 captured ordinary/peer stderr files and driver stderr, three 45-success/zero-error `test-all` statuses, full inventory/signatures/source comparison, and fresh downloads of all four preserved v0.0.1 assets. New additive doc guards first failed on the missing public record, then passed with the actual receipt. They pin source/tag/asset identities, execution counts, independently guarded profile counts and repair resolution without claiming metadata checks independently execute or attest publication. No product/build/archive/fixture/tool/grammar bytes changed, no new timing/GPU/15.6.1/browser/nil-device claim; both VMs are stopped. Fresh record review and combined-tree verification remain before marking done.

RF-324 is done. Fresh final review accepted exact record candidate 8bea8615a7c818ee690bcfed79a46fa6f1f4e199 without blockers; PR #6 integrated at d213de225e0f7e659d0d4bb2b87ebaf4c7955ba4. The reviewer independently queried public release/tag state, downloaded both v0.0.2 and all four v0.0.1 assets, replayed the 197-check retained execution verifier and 20-check independent fixture comparator, checked 1,113 links/historical guards, and rejected eleven new public-record corruptions with restored passes. Combined final `tools/check` passed 193 VM, 257 native and 22 properties × 1,000 seeds plus models/integration; frozen lint had 35 advice and zero warnings/errors. Release `https://github.com/adewale/RoteFabrik/releases/tag/v0.0.2` is public/latest with exact archive `da4962c03d59394a6cc6f744fbf762da4a378ef0f59056833011fd2f48e812dd` and sidecar `8bcd446ec0744a9a1b57659759803614e32718f07c1310fb89fb82eed02e557e`; annotated tag remains source C, never a receipt/integration commit. v0.0.1 tag/body and all four asset identities were preserved; mutable download counters are naturally excluded from identity invariance. RF-327's resolved label correction changed no artifact or actual output. Both VMs are stopped and the working tree is clean. All four requested tasks and release/follow-up gates are integrated and complete. Scope remains Mac Apple silicon/macOS 15+ at 0.0.2, CPU default/experimental Metal, separately qualified Linux 0.0.1, no transferred candidate timing or browser/nil-device/device-loss proof.

RF-328 claimed by coordinator from e273ed1d583501eed6ce104b49c47acf1212960d on integrated main for the user's explicit cleanup request. Own only fully merged task refs, nine redundant worktree registrations/directories and a new external preservation inventory. All nine local and seven remote task branches have zero unique commits; every redundant worktree is clean. Four worktrees contain only seven ignored build outputs each; archive and hash those outside Git before removal. Preserve all tags/release assets, qualified packages, models, raw benchmark and qualification reports, and the main worktree/build. Remote deletions require unchanged expected ref SHAs. Record before/after identity checks and run local verification with the following RF-329 metric refresh; no new timing collection. Next check-in after cleanup or ten minutes.

RF-328 entered operational review from execution base ece16b564cbc1f296698090bb3fa3da06dc6d29b. Removed nine fully merged local branches, seven remote branches with atomic expected-SHA leases, and nine redundant worktrees. All 28 ignored build files were preserved in four compressed archives and individually hash-verified after extraction before removal. Preservation inventory/reproducer/results are outside Git in developer storage `worktree-cleanup.JUyvHB/`. All release tags, both release bodies and all asset identifying metadata remain unchanged; main and its build are retained. Only main remains locally/remotely and only its worktree remains. No application/receipt/benchmark bytes changed; independent operational review is next, then RF-329 may claim the metric refresh.

RF-328 is done. Fresh independent execution accepted 11531b16c0f3aadc2d21a99f9d09ceec55e7f213 after 73 read-only commands/eleven checks: 25 ancestry checks, zero unique commits, all removed paths absent, four archives/28 members re-extracted and verified, current remote tags and both releases/six asset identities unchanged, three raw roots and qualified 0.0.2 bytes retained. Separate static review found no issues. Main-build preservation is by explicit exclusion and seven-file existence, not a nonexistent pre-cleanup hash baseline. Local `tools/check` passed 193 VM, 257 native and 22 properties × 1,000 seeds plus models/integration. Only main remains; RF-329 may now create a short-lived metrics branch/worktree and must remove it after accepted integration.

RF-329 claimed by metrics from c4b5dfee7dff43a498b9ab37edd46a266c8ebef4 on `rf/329-benchmark-metrics`, worktree `../rf-329-benchmark-metrics`. Own README, docs/encoder.md, Mac historical/study READMEs, new offline metrics formatter/tests and additive tests/docs.cjs guards. Coordinator alone will reconcile the roadmap's stale release-evidence narrative. The independent audit confirmed Linux medians/memory/database claims are correct; update their upfront historical/platform labels, expose CPU/Metal 4,096/10,000-note elapsed/repeat and detailed CPU/RSS medians from retained CSVs, fix planned/pending-release text, and preserve candidate source/version/hash versus published 0.0.2 identity. Add a failing doc-sync example, exact independent metric expectations and invalid-record controls; sum init+first within each pair, not displayed medians. Preserve all historical numeric tables, CSV/build/audit/parity receipts, benchmark runner/checkers and tolerances. No fresh timing collection or new performance/compatibility claim. Use Node 24; run focused doc/metric checks, fresh review, then integrated tools/check and frozen lint. Remove the new branch/worktree after acceptance. Next check-in at red/green evidence or 20 minutes.
