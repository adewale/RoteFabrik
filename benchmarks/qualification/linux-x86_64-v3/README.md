# RoteFabrik 0.0.1 for Linux x86-64-v3

Check the [release page](https://github.com/adewale/RoteFabrik/releases/tag/v0.0.1) for available downloads. See the [Linux guide](../../../docs/distribution.md) for installation or [build from source](../../../README.md#build). The minimum requirements are an x86-64-v3 processor and glibc 2.38. AVX-512 is optional. The model is a separate download.

[Source at v0.0.1](https://github.com/adewale/RoteFabrik/tree/377d849a5526834d5f937c8e880539b748486fff) · [Build](BUILD.txt) · [Archive SHA-256](RoteFabrik-0.0.1-linux-x86_64-v3.tar.gz.sha256) · [File hashes](SHA256SUMS)

## What passed

The checks used one extracted, read-only copy of the tagged Linux package. Its CLI has SHA-256 `9778ad390c67e0dc3fdc491317db18253caf2393c0f62a55d169ea29a4e73c26`.

- The CLI reported version 0.0.1, listed 45 geists, ran the compiled link density plugin and saved and replayed a journal without changing the input notes. It refused a symlinked vault, a missing grammar and a non-executable plugin.
- All 1,920 embedding components agreed bit for bit across the portable control and the packaged CLI with AVX-512 disabled and enabled. The corpus runs used `RF_AVX512=1`.
- [29 live command pairs](commands.json) matched [GeistFabrik 5466be6](https://github.com/adewale/geist_fabrik/tree/5466be6e710a17036e8c592317b383c2b4fb9643) across 107 ordered results. The checker rejected [11 altered outputs](controls.json).
- The [six profiles](corpora/) matched all 1,180 comparisons over 146 steps and 5,595 ordered positions, including repeats. The [historical references](../../corpora/README.md) cover weekly temporal snapshots and monthly sessions. The 32-week large profile checks two lexical histories. Only the first two weeks cover the wider set of temporal generators.
- Separate [full-registry replays](scale/) checked all 45 geists against the archived GeistFabrik output. At 128, 1,024, 4,096, 5,001 and 10,000 notes, all 451 ordered positions matched. No database comparison was requested for these replays.

## How to verify

Run `node benchmarks/corpora/check-candidate.cjs benchmarks/qualification/linux-x86_64-v3` and `tools/check-readme --docs-only` from the repository root. To repeat the runs on a fresh extraction, follow the [release checklist](../../../docs/release-0.0.1.md#recheck-a-final-archive).

The [Linux timings](../matrix-0bc1fe3/README.md) belong to an earlier executable. Compared with the [previous package](../matrix-0bc1fe3/licensed/SHA256SUMS), only `rf` and `BUILD.txt` changed in the manifest. The tagged CLI explains how to correct a symlinked vault path. This report records compatibility only.
