# Dependencies and extraction seams

Use this map to replace one implementation with a Blood package, or to extract one for other projects. The symbols below exist in the [0.0.1 candidate](https://github.com/adewale/RoteFabrik/tree/8ea8f8593222dad0a2ef4364834bda303e5d02a7). They are starting points for adapters. There is no general provider API or runtime switch for them.

**Start small.** The sampler has a short interface and deterministic tests. For a larger first extraction, move the pinned MiniLM encoder behind one batch call. Leave vault I/O, caches, history and suggestion policy in RoteFabrik.

## What a build needs

| Layer | Current dependency | What changes with a replacement |
| --- | --- | --- |
| Blood packages | [`yaml` and `bsqlite`](../package.lock), both 0.1.0 from Blood v0.0.30. [`storage`](../storage/package.blood) is local and also uses `bsqlite`. | Check the [root manifest](../package.blood), storage manifest and lock together. Both `storage` and `bsqlite` receive clock, filesystem, randomness and standard I/O capabilities. |
| Toolchain | [Blood 0.0.30](../workspace.blood), its standard library and Clang. The [builder](../tools/build) has ordinary and guarded projection modes. | Pin compiler and backend, regenerate the lock deliberately and check both code paths. The [guarded build](encoder.md#optional-avx-512-projections) depends on compiler output and CPU dispatch. |
| Installed files | `rf`, `link_density_analyser`, `words_1`, `hubs_1` and [three grammars](../grammars/). The Linux candidate uses host glibc and libm. | Preserve file discovery from a different working directory, executable modes, [notices](README.md#attribution) and the [package manifest](../tools/package-rc). |
| Model data | [`model.safetensors` and `tokenizer.json`](weights.md) from all-MiniLM-L6-v2, supplied separately through `RF_MODEL`. | Keep the files fixed to test an implementation change. Changing weights or vocabulary is a model change and needs separate evidence. |
| Verification | Blood tests, shell, Node.js, jq and EveryState. The [corpus runner](../benchmarks/corpora/README.md) also uses Git and xz. Live comparisons use a separate GeistFabrik installation. | Keep the reference independent. No Python interpreter, Node.js, PyTorch or system SQLite installation is required to run the packaged CLI. |

The [GeistFabrik manifest](https://github.com/adewale/geist_fabrik/blob/5466be6e710a17036e8c592317b383c2b4fb9643/pyproject.toml) lists six direct runtime dependencies and three optional ones. The port reproduces selected operations, including operations supplied transitively by NumPy and PyTorch. SciPy has no separate replacement package here. The [statistics](stats.md) omit model-quality diagnostics such as TwoNN and Vendi, so the optional `scikit-dimension` and `vendi-score` packages have no equivalents here.

## Where to make a change

Names omit the `rotefabrik.` namespace prefix. Each row names a place to cut and the behavior the caller depends on.

### Embeddings and retrieval

| Current boundary | Contract to preserve | Keep in the application |
| --- | --- | --- |
| [`minilm.load_weights`](../src/encoder/minilm.blood) and [`wordpiece.load_tokenizer`](../src/encoder/tokenizer.blood) replace the model loader and Hugging Face tokenizer path | Validate digests, tensor names, shapes, offsets and finite values. Match WordPiece normalization, special tokens, truncation at 256 tokens and batch padding. | Model selection and error reporting. The loader accepts a specific F32 snapshot. A general safetensors reader would still need the model-specific checks. |
| [`encoder.encode_batch` and `encode_batch_parallel`](../src/encoder/encoder.blood) replace Sentence Transformers and the required PyTorch CPU operations | One normalized 384-component float32 vector per input, in input order. Preserve batch formation, reduction order and the guarded fallback. Blood tasks control parallel work locally in place of `threadpoolctl` limits around the Python stack. | Collect misses, revalidate sources and publish results. Model-free commands and complete cache hits should stay model-free where supported. |
| [`semantic.prepare` and `Index`](../src/search/semantic_math.blood) replace vector arithmetic and in-memory search | Cosine scores use the semantic prefix. Preserve zero-vector handling, strict versus inclusive cutoffs, input-order ties and self-exclusion in `nearest`. | [Packing and refresh](../src/search/semantic.blood) own the 384 semantic and three calendar components, little-endian storage and retention. Accepting a `sqlite-vec` setting does not load that extension. |
| [`clusters.partition`](../src/clusters/clusters.blood), [TF-IDF](../src/clusters/cluster_labels.blood) and [KeyBERT-style labels](../src/clusters/cluster_keybert.blood) replace selected scikit-learn and NumPy operations | Use Euclidean density clustering, including noise and equal edges. Check minimum group size, vocabulary cutoffs, phrase ranking and representative order. Test both sides of 5,000 notes. | Eligibility, path mapping, format, history and [publication](../src/clusters/cluster_history.blood). Keep numeric membership separate from display labels. Two groups can share one label. |

**One encoder has three callers.** Route [note refresh](../src/search/semantic.blood), [prompt filtering](../src/session/pipeline_cache.blood) and [cluster phrase scoring](../src/clusters/cluster_keybert.blood) through the same adapter. They have different batch boundaries. Avoid combining their requests while proving equivalence. [NumPy-compatible ordering](../src/clusters/numpy_order.blood) is shared by the encoder and clustering. Move it below both or pass the permutation explicitly to avoid a package cycle. A stable sort can change padding or cluster membership.

**Metal in macOS source builds.** The [optional GPU path](encoder.md#experimental-apple-gpu-projections) uses Blood’s Objective-C interop with the system Metal and Foundation frameworks. Only note refresh can request it. Keep its computation separate from the [Apple API calls and shader](../src/encoder/metal.blood) and its cache signature distinct from the portable encoder. The published 0.0.1 archive predates this option.

**Moving the encoder can break the guarded build.** Only note refresh passes the AVX-512 request. Calls with fewer than two texts skip AVX-512. The [compiler wrapper](../tools/cc-avx512) and [IR checks](../tools/avx512.awk) match the compiled `rotefabrik_rotefabrik.encoder.wide_project` and `wide_fma` symbols. Keep those kernels local or update both matchers and [their tests](../tools/test-avx512) together. Recheck the [ordinary and accelerated builds](../benchmarks/qualification/check-encoder-builds).

### Text, dates and decisions

| Boundary | Replaceable part | What must survive |
| --- | --- | --- |
| [`config.load`](../src/config/config.blood), [`notes.parse`](../src/vault/notes.blood) and [Tracery](../src/geists/tracery/) | Blood YAML replaces PyYAML. Three separate consumers interpret the data. | Validate [config precedence and types](config.md), frontmatter, grammar preflight and seeded draws separately. Preserve the bounded grammar dialect. |
| [Vault scanning](../src/vault/) and [lexical extraction](../src/lexical/) | Focused scanners, path matching, Unicode tables and Blood primitives cover parts of Python `re`, `fnmatch`, `unicodedata`, HTML parsing and `markdown-it-py`. | Preserve path-sorted note order, virtual paths, date precedence, links, exclusions and text spans. Compare [document terms](lexical.md) directly. Empty suggestions can hide parser differences. CommonMark coverage is partial. |
| [`lexical.population`](../src/lexical/lexical_population.blood) → [`burst.search`](../src/geists/burst/burst_search.blood) → [`burst.detect`](../src/geists/burst/burst.blood) | Search expands a sparse weekly column into dense counts for the detector. [Rational cost bounds](../src/geists/burst/burst_bounds.blood) built on Blood big integers replace the relevant `Fraction` and `Decimal` operations. | Keep dated cohorts separate from observed additions. Preserve gaps, exact ties, [precision failures](burst.md) and resume behavior. Leave observation history, work budgets and publication in the host. |
| [`rng.seeded`, `sample` and `final_selection`](../src/session/rng.blood) | CPython 3.12-compatible MT19937 draws for `u64` seeds. Like GeistFabrik’s `VaultContext`, `sample` caps the requested size at the population. | Keep seed construction and draw order in the calling session. Compare the selected rows and the generator state used for the next draw. Carry the [MT19937 notice](notices/MT19937-LICENSE). |
| [CLI arguments](../src/cli/cli_args.blood) and [statistics](stats.md) | Application-specific parsing and summaries replace parts of `argparse` and `statistics`. | Preserve rejected flag combinations, exit status, stdout versus stderr, rounding and the distinction between eligible and all-note graphs. Extended model-quality metrics remain outside the port. |

### State and extensions

- **Storage.** [`storage.Store`](../storage/src/store.blood) owns the core schema. The importer creates `imported_sessions` independently. [Sync](../src/vault/sync.blood), [import](../src/history/import.blood) and [history reads](../src/history/import_history.blood) also expose or use `bsqlite` directly. Run `git grep -n 'bsqlite\.' -- src storage/src` before estimating a database swap. Isolate transactions, errors and the v15 reader first. Hold the sync lease across source publication and lexical observation. Keep [closed-copy import](import.md), native-day precedence and the single history snapshot. Never point a replacement writer at the reference database.
- **Journal.** [`journal.write` and `recover`](../src/history/journal.blood) coordinate SQLite with real Markdown files. Preserve the writer lock, pending generation, backup, file identity checks and handling of ambiguous recovery. Test exceptions as well as abrupt exits before and after publication. A database rollback alone cannot restore a hand edit.
- **Plugins.** [RF/1](plugins.md) is an existing process boundary. Separate [framing](../src/plugins/plugin.blood) and [payload types](sdk.md) from the [host](host.md) that owns deadlines, attempt receipts, disablement and recovery. A trusted replacement peer must pass the handshake, attempt ID, payload and exit checks. Linked Blood generators run in-process. Python modules loaded by GeistFabrik require a port to a [supported contract](extensions.md).

## Migrate one seam at a time

1. Record the old revision, package versions, model hashes, CPU settings and fixture identities. Pick a caller and an observable result. For example, give two search implementations the same packed rows and compare ordered IDs, scores and exact threshold decisions.
2. Keep the current implementation callable in a test driver. Put the proposed package behind a narrow adapter. For extraction, add a member to [the workspace](../workspace.blood) and use the local `storage` dependency in [the root package](../package.blood) as the path example. Keep filesystem access out of a numerical kernel. For adoption, inspect the package’s capabilities, license and transitive dependencies.
3. Run both implementations on independent copies of the same input. Exercise cold, warm, single-edit and interrupted runs. Only one implementation should publish to a given database. Never regenerate the expected results from the replacement.
4. Review persistent keys below. Change the relevant revision when old entries would be unsafe to reuse. Test reopening an old store and rolling back on a disposable copy. Preserve saved journals and historical observations.
5. Compare full sessions and the stored decisions behind them, then measure all five sizes on an idle host. Record the new package pin, notices, capability changes and [qualification evidence](../benchmarks/qualification/README.md) before removing the old path.

### Example — extracting the sampler

Move the integer stream and sampling algorithm together. Keep `session_seed` and the final selection policy in RoteFabrik. Sampling all candidates still advances the shared stream. `final_selection` preserves input order when everything fits and creates a fresh stream when sampling is needed. Collapsing those operations changes later suggestions.

Start with `blood test --frozen --engine vm --skip-tag native src/session/rng_tests.blood`. Move the [bit-stream tests](../src/session/rng_tests.blood) alongside the implementation where they can exercise private operations. Keep an application test against the [Mara fixture](../tests/fixtures/mara-01/expected.json). For January 31, 2024 the selected zero-based positions must remain `[3, 5, 12, 14, 0]` out of 25. Check the full pipeline as well as this small example.

### Persistent keys

| Current revision | Review when changing |
| --- | --- |
| [`notes-v4`](../src/vault/sync.blood) | Parsing, splitting and source interpretation |
| [`terms-v3`](../src/lexical/lexical.blood) | Unicode, markup, exclusions or phrase extraction. Re-extraction can affect the observed-additions baseline. |
| [`episodes-v1`](../src/geists/burst/burst_cache.blood) | Burst scoring, tie rules or resumable search state. The [disk probe](../verification/lexical_probe.blood) uses `resume`. The [CLI generator](../src/geists/burst/burst_geist.blood) calls `search` directly. |
| [`minilm-v3`](../src/search/semantic.blood) | Model, tokenizer, batching or inference semantics. Note and prompt keys include model and text hashes. The tokenizer digest is not a separate key field. |
| [`clusters-v3`](../src/clusters/cluster_history.blood) | Partitioning, vocabulary, tie handling, labels or the meaning of stored layouts |

### Focused checks

Run `tools/build` from the project root after [setup](testing.md). Export `RF_MODEL` with the verified model directory and `RF_IMPORT_MARA_DB` with a closed v15 copy. Without the latter, the import and statistics checks skip the recorded snapshot. Pick the row for the change, then run the release checks below.

| Change | Commands |
| --- | --- |
| Model and encoder | `tools/check-weights "$RF_MODEL/model.safetensors"`, `tools/check-tokenizer "$RF_MODEL/tokenizer.json"`, `tools/check-encoder "$RF_MODEL"` |
| Search and clusters | `tools/check-search "$RF_MODEL"`, `tools/check-clusters "$RF_MODEL"`, `tools/check-cluster-scale "$RF_MODEL"`, `tools/check-pipeline "$RF_MODEL"` |
| Text, grammar and sampling | `tools/check-notes`, `tools/check-nested "$PWD/build/rf"`, `tools/check-graph`, `tools/check-extensions`, `tools/check-session` |
| Observations and scoring | `tools/check-lexical`, `tools/check-burst`, `tools/check-temporal` |
| Storage and recovery | `tools/check-storage`, `tools/check-sync`, `tools/check-import`, `tools/check-journal`, `tools/check-models` (EveryState) |
| Peer and CLI contracts | `tools/check-plugins`, `tools/check-host`, `tools/check-density`, `tools/check-features`, `tools/check-stats`, `benchmarks/portability/check-peer` |

For a release, follow the [archive checklist](release-0.0.1.md). Run the [six profiles](../benchmarks/corpora/README.md) on the extracted executable. Keep the [live reference comparison](testing.md#live-command-comparison) separate from historical replays. A source-only test cannot certify which files were packaged.
