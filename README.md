# RoteFabrik

A local divergence engine for Obsidian vaults, written in Blood. It reads Markdown and suggests connections between notes. The compatibility target is [GeistFabrik ca5ffd2](https://github.com/adewale/geist_fabrik/tree/ca5ffd26b09b4ad006852ac87ab82192a3d041ae).

**Development build. Use a scratch copy.** RoteFabrik stores its own index, receipts and saved sessions under `_rotefabrik/`. It does not import the existing GeistFabrik database. Both applications use the same journal filenames. Preview is the default. Only use `--write` on a copy where you intend to create a journal.

## Build locally

Install [Blood 0.0.29](https://github.com/anomalyco/blood/releases/tag/v0.0.29) and Clang 16 or later. This build was tested on Linux x86-64 with Clang 19. The pinned package graph includes YAML and bsqlite. Fetch it once, then build offline.

```sh
blood pkg fetch --frozen
export BLOOD_OFFLINE=1
tools/build
build/rf --help
```

Keep the compiled plugins beside `build/rf`. The application, plugins, model inference and tests of their behaviour are pure Blood. No Python interpreter, model service or GitHub Actions runner is needed. The local developer tools use shell, awk, jq, GNU core utilities and [EveryState 0.4.14](https://www.npmjs.com/package/everystate/v/0.4.14).

## Try a reproducible session

```sh
vault=$(mktemp -d)
cp -R fixtures/density/input/. "$vault/"
build/rf init "$vault"
build/rf invoke "$vault" --date 2024-01-31 --geist link_density_analyser --no-filter
build/rf stats "$vault" --json
build/rf validate "$vault"
```

Expect three suggestions. The first groups Alder, Dogwood and Birch. The next two name Gum and Cedar. The first invocation reads nine files and launches the compiled link-density analyser. It uses the calendar date for deterministic sampling. The [preview guide](docs/preview.md) explains managed writes, JSON output, replay and safety limits.

## Verification

```sh
tools/check                     # combined offline verification
tools/ready                     # unclaimed tasks with all prerequisites met
tools/check-encoder "$MODEL"    # optional local MiniLM directory
tools/check-search "$MODEL"     # cold, warm, edit, stale and deletion checks
```

The model directory needs the pinned `model.safetensors` and `tokenizer.json` data files. They are never fetched by the application. See [weights](docs/weights.md), [tokenization](docs/tokenizer.md), [inference](docs/encoder.md) and [search](docs/search.md). The raw density preview needs neither file.

| Guide | What it covers |
|---|---|
| [Roadmap](ROADMAP.md) and [task log](LOG.md) | Dependency graph, branch claims and evidence |
| [Agent instructions](AGENTS.md) | Swarm worktrees, checkpoints, review and integration |
| [Compatibility testing](docs/testing.md) | Reference fixtures, seeded properties and known gaps |
| [State-machine audits](docs/audits.md) | EveryState models, counterexamples and trace replay |
| [Storage](docs/storage.md), [sync](docs/sync.md) and [journal](docs/journal.md) | Schema decision, cache invalidation, crash cuts and recovery |
| [Plugin API](docs/sdk.md) and [process host](docs/host.md) | RF/1, reply validation, deadlines and receipt semantics |
