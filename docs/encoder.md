# CPU MiniLM inference

RF-080 encodes a batch of strings into 384-component semantic vectors. It runs entirely in Blood. The model directory must contain the materialized [weights](weights.md) and [tokenizer](tokenizer.md). No model files are checked in or downloaded.

```sh
tools/check-encoder /path/to/all-MiniLM-L6-v2
```

## Calling the encoder

```blood
let weights = rotefabrik.minilm.load_weights(weights_path)?
let tokenizer = rotefabrik.wordpiece.load_tokenizer(tokenizer_path)?
let vectors = rotefabrik.encoder.encode_batch(weights, tokenizer, texts)?
```

Load both files once and reuse them. Pass a `Vec<str>` in the desired order. The result is a `Vec<Vec<f32>>` in the same order. Each string is a single input to the model. Empty input lists return no rows. The [reference encoder](https://github.com/adewale/geist_fabrik/blob/ca5ffd26b09b4ad006852ac87ab82192a3d041ae/src/geistfabrik/embeddings.py#L656-L659) uses full note content.

The implementation processes each row serially, omitting the right-padding suffix before the first transformer layer. Real tokens cannot attend to the omitted keys. Delimiters participate in attention and pooling. Each of the six encoder layers uses 12 attention heads of width 32, residuals, layer normalization and a 1,536-wide feed-forward layer with erf GELU. Dense projections reuse each eight-lane SIMD weight load across four tokens. Attention stores one softmax row at a time. The sentence vector is the mean of the final token states, normalized to unit length. Unusable norms fail explicitly.

## Evidence

Ordinary tests exercise SIMD projections against exact scalar products, including incomplete groups of four, population variance, stable softmax, GELU, uniform attention and masked pooling. `tools/check-encoder` verifies the input and [reference digests](../fixtures/embeddings/README.md), builds a release binary, then re-encodes all 21 notes. It requires finite vectors, squared norms within 0.00001 of one, cosine at least 0.99999 and absolute component error at most 0.0001. All 20 neighbours of each note must remain in the same order with ties resolved by earlier path. No pair may change sides of the 0.30, 0.50 or 0.85 cosine cutoffs. These are diagnostic thresholds, including GeistFabrik's default 0.85 similarity threshold.

On Linux x86-64 with Blood 0.0.29 and Clang 19, the recorded minimum cosine was 0.9999999999994439. The largest absolute component error was about 2.12 × 10⁻⁷. All rankings and all 630 threshold decisions on the 210 pairs agreed. One shared-host run measured 1,012 ms to load, 8,123 ms for the batch and 183,037,952 bytes peak process RSS. Another under concurrent compilation took 24,083 ms for the batch. Times exclude compilation and fixture comparison, and vary with host load. These observations apply only to this fixture and platform.

## Parallel execution

The CLI provides Blood's task pool at entry. Note refresh, KeyBERT and the
filter use ordered parallel encoding for batches of two or more. The encoder
uses up to four chunks and returns vectors in input order. Scalar and tiled
projections accumulate the dot product in the same order. The serial batch
API remains available. The model is loaded only on a cache miss within each
phase. Separate phases may each load it during a cold invocation.

## Optional AVX-512 projections

The default Linux x86-64 build uses x86-64-v3. An optional build keeps
that baseline and uses x86-64-v4 only for the guarded projection. Set
`RF_AVX512=1` to request it for uncached batches of multiple notes.
Blood checks CPU and OS support at runtime. If the check fails, the
encoder uses the portable path. Short sequences, single inputs and
phrase labels also keep the portable path.

These commands use Blood 0.0.29 and Clang 19 on Linux x86-64. Run them
from the repository root on a machine with OS-enabled AVX-512F, BW, CD,
DQ and VL. The ordinary build provides the grammars and peers. Disabling
object caching during verification avoids reusing earlier builds.

```sh
tools/build
tools/test-avx512
(
    export RF_AVX512_CC="${BLOOD_CC:-clang}"
    export BLOOD_CPU=x86-64-v3 BLOOD_OBJ_CACHE=0
    export BLOOD_CC="$PWD/tools/cc-avx512"
    RF_AVX512=1 tools/check-encoder "$RF_MODEL"
    blood build --release --frozen rotefabrik.cli.main -o build/rf-avx512
)
RF_AVX512=1 build/rf-avx512 invoke /path/to/vault --date 2026-01-31
```

The optional probe compares every component to the same binary's
portable path bit for bit, then checks the GeistFabrik fixtures. Also
compare stored embeddings and labels against a separate ordinary build.
Compiling the whole program for v4 changed stored embeddings even when
both paths in the v4 binary agreed. Use fresh vault copies for these
checks because cached embeddings bypass inference.

Blood exposes vector FMA up to eight f32 lanes. The paired kernel uses
sixteen scalar `std.f32.fma` operations with the same eight-lane order
in each half. The [adapter](../tools/cc-avx512) uses a temporary copy
of Blood's LLVM output. It assigns a v4 CPU attribute to `wide_project`
and `wide_fma`, prevents inlining into the v3 caller and attaches loop
hints only to the sixteen-element FMA loop. It preserves Blood's arithmetic
instructions and floating-point flags. The [IR checks](../tools/avx512.awk)
depend on Blood 0.0.29's generated names and control flow.

Inspect the generated code and time both builds after compiler changes.
For example, `objdump -d build/rf-avx512 | grep -E 'vfmadd.*zmm'` shows
the wide FMAs. Setting `RF_AVX512=1` on an ordinary build may make it
substantially slower when Clang emits narrower operations.
