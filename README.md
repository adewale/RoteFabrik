# RoteFabrik

A local-first divergence engine for Obsidian vaults, written in Blood. It aims to ask surprising, reproducible questions about your notes while keeping the source files untouched.

**Stage — verification prototype.** The target is behavioural compatibility with [GeistFabrik at ca5ffd2](https://github.com/adewale/geist_fabrik/tree/ca5ffd26b09b4ad006852ac87ab82192a3d041ae). There is no vault CLI yet. Do not point experiments at personal vaults.

## Design

- Keep application code, inference, indexing, tests of application behaviour and executable plugins in Blood. No Python step in the build, tests or runtime. Use the existing MiniLM weights as data.
- Link built-in geists into the engine. Run independently compiled Blood plugins as versioned, trusted executables. The host owns timeouts, sampling, query services and persistence. A separate process contains failures but does not sandbox a plugin.
- Keep YAML Tracery grammars as data. Preserve the three extension roles of geists, metadata providers and vault functions. Existing Python plugins need rewriting.
- Distinguish previews (which may update managed state) from journal writes. Keep source notes read-only. Import historical evidence from a copy before choosing a storage migration.
- Use developer tooling for coordination and verification outside the shipped application. Pin the pre-alpha compiler and review upgrades against fixed tests.

## First useful milestone

Use a tiny synthetic vault to reproduce the ordered graph and link-density suggestions for a fixed session. Compare raw candidates before filtering. An end-to-end default preview also needs inference for semantic filters.

The independent feasibility experiments are MiniLM inference from safetensors, durable database recovery, and compiled plugin lifecycle handling. Each needs evidence before it becomes a dependency of a release.

## Run the prototype

Install [Blood 0.0.29](https://github.com/anomalyco/blood/releases/tag/v0.0.29), Clang 16 or later for native builds and [EveryState 0.4.14](https://www.npmjs.com/package/everystate/v/0.4.14). Put `blood` and `everystate` on PATH. The verification scripts use a POSIX shell, awk, sed, mktemp and jq. With those tools installed, run the checks locally and offline before integrating each change.

```sh
tools/check              # graph checks, VM and native tests, seed sweep and models
tools/ready              # work whose prerequisites are complete
blood run rotefabrik.trace.main  # JSON Lines from two competing attempts
```

The prototype contains calendar seeds, ordered graph neighbourhoods, and a serialized attempt handler. Fixed examples cover two source-derived GeistFabrik contracts. Recorded differential testing and full vault processing are still ahead.

| Start here | Purpose |
|---|---|
| [Roadmap](ROADMAP.md) and [task log](LOG.md) | Inspect dependencies, owners, completed work and evidence |
| [Agent instructions](AGENTS.md) | Claim work, coordinate branches, checkpoint and review |
| [Testing](docs/testing.md) | Generate and shrink cases, capture fixtures and decide compatibility |
| [State-machine audits](docs/audits.md) | Use the audit prompt, replay two failure schedules and interpret model bounds |
