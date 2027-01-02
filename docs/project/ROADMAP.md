# RoteFabrik roadmap

The [product specification](SPEC.md) defines expected behaviour. The [implementation plan](PLAN.md) groups these tasks by milestone and describes the release checks.

Run `tools/ready` to see unclaimed work with all prerequisites integrated. The table is the dependency graph. Edit it in the coordinator’s checkout. See [AGENTS.md](../../AGENTS.md) for claims and [LOG.md](LOG.md) for evidence. Each row is a reviewable outcome or a milestone to split into smaller rows before starting.

| ID | State | Owner | Requires | Acceptance |
|---|---|---|---|---|
| RF-001 | done | coordinator | - | Define pure Blood scope and freeze the reference revision. |
| RF-002 | done | core | RF-001 | Check ordered neighbours and civil-date seeds with fixed and generated examples. |
| RF-003 | done | verification | RF-001 | Check journal and attempt safety models, negative controls and a native reducer trace. |
| RF-004 | done | coordinator | RF-002,RF-003 | Run an offline verification command and validate the task graph. |
| RF-010 | done | coordinator | RF-004 | Define a versioned fixture format and import one independently recorded reference session with provenance. |
| RF-020 | done | inference | RF-004 | Parse a bounded safetensors header and validate all MiniLM tensor names, offsets, shapes and dtypes. |
| RF-030 | done | plugins | RF-004 | Specify the compiled plugin protocol and test handshake, unsupported versions and bounded frames with a tiny Blood executable. |
| RF-040 | done | storage | RF-004 | Probe bsqlite on a synthetic v15 copy for triggers, durability, rollback and reopen. Record the migration decision. |
| RF-050 | done | coordinator | RF-010 | Port Markdown, frontmatter and date collection parsing. Compare links, tags, body spans and virtual paths. |
| RF-055 | done | coordinator | RF-050,RF-090 | Include frontmatter links and Unicode word boundaries in the Kepano sample, invalidate previous projections. |
| RF-060 | done | plugins | RF-010 | Match reference RNG draws, shuffle, sample and ties including zero and full-sized samples. |
| RF-070 | done | inference | RF-010,RF-020 | Match WordPiece IDs, special tokens, truncation and padding on Unicode and boundary fixtures. |
| RF-080 | done | inference | RF-020,RF-070 | Encode one batch in Blood. Check finite normalised vectors, neighbour IDs, thresholds, memory and latency. |
| RF-090 | done | storage | RF-040,RF-050 | Sync notes incrementally on scratch vaults. Match clean rebuilds after edits, deletes, rename, pauses and restart. |
| RF-100 | done | coordinator | RF-002,RF-050 | Resolve ordered links and backlinks. Match orphans, hubs, exclusions and ambiguous paths. |
| RF-105 | done | coordinator | RF-030 | Give compiled geists a bounded typed suggestion contract and reject malformed replies. |
| RF-110 | done | coordinator | RF-060,RF-100,RF-105 | Match link_density_analyser candidates, text, evidence, groups and sampling on the fixed vault. |
| RF-120 | done | inference | RF-080,RF-090 | Check temporal vectors, cache invalidation, exact search, canonical scores and stable ties on historical snapshots. |
| RF-130 | done | plugins | RF-003,RF-030,RF-040 | Arbitrate reply and timeout, persist once per ID, check disabled admission, retries, late replies and real process traces. |
| RF-140 | done | storage | RF-003,RF-040 | Verify journal recovery with two real writers, barriers, crash cuts, user edits and a restart trace. |
| RF-145 | done | coordinator | RF-090,RF-105,RF-130 | Build vault CLI argument parsing, stats and invocation plumbing. Verify integrated plugin separately in RF-150. |
| RF-150 | done | coordinator | RF-110,RF-090,RF-130,RF-145,RF-055 | Run the graph-only raw preview from a compiled plugin on a copied sample vault. Verify no source or journal writes. |
| RF-160 | done | storage | RF-090,RF-100 | Verify lexical privacy, pause, re-baselining and sparse populations across a policy change. |
| RF-170 | done | storage | RF-160 | Match exact burst paths and episodes including ambiguous log bounds, cache resume and invalidation. |
| RF-180 | done | inference | RF-120 | Match HDBSCAN partitions, semantic labelling, temporal drift and churn. |
| RF-185 | done | coordinator | RF-060,RF-100,RF-105 | Check every cited identity, quality limits, repetition and history dates before semantic allocation. |
| RF-190 | done | coordinator | RF-120,RF-150,RF-185 | Match boundary, quality, novelty, diversity and selection counts in preview and explain modes. |
| RF-200 | done | plugins | RF-130,RF-100,RF-060,RF-105 | Run compiled metadata and vault-function plugins through the SDK. Match the three YAML grammars and limits. |
| RF-201 | done | plugins | RF-060,RF-100,RF-105 | Port the text harvesters, uncertainty and sentence variance with deterministic abstention and sampling. |
| RF-202 | done | coordinator | RF-060,RF-100,RF-105 | Port calendar and structural prompts against dated snapshots. |
| RF-203 | done | coordinator | RF-120 | Match graph and semantic prompts using canonical scores. |
| RF-204 | done | storage | RF-120,RF-060 | Derive convergence, divergence, cyclical and vocabulary prompts from session history. |
| RF-205 | done | inference | RF-120,RF-060 | Match cluster mirror, attention shift and surprisal prompts. |
| RF-206 | done | plugins | RF-060,RF-100,RF-105 | Match metadata, structural and voice geists with bounded input. |
| RF-207 | done | coordinator | RF-120,RF-100 | Replay bridge hunter, method scrambler, pattern finder and creative collision. |
| RF-208 | done | inference | RF-120 | Verify seasonal patterns, temporal clustering and recent focus geists. |
| RF-209 | done | plugins | RF-120 | Verify assumption challenger, scale shifter and concept drift. |
| RF-210 | done | coordinator | RF-170,RF-180,RF-190,RF-200,RF-201,RF-202,RF-203,RF-204,RF-205,RF-206,RF-207,RF-208,RF-209 | Split geists by family and verify per-geist outputs, errors and abstentions across all 42 code geists. |
| RF-221 | done | storage | RF-140 | Import date-keyed suggestions from a copied GeistFabrik history without modifying it. Verify duplicate and conflict handling. |
| RF-222 | done | plugins | RF-145 | Parse and validate vault settings for selection, count and exclusions. |
| RF-211 | done | inference | RF-120 | Measure and improve MiniLM throughput. Preserve embedding, threshold, cluster and ranking parity. |
| RF-223 | done | plugins | RF-090 | Apply configured date splitting, globs and section limits to reads, sync and vector cache validation. |
| RF-224 | done | storage | RF-140 | Preserve durable word burst evidence for saved RoteFabrik sessions and suppress earlier evidence. |
| RF-212 | done | inference | RF-120 | Reconcile the Mara HDBSCAN partition and abstention under the current reference release. |
| RF-225 | done | coordinator | RF-120 | Bound session vector retention and preserve a replayed historical date. |
| RF-226 | done | coordinator | RF-140 | Confirm history shadowing invariants and unsafe witness using EveryState. |
| RF-213 | done | coordinator | RF-150 | Replay captured directory enumeration order on tmpfs and workspace filesystems, with fixed outputs. |
| RF-220 | done | coordinator | RF-140,RF-210,RF-212,RF-213,RF-221,RF-222,RF-223,RF-224,RF-225,RF-226 | Check full CLI, config, validation, statistics, session diff, journal replay, history import and extension migration. |
| RF-230 | done | coordinator | RF-220,RF-211 | Release candidate passes offline install, copy-only migration, audit replay, benchmarks and platform matrix. |
| RF-240 | done | coordinator | RF-230 | Capture the product specification, implementation sequence, release criteria and verified limits. |
| RF-250 | done | coordinator | RF-240 | Measure larger vaults with the pinned engines, expose output differences and audit benchmark validity. |
| RF-251 | done | coordinator | RF-250 | Check standalone external plugin coverage and platform limits. |
| RF-260 | done | words | RF-250 | Match six-word excerpt context and Unicode word boundaries in word_burst. Replay Field 00580, the narrative heading and long-passage cases. |
| RF-261 | done | groups | RF-250 | Trace and correct cluster membership, feature cutoffs and label ordering. Check the 512-note groups and all 99 reference groups at 4,096 notes. |
| RF-262 | done | coordinator | RF-250 | Preserve within-day modification order for candidate selection. Match both 201-note bridge outputs after changing only N201 and retain the 200-note control. |
| RF-263 | done | coordinator | RF-250 | Resolve graph-only history semantics without silently requiring a model. Compare the next temporal session after a fresh density preview. |
| RF-264 | done | speed | RF-250 | Profile model loading, batching and pair searches. Demonstrate lower first and repeat median latency with equal outputs at 4,096 notes on a controlled host. |
| RF-265 | done | coordinator | RF-251 | Make the metadata size refusal actionable. Retain the 4 MiB limit tests and specify capability and admission checks for additional external roles. |
| RF-266 | done | coordinator | RF-251 | Exercise native ARM and additional operating systems with full semantic, peer and recovery cases. Record unsupported targets and exact toolchains. RF-311 and RF-312 cover macOS on ARM. |
| RF-268 | done | coordinator | RF-250 | Guard failed queries and saved days, isolate generator failures, validate settings and close adversarial regressions. |
| RF-274 | done | coordinator | RF-268 | Reopen the 10,000-file lexical store after init and verify word_burst twice on a closed, reloaded index. |
| RF-269 | done | coordinator | RF-250,RF-274 | Verify the original 10,000-file corpus, temporal matrix and full Mara histories with independent state and output checks. |
| RF-271 | done | groups | RF-250 | Preserve the earliest estimated physical creation time through edits and reset it after a committed deletion. Check declaration precedence. |
| RF-272 | done | words | RF-260 | Validate declared and filename cohort dates and distinguish newly observed paths from previously empty documents. |
| RF-270 | done | coordinator | RF-267,RF-265,RF-266,RF-268,RF-269,RF-271,RF-272,RF-312,RF-316 | Qualify release on matched workloads with independent review. |
| RF-273 | done | groups | RF-261 | Isolate the first reversed comparison at 5,001 notes. Require all 98 groups without changing sorting rules or tolerances. |
| RF-267 | done | coordinator | RF-260,RF-261,RF-262,RF-263,RF-264,RF-273 | Repeat scale qualification with matched outputs, histories, multiple runs at 4,096 and a full registry above the 5,000-note clustering threshold. |
| RF-275 | done | wrapper | RF-267 | Reproduce the spurious exit, preserve failures and record a verifiable terminal result. |
| RF-276 | done | comparator | RF-267 | Reject mutated, incomplete and inconsistent published benchmark reports. |
| RF-277 | done | coordinator | RF-267 | Prove the registry ran, check unselected filtered rows and stabilize the 10,000-note input order. |
| RF-278 | done | coordinator | RF-275,RF-276,RF-277 | Measure three alternating full-registry pairs at 10,000 notes, publish outcomes and independently verify. |
| RF-279 | done | registry | RF-277 | Check sibling and grandchild creation-burst ordering against the pinned reference. |
| RF-280 | done | coordinator | RF-277 | Compare raw directory order to the emitted creation-burst references and distinguish it from find order. |
| RF-281 | done | coordinator | RF-277 | Explain and repair the 10,000-note label differences without changing the oracle, tied-edge order or tolerances. |
| RF-282 | done | coordinator | RF-278,RF-279,RF-280,RF-281 | Requalify the corrected build on the paired workload and preserve the failed diagnostic comparison. |
| RF-283 | done | coordinator | RF-282 | Update and rename the practical porting guide, verify the worked examples and repair all incoming links. |
| RF-284 | done | calendar | RF-283 | Make creation bursts deterministic by note path and keep references within the host limit. |
| RF-285 | done | coordinator | RF-283 | Verify journal and deadline arbitration on both implementations. |
| RF-286 | done | coordinator | RF-283 | Update comparisons for the corrected reference and benchmark both projects locally. |
| RF-287 | done | calendar | RF-286 | Stop recording lexical history when word_burst is disabled and test resumption. |
| RF-288 | done | host | RF-286 | Restore disabled compiled peers only after a verified diagnostic succeeds. |
| RF-289 | done | reporting | RF-286 | Report session history and coverage from native and imported records. |
| RF-290 | done | coordinator | RF-286 | Compare public commands and implement missing CLI paths and option checks. |
| RF-292 | done | host | RF-286 | Verify the statistics graph against upstream hub and orphan definitions. |
| RF-293 | done | calendar | RF-286 | Compare fresh upstream CLI runs on identical copies and test the comparison itself. |
| RF-291 | done | coordinator | RF-287,RF-288,RF-289,RF-290,RF-292,RF-293 | Run active feature tests and update the README and lessons. |
| RF-294 | done | coordinator | RF-291 | Retime the full registry on five vault sizes using the current releases and publish checked data. |
| RF-295 | done | coordinator | RF-291 | Organize sources, tests and project records by purpose and preserve all build and verification entry points. |
| RF-296 | done | coordinator | RF-291 | Show a real note and its result, guide new users and document the 0.0.1 release gates. |
| RF-297 | done | reporting | RF-291 | Keep footprint accounting accurate across historical and reorganized sources. |
| RF-298 | done | coordinator | RF-291 | Upgrade the workspace and locked packages to Blood 0.0.30 and verify a complete new matrix. |
| RF-299 | done | history | RF-298 | Remove history and journal warnings and require the expected failures and snapshot checks. |
| RF-300 | done | exports | RF-298 | Resolve unwired exports outside history and remove per-note network copying. |
| RF-301 | done | recovery | RF-298 | Make negative plugin, sync and storage tests detect unexpected failure causes. |
| RF-302 | done | coordinator | RF-298 | Version and stage a Linux release candidate, run upstream profiles, record lessons and audit blockers. |
| RF-303 | done | coordinator | RF-302 | Document replaceable dependencies, migration tests and 0.0.1 distribution evidence. |
| RF-304 | done | coordinator | RF-303 | Turn dependency, upgrade and release evidence into reusable guidance for agent-assisted ports. |
| RF-305 | done | coordinator | RF-304 | Recover the omitted parallel encoder check and verify that all integration branches are included. |
| RF-306 | done | coordinator | RF-305 | Explain programmable muses, sampling and reader choice in the README using the original talk. |
| RF-307 | done | mara | RF-306 | Document and reproduce a detached Mara v15 test database from tracked notes, including the independent comparison. |
| RF-308 | done | inventory | RF-306 | Publish a RoteFabrik feature guide covering the CLI, audiences and all 45 generators. |
| RF-309 | done | inventory | RF-308 | Ship the searchable standalone HTML inventory and check it against the guide. |
| RF-310 | done | coordinator | RF-308 | Publish the film, embed the full sequence in the README and link the inventory and slides. |
| RF-311 | done | coordinator | RF-305 | Build natively on macOS ARM with the pinned toolchain, make the basic checks portable and record every remaining failure. |
| RF-312 | done | coordinator | RF-311 | Qualify macOS ARM with the full semantic, peer and recovery cases, including APFS case, Unicode, enumeration and symlink behaviour. |
| RF-313 | done | coordinator | RF-305 | Name the real path when a vault is refused for going through a symlink, and make the README setup work on a clean Mac. |
| RF-314 | done | coordinator | RF-311 | Check that a vault gives the same results in any listing order, without requiring the order one filesystem produced. |
| RF-315 | done | folders | RF-312 | Keep saved sessions and templates out of the notes when a case-insensitive filesystem holds their folder under different capitals. Match the outcome of [GeistFabrik issue 102](https://github.com/adewale/geist_fabrik/issues/102). |
| RF-316 | done | coordinator | RF-312,RF-314 | Build a macOS ARM archive and pass the candidate checks on the extracted files, including a clean virtual machine on the oldest supported macOS. |
| RF-317 | done | coordinator | RF-307,RF-312 | Capture the Mara v15 database on a Mac with the published helper. |
| RF-318 | done | coordinator | RF-316 | Build and check a Linux archive from a released commit. Needs an x86-64 machine with AVX-512. |
| RF-319 | done | coordinator | RF-316 | Opt in to Apple GPU projection with a portable CPU fallback and numerical checks. |
| RF-320 | done | macbench | RF-316,RF-325 | Extend native Mac paired measurements to 4,096 and 10,000 notes with correctness checks. |
| RF-321 | done | coordinator | RF-318 | Attach the qualified Linux archive and its checksum to v0.0.1 and verify the download. Requires authenticated GitHub release uploads. |
| RF-322 | done | coordinator | RF-315 | Verify journal and template folder exclusions on native case-insensitive and case-sensitive APFS, with a failing pre-fix control. |
| RF-323 | done | release-coordinator | RF-319,RF-320,RF-321,RF-322,RF-325,RF-326 | Qualify the 0.0.2 extracted archive and independently review source, platform scope and release evidence. |
| RF-324 | done | publisher | RF-323,RF-327 | Tag and publish 0.0.2, download and verify its assets, and record the supported platform scope. |
| RF-325 | done | coordinator | RF-319 | Remove conditional-assert warnings from native Metal tests without silent platform passes, preserve real GPU assertions and pass frozen lint. |
| RF-326 | done | release-prep | RF-319,RF-322,RF-325 | Prepare consistent 0.0.2 versions and platform documentation; strengthen clean-Mac and packaged APFS CLI gates without weakening historical checks. |
| RF-327 | done | receipt-repair | RF-323 | Correct mislabeled clean-Mac raw-count receipt fields using frozen independent fixtures; preserve archive and runtime evidence, and add corruption sensitivity. |

| RF-328 | done | coordinator | RF-324 | Remove fully integrated task branches and redundant clean worktrees after preserving ignored evidence; keep releases, tags, qualified archives and raw reports. |
| RF-329 | done | metrics | RF-328 | Reconcile published benchmark metrics with retained samples, clarify historical Linux versus Mac candidate scope and add source-derived summary guards without new timing collection. |

| RF-330 | active | lessons | RF-329 | Capture native-platform, accelerator, benchmark, receipt and release-provenance lessons; correct stale scope statements and preserve evidence limits. |

## Release evidence

The [0.0.1 release checklist](../release-0.0.1.md) retains the historical MIT package at 8ea8f85. The [historical Linux x86-64 performance study](../../benchmarks/qualification/matrix-0bc1fe3/README.md) used identical executable and grammar bytes from 0bc1fe3. All 1,353 ordered positions matched. All 90 phase comparisons improved in elapsed time, CPU and peak RSS. At 10,000 notes the first run including indexing was 1.71× faster and a repeat was 13.57× faster. The database grew by 7.6%. These are historical Linux candidate results, not timings of the published Mac 0.0.2 archive.

The [completed Mac CPU/Metal study](../../benchmarks/qualification/macos-arm64/missing-2027-01-02/README.md) separately measured candidate 8a908569, reporting 0.0.1. At 4,096/10,000 notes, first-preview elapsed medians were CPU 23.928/67.485 seconds versus Metal 34.576/86.197. Metal used less process CPU but more elapsed time in sequential loaded-desktop trials. Candidate CPU/Metal outputs, vectors and labels matched exactly; live GF clustering/group differences keep all GF speedups for both sizes withheld. The [published Mac 0.0.2 record](../release-0.0.2.md) establishes separate exact-archive correctness and public-download checks, not new timing measurements. Linux retains its separately qualified 0.0.1 asset.

### Previous comparisons

The [Blood 0.0.30 comparison](../../benchmarks/qualification/matrix-7e416fe/README.md) at 7e416fe matched 1,353 ordered positions in 15 fresh pairs and all 29 separate command pairs. Median elapsed time improved in every phase at each size. At 10,000 notes, the first run including indexing was 1.68× faster, the repeat was 12.69× faster and the closed database was 7.6% larger. This study predates the package.

The [feature review](../../benchmarks/qualification/features/README.md) covers the application at 8134667 on Linux x86-64. It passed all 29 live pairs and 451 ordered positions in archived replays. A separate three-pair 128-note measurement used the guarded build.

The [10,000-note full-registry runs](../../benchmarks/qualification/large/README.md) and [six upstream replays](../../benchmarks/qualification/minilm-v3/README.md) passed at dbde446 on Linux x86-64 with Blood 0.0.29 and Clang 19. All three pairs matched all measured outputs and saved assignments. The [earlier 4,096 and 5,001 runs](../../benchmarks/qualification/guarded/README.md) used 5344ba5. See the [failed 10,000-note run](../../benchmarks/qualification/large-v2/README.md), [test commands](../testing.md) and [task log](LOG.md) for the differences between checks.

RF-270 covered [0.0.1](https://github.com/adewale/RoteFabrik/releases/tag/v0.0.1) for macOS on Apple silicon, published on 2 January 2027. The owner chose a macOS-only release on 2 January 2027, without an Apple signature, and authorised it once the remaining problems were fixed. RF-318 covers the [Linux build](../../benchmarks/qualification/linux-x86_64-v3/README.md). RF-321 recorded its verified publication. [Native ARM results](../portability.md#native-arm-on-macos-and-linux) list what was tested and what was not. Third-party executables can be assessed against the three defined contracts individually.

The [earlier scale study](../scale.md) and [audit](../../benchmarks/scale/audit.md) retain the original failures for comparison. File new compatibility issues as separate rows with a reproducer and explicit dependencies.
