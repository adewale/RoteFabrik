# Rejected global AVX-512 build

This diagnostic run used the code at `fd9663c` with `BLOOD_CPU=x86-64-v4`, the original [whole-shard adapter](https://github.com/adewale/RoteFabrik/blob/fd9663c/tools/cc-avx512) and `RF_AVX512=1`. Its executable SHA-256 was `a355e5bcc2ffa29a107f607e41f8a8d0b0ea0e4c9d89b7f664088ee79cafd461`. The comparison used [paired](../paired), Linux x86-64, four CPUs, Clang 19, Blood 0.0.29 and GeistFabrik ca5ffd26. The background corpus processes were paused or complete. A brief read-only diagnostic against a closed copy overlapped part of the second pair. No time from this run is a release claim.

Every default and raw suggestion matched in these [captures](evidence.json). Every semantic vector passed the declared tolerance. All three 4,096-note comparisons still failed on one stored cluster, and the 5,001-note comparison failed on three. At 4,096 notes the reference and the portable build assigned `Field 01847.md` to a group while the global v4 build classified it as noise. The order of its seven nearest neighbours stayed the same.

[The cross-build check](../check-encoder-builds) rejects this binary. The switched-on and switched-off paths agreed inside the binary while differing from the portable build on all five example notes. The fix targets only the guarded projection functions. Compare fresh databases to prevent old vector caches masking a difference. If you used a whole-application v4 development build on scratch data, reindex a fresh copy. Existing cache signatures do not distinguish that experimental profile.

[Samples](samples.csv) and [derived medians](deltas.csv) retain both execution orders and every phase.

A separate portable comparison retained the three differences at 5,001. That finding changes the diagnosis. Isolating the compiler target addressed the 4,096-note regression. The larger case also needed an independent investigation of the encoder's reduction order. See the [porting guide](../../../Porting_lessons.md#find-the-first-reversed-comparison).
