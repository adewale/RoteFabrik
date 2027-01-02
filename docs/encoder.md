# MiniLM inference

RF-080 encodes a batch of strings into 384-component semantic vectors. The default encoder runs entirely in Blood. The model directory must contain the materialized [weights](weights.md) and [tokenizer](tokenizer.md). No model files are checked in or downloaded.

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

The encoder keeps the right-padded batch width for attention and avoids
computing hidden states for padding. It retains delimiters for attention and pooling. Each of the six layers has
12 attention heads of width 32, residual connections, layer normalization
and a 1,536-wide feed-forward stage with erf GELU. The sentence vector is
the normalized mean of the final token states. Invalid norms fail explicitly.

## CPU floating-point behavior

An encoder can pass a cosine tolerance yet change a cluster. For example,
in the large vault comparison two distances separated by about 2 × 10⁻⁷
changed order. That changed which equal-distance edges came first in the
reference sort. The RF-273 and RF-281 changes follow the observed CPU operation
order to reduce this drift. The [10,000-note regression](../benchmarks/qualification/large-v2/README.md)
showed that even a gap of 3.90 × 10⁻⁸ could decide the outcome.

* Dense projections accumulate each output independently with sequential
  fused multiply-adds. Every 384 input components form a partial sum.
  The output starts with the bias and receives the partials in order.
  The 1,536-component projection therefore adds four partials.
* Layer normalization uses Welford's recurrence with eight independent
  lanes. It combines three groups of 16 samples per lane and then combines
  the lane statistics. The learned scale and shift use one fused operation.
