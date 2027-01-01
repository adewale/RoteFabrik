# MiniLM weights

RF-020 loads the exact [GeistFabrik all-MiniLM-L6-v2 snapshot](https://github.com/adewale/geist_fabrik/tree/ca5ffd26b09b4ad006852ac87ab82192a3d041ae/models/all-MiniLM-L6-v2). The upstream revision is `c9745ed1d9f207416be6d2e6f8de32d1f16199bf`. See the model's [Apache 2.0 notice and checksums](https://github.com/adewale/geist_fabrik/blob/ca5ffd26b09b4ad006852ac87ab82192a3d041ae/models/all-MiniLM-L6-v2/NOTICE). Keep these third-party files outside the RoteFabrik checkout.

Run the optional smoke test with Blood 0.0.29 and a local, materialized copy of the Git LFS object.

```sh
tools/check-weights /path/to/all-MiniLM-L6-v2/model.safetensors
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
