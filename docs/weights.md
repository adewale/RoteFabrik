# MiniLM weights

RoteFabrik loads the exact [GeistFabrik all-MiniLM-L6-v2 snapshot](https://github.com/adewale/geist_fabrik/tree/ca5ffd26b09b4ad006852ac87ab82192a3d041ae/models/all-MiniLM-L6-v2). The upstream revision is `c9745ed1d9f207416be6d2e6f8de32d1f16199bf`. See the model's [Apache 2.0 notice and checksums](https://github.com/adewale/geist_fabrik/blob/ca5ffd26b09b4ad006852ac87ab82192a3d041ae/models/all-MiniLM-L6-v2/NOTICE). Keep these third-party files outside the RoteFabrik checkout.

## Set up the model

The [sample question](../README.md#try-it) works without a model. For semantic suggestions and the default session, set `RF_MODEL` to a directory with **both** `model.safetensors` and `tokenizer.json`. RoteFabrik checks the files and runs the model locally.

If you already have GeistFabrik with its weights installed, reuse its `models/all-MiniLM-L6-v2` directory. Otherwise, install [Git LFS](https://git-lfs.com/) and run these commands from the RoteFabrik checkout. They put the reference files in a new sibling directory. You do not need to install GeistFabrik or Python.

```sh
git lfs version
GIT_LFS_SKIP_SMUDGE=1 git clone --no-checkout https://github.com/adewale/geist_fabrik.git ../rf-model
git -C ../rf-model lfs install --local
GIT_LFS_SKIP_SMUDGE=1 git -C ../rf-model checkout --detach 5466be6e710a17036e8c592317b383c2b4fb9643
git -C ../rf-model lfs pull --include="models/all-MiniLM-L6-v2/*"
export RF_MODEL="$(cd ../rf-model/models/all-MiniLM-L6-v2 && pwd)"
```

Check the files before running a session. A small text file starting with `version https://git-lfs.github.com` is a pointer. If you see one, check Git LFS access and repeat the pull.

```sh
(cd "$RF_MODEL" && sha256sum --check <<'EOF'
1377e9af0ca0b016a9f2aa584d6fc71ab3ea6804fae21ef9fb1416e2944057ac  model.safetensors
4084ce5afffa730ba5697e3e81ec5707e14b13ad1bace0cc43bb0bdb411cfdcf  tokenizer.json
EOF
)
```

Keep `RF_MODEL` set in the shell that runs `rf`, or pass `--model DIR`. Once these files and the build are in place, you can disconnect.

## Smoke test

Run the optional smoke test with Blood 0.0.30.

```sh
tools/check-weights "$RF_MODEL/model.safetensors"
```

A successful run reports 103 tensors, 22,713,216 finite F32 values and SHA-256 `1377e9af0ca0b016a9f2aa584d6fc71ab3ea6804fae21ef9fb1416e2944057ac`. The native smoke also checks the first and last payload words independently against `0x3e2d9c09` and `0xbc686000`. A short Git LFS pointer fails the length check. No model download occurs.

## Reader contract

- `rotefabrik.minilm.load_weights(path)` reads a regular file once via `std.sys.Fs`, capped at the pinned 90,864,192 bytes. It verifies the size and digest of those same bytes before decoding.
- The [safetensors directory](https://github.com/huggingface/safetensors#format) starts with an unsigned little-endian length. The decoder checks it against both the remaining input and 64 KiB before slicing. The reference header uses 11,320 bytes. JSON depth is limited to three. Metadata must have unique string keys and string values.
- The expected tensor set follows [config.json](https://github.com/adewale/geist_fabrik/blob/ca5ffd26b09b4ad006852ac87ab82192a3d041ae/models/all-MiniLM-L6-v2/config.json) and the pinned header. Five embedding tensors, sixteen tensors per encoder layer across six layers and two pooler tensors must match by name, rank, dimensions and dtype. Byte lengths come from those fixed shapes. Sorting the spans by start must yield a complete partition of the payload without gaps, overlaps or extra bytes.
- `weights.tensor(name)?` returns a borrowed contiguous `[f32]` in row-major order. Linear matrices use `[output, input]`. The owner keeps one decoded float buffer. The input file bytes and output floats coexist during loading, about 173 MiB combined before runtime overhead.
- Tokenisation and inference are separate milestones. Loading the pooler parameters does not choose the sentence pooling strategy. The reference sentence model uses masked mean pooling and normalization.

## Offline regression coverage

`tools/check` runs a synthetic two-tensor fixture on both engines. It exercises lengths, malformed JSON, duplicates, rank and width mismatches, hostile offsets, non-finite values and out-of-order directory entries. A tape property compares variable offsets against the only two legal layouts of a 12-byte payload.

Removing the contiguity check during development produced a counterexample at seed 5. Shrinking gave spans `[1,9)` and `[8,12)`. The first byte is unused while byte 8 is claimed twice, even though both lengths and the final offset match. A fixed regression keeps that case. Replay on the pinned toolchain with the guard restored should pass.

```sh
blood test --replay 'bt1_71_rotefabrik.minilm.only the exact partition of 12 payload bytes is valid_5_8_1' --engine vm
```