* The pinned reference orders distinct uncached inputs by descending
  character count with [NumPy's tie handling](../src/clusters/numpy_order.blood).
  Each CPU batch of eight uses the longest tokenized width in that
  batch. The boundary between full 16-position groups and the scalar
  tail can therefore change with the other inputs. Masked keys
  contribute zero to the sums.
* Most query and key dot products accumulate their 32 terms in order.
  A softmax row stores the exponentials of scores shifted by the maximum.
  The weighted value sum is multiplied by the reciprocal of the sum of
  exponentials only after the value projection.
  A final query alone in a CPU tile instead pairs dimensions 16 apart
  and uses a tree reduction. It evaluates the value projection in
  eight-key blocks. The tile width is 32 below 192 positions and 64
  thereafter. Padding can turn a one-query tail into a larger tile.
* The [Blood GELU implementation](../src/encoder/encoder_gelu.blood) uses binary32
  polynomial coefficients and five fused multiply-adds per interval.
  At the first layer of Field 01003 all 86,016 activation inputs
  matched. The previous scalar erf formula differed at 22,271 outputs.
  An independent probe of the reference CPU kernel and the new
  implementation matched bit for bit on 196,608 uniform inputs
  and 196,608 inputs around interval boundaries. The
  [regression tests](../src/encoder/encoder_gelu_tests.blood) retain representative
  input and output bits.
* Mean pooling combines partial sums of 16 token states, including the
  last partial block, before dividing by the number of real tokens.
  The pooled vector's squared norm uses four streams of eight lanes.
  The streams combine in order, followed by the sum across lanes.

The numerical references were the CPU build of PyTorch 2.16.0 and its
linked MKL SGEMM. The Welford grouping follows
`ATen/native/cpu/moments_utils.h`. The range reduction and degree-five
polynomial coefficients for full 16-score groups follow `exp_u20` in
`ATen/cpu/vec/vec512/vec512_float.h` ([PyTorch license](https://github.com/pytorch/pytorch/blob/main/LICENSE)).
Scalar tails use binary64 exponential rounded to binary32. All of these
operations execute in Blood. No PyTorch or MKL installation is required.

The scalar GELU calculation adapts the coefficient table for the
AVX-512 GELU_ERF kernel in [Intel oneDNN 3.14.1](https://github.com/uxlfoundation/oneDNN/blob/a190d4ab9b001e930d91a9c323089602b6c3d730/src/cpu/x64/injectors/jit_uni_eltwise_injector.cpp)
under [Apache 2.0](ONEDNN-LICENSE). The reference was the oneDNN build
in the installed PyTorch CPU wheel. RoteFabrik calls no oneDNN code.

The semantic cache now uses the `minilm-v3` signature. A previous
`minilm-v1` or `minilm-v2` cache needs the model files on the first refresh. Both CPU
paths share the new signature because they preserve the same operation
order within each output.

## Evidence

Ordinary tests exercise SIMD projections against exact scalar products, including incomplete groups of four, population variance, stable softmax, GELU, uniform attention and masked pooling. `tools/check-encoder` verifies the input and [reference digests](../tests/fixtures/embeddings/README.md), builds a release binary, then re-encodes all 21 notes. It requires finite vectors, squared norms within 0.00001 of one, cosine at least 0.99999 and absolute component error at most 0.0001. All 20 neighbours of each note must remain in the same order with ties resolved by earlier path. No pair may change sides of the 0.30, 0.50 or 0.85 cosine cutoffs. These are diagnostic thresholds, including GeistFabrik's default 0.85 similarity threshold.

On Linux x86-64 with Blood 0.0.29 and Clang 19 the RF-273 probe recorded
a minimum cosine of 0.9999999999996483 and a largest absolute component
error of 1.42143 × 10⁻⁷ against the stored reference. Both Blood paths
agreed on all 8,064 components bit for bit. All rankings and all 630
threshold decisions on the 210 pairs agreed with GeistFabrik. The
reference can vary slightly with the batch, hardware and numerical
libraries. These measurements cover the pinned fixture and host.

## Parallel execution

The CLI provides Blood's task pool at entry. Note refresh, KeyBERT and the
filter use ordered parallel encoding for batches of two or more. The encoder
uses up to four chunks and returns vectors in input order. Scalar and tiled
projections accumulate the dot product in the same order. The encoder
packs each dense matrix into panels of 48 output columns once per batch
and shares those panels across all workers. This costs about 41 MiB of
extra working memory for the six layers. The portable kernel processes
four tokens and 24 output columns at once. The serial batch
API remains available. The model is loaded only on a cache miss within each
phase. Separate phases may each load it during a cold invocation.

## Optional AVX-512 projections

The default Linux x86-64 build uses x86-64-v3. An optional build keeps
that baseline and uses x86-64-v4 only for the guarded projection. Set
`RF_AVX512=1` to request it for uncached batches of multiple notes.
Blood checks CPU and OS support at runtime. If the check fails, the
encoder uses the portable path. Short sequences, single inputs and
phrase labels also keep the portable path.

These commands use Blood 0.0.30 and Clang 19 on Linux x86-64. Run them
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

Blood exposes vector FMA up to eight f32 lanes. The wide kernel processes
eight tokens and 48 output columns at once. Each 16-element
`std.f32.fma` loop updates a different output column in each lane. The [adapter](../tools/cc-avx512) uses a temporary copy
of Blood's LLVM output. It assigns a v4 CPU attribute to `wide_project`
and `wide_fma`, prevents inlining into the v3 caller and attaches loop
hints only to the sixteen-element FMA loop. It preserves Blood's arithmetic
instructions and floating-point flags. The [IR checks](../tools/avx512.awk)
depend on Blood 0.0.30's generated names and control flow.

Inspect the generated code and time both builds after compiler changes.
For example, `objdump -d build/rf-avx512 | grep -E 'vfmadd.*zmm'` shows
the wide FMAs. Setting `RF_AVX512=1` on an ordinary build may make it
substantially slower when Clang emits narrower operations.

## Checking an upgrade

On the Linux AVX-512 test host, give [the cross-build test](../benchmarks/qualification/check-encoder-builds) separate release executables. To exercise migration too, pass a third executable built from the older `minilm-v1` code, such as [9c83088](https://github.com/adewale/RoteFabrik/tree/9c83088).

```sh
benchmarks/qualification/check-encoder-builds build/rf build/rf-avx512 /path/to/prior/rf
```

The test checks CPU flags and looks for wide fused multiply-add instructions with GNU objdump. It compares 1,920 stored components across a portable run, an accelerated build with the switch off and the same build with the switch on. With an earlier v1 or v2 binary it also generates an earlier day's history. The next day's run must reproduce fresh embeddings, replace the five cache keys and preserve the old combined vectors byte for byte.

## Experimental Apple GPU projections

The published 0.0.1 binaries predate this option. New macOS source builds can ask
Metal to compute the six dense projections per MiniLM layer for uncached notes.
CPU inference remains the default. The Metal path still needs native validation
on Apple silicon. Its performance and compatibility there are unverified.

Start with a disposable copy of a vault and [set up the model](weights.md).
Use an Apple silicon Mac running macOS 15 or later. Run the comparison before
testing a vault.

```sh
tools/build
tools/check-metal build/rf
RF_METAL=1 RF_METAL_AUDIT=1 build/rf invoke "$vault"
```

[The comparison](../tools/check-metal) uses separate fresh vaults, checks
ordered suggestions and compares every stored embedding bit for bit. It also
checks a warm repeat and switches back to the CPU. On Linux it checks only
that a GPU request is rejected. A request that needs Metal and cannot use it
fails. Unset `RF_METAL` to use the CPU again. The two modes use different
cache signatures. Switching recomputes note embeddings and replaces the
previous cache entries. Saved sessions remain in the vault.

`RF_METAL_AUDIT=1` prints `RF_METAL completed rows=N` to stderr after
a successful batch of N notes. A warm cache hit prints no such line.
Check the cold run for this evidence before comparing timings. A model-free
command will never exercise this path.

[Blood groups real tokens](../src/encoder/encoder_metal.blood) into batches
of up to 2,048. A [Metal compute kernel](../src/encoder/metal.blood) uses
explicit fused operations and the CPU projection’s 384-term partial sums
with fast math disabled. There is one CPU reference embedding
for the entire request. The first GPU embedding must match it bit for bit
before vectors can be published. This check alone cannot establish agreement
on other inputs. Attention and pooling retain each note’s own boundaries.
Tokenization, attention, normalization, GELU, pooling, labels and prompt
filtering use the CPU.
