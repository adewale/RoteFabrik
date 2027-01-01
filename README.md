# RoteFabrik

RoteFabrik reads an Obsidian vault and suggests connections between notes. It runs locally in Blood. The reference is [GeistFabrik ca5ffd26](https://github.com/adewale/geist_fabrik/tree/ca5ffd26b09b4ad006852ac87ab82192a3d041ae). All 42 bundled code geists and three Tracery grammars are available. Code geists compile into the CLI. The density analyser also runs as a standalone compiled plugin. Two more executables demonstrate metadata and vault query extensions.

**Start on a scratch copy.** RoteFabrik owns `_rotefabrik/`. It keeps a separate index, embeddings, receipts and session history. Both programs use the same journal filenames. Preview updates managed state. Only `--write` creates a journal entry. Do not use `--force` on a journal you want to keep.

See the [benchmarks against GeistFabrik](#benchmarks-against-geistfabrik) for speed, memory use and output agreement. The [product specification](SPEC.md) covers behaviour and limits. The [implementation plan](PLAN.md) describes the build sequence, swarm workflow and release checks. See [Porting lessons for teams using AI agents](Porting_lessons.md) for a practical guide to reproducing behaviour and measuring a port.

## Build

Use [Blood 0.0.29](https://github.com/anomalyco/blood/releases/tag/v0.0.29) and Clang 16 or later. The tested platform is Linux x86-64 with Clang 19. Fetch the locked Blood packages once and build offline.

```sh
blood pkg fetch --frozen
export BLOOD_OFFLINE=1
tools/build
build/rf list
```

Keep the `grammars` directory and these executables together under `build`.

| Executable | Purpose |
| --- | --- |
| `rf` | Vault CLI with the built-in geists and semantic model |
| `link_density_analyser` | Standalone RF/1 suggestion plugin |
| `words_1` | Metadata provider for word counts |
| `hubs_1` | Vault query provider for hub IDs |

**Upgrading an existing index.** Keep the [model files](docs/weights.md) available for the first semantic refresh. The [updated encoder](docs/encoder.md#cpu-floating-point-behavior) recomputes `minilm-v1` and `minilm-v2` entries under `minilm-v3`. Existing historical observations stay in the database.

The application uses Blood throughout, including MiniLM inference, tokenizer, clustering and bsqlite. It needs no Python, model service or network connection at runtime. There are no GitHub Actions workflows.

## Try it

This small example needs no model and returns three prompts.

```sh
vault=$(mktemp -d)
cp -R fixtures/density/input/. "$vault/"
build/rf init "$vault"
build/rf invoke "$vault" --date 2024-01-31 --geist link_density_analyser --no-filter
build/rf stats "$vault" --json
build/rf validate "$vault"
```

For a complete session, point `RF_MODEL` or `--model` to the materialized [all-MiniLM-L6-v2 directory](https://github.com/adewale/geist_fabrik/tree/ca5ffd26b09b4ad006852ac87ab82192a3d041ae/models/all-MiniLM-L6-v2) containing the pinned `model.safetensors` and `tokenizer.json` files. A Git LFS pointer is insufficient. RoteFabrik verifies both files on load.

```sh
export RF_MODEL=/absolute/path/to/all-MiniLM-L6-v2
build/rf invoke "$vault" --date 2024-01-31
build/rf invoke "$vault" --date 2024-01-31 --explain
build/rf invoke "$vault" --date 2024-01-31 --full --json
build/rf nearest "$vault" --note Hub.md --count 3
```

Use `--geists ID,ID` to pick a subset. `--no-filter` bypasses filtering and final sampling. `--full` keeps every filtered prompt. The default is up to five. A semantic geist still needs the model in raw mode. Consult `build/rf --help` for flags and the [preview guide](docs/preview.md) for writes, session replay and diff.

## Migration and limits

1. Copy the vault and create a consistent standalone backup of the closed v15 SQLite database.
2. Review [settings](docs/config.md). A local `_rotefabrik/config.yaml` overrides `_geistfabrik/config.yaml`. Use [the example](fixtures/config/custom.yaml) to start a local file.
3. Run `build/rf import-history "$vault" --source /path/to/backup.db` for historical novelty and evidence. The [importer](docs/import.md) never edits the original file. It does not reconstruct links absent from upstream history, copy old embeddings or convert executable plugins.
4. Rebuild custom providers against the [compiled plugin API](docs/sdk.md) and [extension contract](docs/extensions.md). Only pass paths you trust. An external metadata provider can read eligible note bodies.

Compatibility covers the [recorded contracts](docs/testing.md) and [measured workloads](docs/comparison.md). The two CLIs have different flags and output formats. RoteFabrik has its own database schema, a smaller stats report and an in-memory search backend. Settings for upstream modules and sqlite-vec do not load external code. See the individual guides for numerical, Markdown, Unicode and filesystem limits.

## Benchmarks against GeistFabrik

**At 10,000 notes, RoteFabrik took 39.0% less time on first invocation and ran 11.07× faster on repeat.** All three fresh pairs matched on ordered results and checked database state. RoteFabrik used less time and peak memory in all 18 phase comparisons. The database was 10.7% larger.

Times are medians of three pairs per size with the full registry, shown as **GeistFabrik → RoteFabrik**. First invocation includes process startup and excludes initialization. Repeat launches a new process against the populated database. The two smaller sizes used an earlier build, so changes across rows reflect both size and implementation.

| Notes | First (s) | Time saved | Repeat (s) | Repeat speedup | First peak RSS | Database size |
| ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 4,096 | 61.01 → 49.44 | 19.0% | 15.66 → 1.77 | 8.84× | −65.3% | +11.2% |
| 5,001 | 89.72 → 65.04 | 27.5% | 31.27 → 2.31 | 13.52× | −54.9% | +11.6% |
| 10,000 | 201.34 → 122.91 | 39.0% | 73.61 → 6.65 | 11.07× | −45.0% | +10.7% |

Including initialization, median time to first result at **10,000 notes** was 229.59 seconds for GeistFabrik and 124.60 for RoteFabrik. Returning all filtered results with `--full` took 73.10 versus 6.69 seconds on the populated database. All 45 generators completed. Each pair matched 50 raw results, 32 filtered results, five selections, five repeats and three isolated density results. The [first attempt](benchmarks/qualification/large-v2/README.md) matched those outputs but dropped two assignments. After the fix, both engines assigned the same 7,599 paths across all 290 distinct stored label groups.

The [10,000-note measurements](benchmarks/qualification/large/README.md) used dbde446. The [4,096 and 5,001 measurements](benchmarks/qualification/guarded/README.md) used 5344ba5 and covered raw output, selections, repeats, density and stored state. Only the newer run checked every generator's outcome and all filtered rows before sampling. Both studies used short synthetic notes, Linux x86-64 with a four-CPU quota, the [opt-in AVX-512 build](docs/encoder.md#optional-avx-512-projections) and `RF_AVX512=1`. Both engines ran offline with identical model files. GeistFabrik's [installed package versions](benchmarks/qualification/large/reference-packages.txt) differed from its lockfile.

[Raw timings](benchmarks/qualification/large/samples.csv) · [All phase deltas](benchmarks/qualification/large/deltas.csv) · [Database sizes](benchmarks/qualification/large/databases.csv) · [Coverage and comparisons](benchmarks/qualification/large/evidence.json) · [Verification procedure](benchmarks/qualification/README.md#auditing-a-10000-note-run)

### Other compatibility checks

**Fresh replay.** With a new index and embeddings for each of [five retained vaults](benchmarks/qualification/minilm-v3/fresh.json), dbde446 matched **214/214 raw suggestions, 25/25 default selections and 162/162 stored label groups**. All 5,926 semantic vectors passed tolerance. All calendar components matched bit for bit. The two [24-month Mara histories](benchmarks/qualification/minilm-v3/README.md#replayed-upstream-histories) matched at all 144 recorded output stages. The [10,000-file lexical check](benchmarks/corpora/terms/README.md) matched all 10,141,507 path-term counts. These are separate tests with different scopes.

**Temporal replay.** The [semantic and lexical profiles](benchmarks/qualification/minilm-v3/README.md#replayed-upstream-histories) matched 924/924 calls across 32 weeks each at 128 and 1,000 initial notes and two weeks at 10,000. The separate 32-week lexical run at 10,000 notes matched [64/64 calls and 165/165 ordered suggestions](benchmarks/qualification/minilm-v3/large.json) against results recorded from GeistFabrik ca5ffd26. An older archive matched only 9/64 calls. It predates changes to the reference algorithm.

<details>
<summary>Historical results before the parser, grouping and encoder repairs</summary>

The following table describes the earlier build. Its timings and discrepancies belong together.

RoteFabrik used **67–69% less peak memory** on the first invocation across all five vaults below. Its speed advantage shrank as the synthetic vault grew.

- At **1,024 notes**, the two CLIs effectively tied on the first invocation. RoteFabrik was **4.90× faster** on repeat.
- At **4,096 notes**, RoteFabrik took **66.2% longer** on the first invocation and **14.8% longer** on repeat. This single pair produced different suggestions, so it cannot establish a precise crossover point.

Read time and memory figures as **GeistFabrik / RoteFabrik**. Both default invocations include CLI startup and exclude `init`. The repeat starts a new process on the same database. Peak RSS measures resident memory during the first invocation. Rows with three pairs report medians.

| Notes | Pairs | First (s) | Repeat (s) | Peak RSS (MiB) | Default matches | Raw matches |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 128 | 3 | 16.897 / 5.445 | 10.863 / 0.920 | 619.8 / 193.4 | 5/5 | 37/38 |
| 512 | 3 | 25.580 / 18.907 | 13.426 / 1.733 | 644.3 / 201.3 | 5/5 | 41/44 |
| 1,024 | 3 | 25.767 / 25.674 | 13.114 / 2.676 | 651.5 / 213.3 | 5/5 | 43/46 |
| 4,096 | 1 | 61.680 / 102.490 | 16.677 / 19.153 | 882.3 / 288.8 | 4/5 | 46/50 |
| 166 (narrative) | 1 | 17.629 / 13.847 | 10.601 / 1.215 | 645.4 / 198.5 | 5/5 | 34/36 |

**Output agreement.** Across these five vaults, **24/25 default suggestions (96%)** and **201/214 unfiltered suggestions (93.9%)** matched in wording, position and ordered note references. Each vault counts once per mode. The [differences](benchmarks/scale/differences.json) came from `cluster_mirror` and `word_burst`.

**Workloads.** The four synthetic vaults contained 25,588–845,516 bytes of Markdown. The human-written narrative vault contained 83,990 bytes. Both CLIs ran offline on the same Linux x86-64 host with a four-CPU quota and the same MiniLM weights. Some [installed GeistFabrik package versions](docs/comparison.md#measurement-conditions) differed from its [lockfile](https://github.com/adewale/geist_fabrik/blob/ca5ffd26b09b4ad006852ac87ab82192a3d041ae/uv.lock).

The [original samples](docs/comparison.md) contained just 9–21 notes. RoteFabrik matched **112/112** ordered suggestions across eight sessions and ran 5.70–9.74× faster on first invocation. The original [10,000-note test](docs/scale.md#indexing-and-fresh-density-previews) covered only indexing and link density. Both programs returned the same three suggestions, but GeistFabrik saved 10,000 session vectors and RoteFabrik saved none.

[Full scale study](docs/scale.md) · [Raw timings](benchmarks/scale/samples.csv) · [Deltas](benchmarks/scale/deltas.csv) · [Reproduction steps](benchmarks/scale/README.md) · [Port audit](benchmarks/scale/audit.md) · [Platform and plugin checks](docs/portability.md)

</details>

## Verify locally

For a full local run, provide `RF_MODEL` and a detached `RF_IMPORT_MARA_DB` and run [tools/qualify](tools/qualify). See the [separate corpus runner](benchmarks/corpora/README.md) for upstream history checks. All checks run locally.

The developer scripts use shell, awk, jq, GNU core utilities and [EveryState 0.4.14](https://www.npmjs.com/package/everystate/v/0.4.14). Run the model checks with `RF_MODEL` set as above.

```sh
tools/check
tools/build
tools/check-compat
tools/check-session
tools/check-encoder "$RF_MODEL"
tools/check-search "$RF_MODEL"
tools/check-clusters "$RF_MODEL"
tools/check-pipeline "$RF_MODEL"
tools/ready
```

| Guide | What it covers |
| --- | --- |
| [Roadmap](ROADMAP.md) and [task log](LOG.md) | Dependencies, claims, branches and acceptance evidence |
| [Swarm instructions](AGENTS.md) and [state-machine audits](docs/audits.md) | Independent review, EveryState models, counterexamples and trace replay |
| [Weights](docs/weights.md), [tokenizer](docs/tokenizer.md), [encoder](docs/encoder.md) and [search](docs/search.md) | Local inference and vector checks |
| [Storage](docs/storage.md), [sync](docs/sync.md) and [journal](docs/journal.md) | Cache invalidation, crash recovery and publication |
| [Lexical history](docs/lexical.md), [bursts](docs/burst.md) and [clusters](docs/clusters.md) | Evidence windows, weekly populations and partitioning |
| [Plugin host](docs/host.md) | Deadlines, protocol validation and durable status |
