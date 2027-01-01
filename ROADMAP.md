# RoteFabrik roadmap

The [product specification](SPEC.md) defines expected behaviour. The [implementation plan](PLAN.md) groups these tasks by milestone and describes the release checks.

Run `tools/ready` to see unclaimed work with all prerequisites integrated. The table is the dependency graph. Edit it in the coordinator’s checkout. See [AGENTS.md](AGENTS.md) for claims and [LOG.md](LOG.md) for evidence. Each row is a reviewable outcome or a milestone to split into smaller rows before starting.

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
| RF-250 | review | coordinator | RF-240 | Measure larger vaults with the pinned engines, expose output differences and audit benchmark validity. |
| RF-251 | review | coordinator | RF-240 | Check standalone external plugin coverage and platform limits. |

## Release evidence

The first pass through the graph is complete on Linux x86-64 with Blood 0.0.29 and Clang 19. See the [comparison](docs/comparison.md), [test commands](docs/testing.md) and [task log](LOG.md) for the tested scope. Other platforms remain unverified. File any newly discovered compatibility issue as a separate row with a reproducer and explicit dependencies.
