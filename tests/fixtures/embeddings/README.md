# Mara semantic embeddings

These are recorded outputs on the 21 fictional [Mara notes](../mara-01/input). The source material is covered by the adjacent [GeistFabrik notice](../GEISTFABRIK-LICENSE). This capture used [GeistFabrik ca5ffd26b09b4ad006852ac87ab82192a3d041ae](https://github.com/adewale/geist_fabrik/tree/ca5ffd26b09b4ad006852ac87ab82192a3d041ae). The historical suggestion receipt in `mara-01` has a separate provenance.

Each entry in `paths.json` maps by zero-based position to `N.f32`. Every file contains the 1,536 original bytes of one database BLOB, 384 little-endian IEEE 754 binary32 components without a header. These are semantic vectors before adding temporal features. Both templates and the full Journal.md are present. The raw inputs, including frontmatter, were compared byte for byte with the text recorded for each path.

## Capture

The original upstream CLI was run in a separate checkout on Linux x86-64 with the bundled model, CPU-only Torch 2.16.0+cpu, Sentence Transformers 6.3.0, Transformers 5.27.1 and CPython 3.12.14. These versions describe the external reference environment. RoteFabrik builds and tests run without this environment.

The capture used a fresh copy of `tests/fixtures/mara-01/input` as `$vault` and the unmodified upstream CLI.

```sh
export GEISTFABRIK_OFFLINE=1 HF_HUB_OFFLINE=1 OMP_NUM_THREADS=1 OPENBLAS_NUM_THREADS=1
gf init "$vault"
gf invoke "$vault" --date 2024-01-31 --no-filter --geist link_density_analyser
```

An external Node SQLite reader projected the following rows from `_geistfabrik/vault.db` in binary filename order.

```sql
SELECT note_path, embedding FROM embeddings ORDER BY note_path
```

File digests are in [SHA256SUMS](SHA256SUMS). The model weights and tokenizer match the digests in the [upstream notice](https://github.com/adewale/geist_fabrik/blob/ca5ffd26b09b4ad006852ac87ab82192a3d041ae/models/all-MiniLM-L6-v2/NOTICE). Keep reference outputs immutable. To reproduce the comparison offline, run [the encoder check](../../../docs/encoder.md) with local copies of both data files.
