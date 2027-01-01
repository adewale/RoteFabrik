# RoteFabrik

RoteFabrik reads an Obsidian vault and suggests connections between notes. It runs locally in Blood. The reference is [GeistFabrik ca5ffd26](https://github.com/adewale/geist_fabrik/tree/ca5ffd26b09b4ad006852ac87ab82192a3d041ae). All 42 bundled code geists and three Tracery grammars are available. Code geists compile into the CLI. The density analyser also runs as a standalone compiled plugin. Two more executables demonstrate metadata and vault query extensions.

**Start on a scratch copy.** RoteFabrik owns `_rotefabrik/`. It keeps a separate index, embeddings, receipts and session history. Both programs use the same journal filenames. Preview updates managed state. Only `--write` creates a journal entry. Do not use `--force` on a journal you want to keep.

Read the [product specification](SPEC.md) for behaviour and limits, and the [implementation plan](PLAN.md) for the build sequence, swarm workflow and release checks.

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

## Compatibility results

The [larger-vault study](docs/scale.md) found raw suggestion and history differences beyond the original samples. See the [port audit](benchmarks/scale/audit.md) and [platform and plugin checks](docs/portability.md) for remaining limits.

[Read the full comparison](docs/comparison.md) for all eight recorded sessions, test totals, measured speedups, memory and storage deltas. The [benchmark guide](benchmarks/README.md) includes the exact commands and sample definitions.

## Verify locally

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
