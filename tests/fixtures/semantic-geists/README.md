# Recorded semantic prompts

These JSON files contain the raw rendered suggestion and ordered note links from three independent invocations of [GeistFabrik ca5ffd26b09b4ad006852ac87ab82192a3d041ae](https://github.com/adewale/geist_fabrik/tree/ca5ffd26b09b4ad006852ac87ab82192a3d041ae). Prompt text follows the [upstream licence](../GEISTFABRIK-LICENSE). The CPU runtime and model details are in [the embedding capture](../embeddings/README.md). External capture extracted each heading, text and references from the raw CLI output. Each run uses its own date seed.

| Geist | Session | Vault |
|---|---|---|
| cluster_mirror | 2024-01-31 | January default KeyBERT run from the [Orchard and Planets capture](../clusters/README.md) |
| surprisal | 2024-02-01 | An isolated copy of the completed January [Mara capture](../embeddings/README.md) |
| attention_shift | 2025-02-01 | Same copy after rotating the nineteen non-template files |

For the latter two sessions the original commands were

```sh
gf invoke "$vault" --date 2024-02-01 --no-filter --geist surprisal
# Rotate the synthetic inputs as described below.
gf invoke "$vault" --date 2025-02-01 --no-filter --geist attention_shift
```

In zero-based [binary path order](../embeddings/paths.json) give file i the original contents of file (i + 7) modulo 19, leaving both templates untouched. Alias targets change even when a path stays the same. The [probe](../../../verification/semantic_geists_probe.blood) replays the two relevant observations directly. The excluded January snapshot predates the February observation selected by the 180-day rule. [SHA256SUMS](SHA256SUMS) pins the outputs.
