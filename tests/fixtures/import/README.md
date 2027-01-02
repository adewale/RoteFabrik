# Mara session history

The [sample notebook](../mara-01/input/) is enough for normal use. `rf init` creates `_rotefabrik/rote.db` in the vault. The optional `mara.db` is a **separate GeistFabrik v15 database** for migration tests. Git excludes both databases. Anyone with a closed copy of this fixture can reuse it across checkouts.

## Generate a fresh snapshot

Start in a [prepared RoteFabrik checkout](../../README.md#run-a-small-test-first) on Linux or an ARM Mac. Use Bash, `sha256sum`, jq and Node.js 24. The one-time capture uses a trusted external [GeistFabrik ca5ffd26](https://github.com/adewale/geist_fabrik/tree/ca5ffd26b09b4ad006852ac87ab82192a3d041ae) installation with its model files.

If you already have that installation, set `GF_MARA` to the absolute path of its `gf` executable and export `RF_MODEL` with the absolute path of its `models/all-MiniLM-L6-v2` directory. Skip the setup block and verify the files below.

For a fresh reference installation, use Git LFS and [uv](https://docs.astral.sh/uv/). Allow several GB for the external environment. These commands download the reference and its dependencies outside the RoteFabrik checkout.

```sh
set -eu
ref=$(mktemp -d /tmp/mara-reference.XXXXXXXX)
GIT_LFS_SKIP_SMUDGE=1 git clone --no-checkout https://github.com/adewale/geist_fabrik.git "$ref"
git -C "$ref" lfs install --local
GIT_LFS_SKIP_SMUDGE=1 git -C "$ref" checkout --detach ca5ffd26b09b4ad006852ac87ab82192a3d041ae
git -C "$ref" lfs pull --include="models/all-MiniLM-L6-v2/*"
(cd "$ref" && uv sync --locked --no-dev --python 3.12)
GF_MARA="$ref/.venv/bin/gf"
export RF_MODEL="$ref/models/all-MiniLM-L6-v2"
```

Verify the [two MiniLM checksums](https://github.com/adewale/RoteFabrik/blob/9226a80a59e8e07848c0d84b885de7b8189e25f5/docs/weights.md#L22-L28) in place. You can skip the separate clone in the model guide.

```sh
set -eu
(cd "$RF_MODEL" && sha256sum --check <<'EOF'
1377e9af0ca0b016a9f2aa584d6fc71ab3ea6804fae21ef9fb1416e2944057ac  model.safetensors
4084ce5afffa730ba5697e3e81ec5707e14b13ad1bace0cc43bb0bdb411cfdcf  tokenizer.json
EOF
)
```

From the same shell, run the [capture helper](../../../tools/stage-mara-history) on the tracked fictional sample. It has no option to read a personal vault.

```sh
set -eu
scratch=$(mktemp -d /tmp/mara-import.XXXXXXXX)
tools/stage-mara-history "$GF_MARA" "$scratch/history"
export RF_IMPORT_MARA_DB="$scratch/history/mara.db"
tools/check-import
```

The helper checks the 21 files against their manifest, stages them with fixed timestamps and runs `gf init` followed by `gf invoke VAULT --date 2024-01-31 --write` offline in UTC. A default write saves the five selected suggestions. Leave filtering and sampling enabled. On a Mac, the helper also turns off `cluster_mirror` in the scratch vault, because GeistFabrik [finds different clusters there](../../../docs/portability.md#geistfabrik-on-a-mac-is-not-the-recorded-reference). Once GeistFabrik exits, the helper refuses SQLite sidecars, checks integrity and verifies one session, three geists and [five exact texts](mara-01-texts.json) in block order. Only then does it publish the detached database to a new directory outside the checkout.

## Reuse and verify

For another checkout, export `RF_IMPORT_MARA_DB` with the same absolute path before running `tools/check-import`. Keep the file outside Git and move it to durable storage if you need it after temporary files expire. The [Blood test](../../../src/history/import_tests.blood) imports into scratch storage, checks the texts, retries and verifies the source is unchanged. Without this variable, only synthetic import cases run. Full qualification requires both this file and `RF_MODEL`.

The original snapshot had SHA-256 `18ee432a9d757be4d64d879fc62e3ebae71faa5121ff7d36c6f8704e37d51c12`. Timestamps and SQLite layout can change a new file's digest. The recorded texts remain fixed. The test compares the reported digest with the bytes supplied for that run. The v15 suggestions table does not preserve structured note references.
