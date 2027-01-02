# RoteFabrik 0.0.1 for macOS ARM

**Candidate, unpublished.** `RoteFabrik-0.0.1-macos-arm64.tar.gz` has SHA-256 `799e841e8138a6f62628069173b6c21f82251e8471cbbfeff851c36fe8e84449`. It was built from [fef8942](https://github.com/adewale/RoteFabrik/tree/fef89428acf0c050758dc440bb183fd71a6fc11b) with Blood 0.0.30 and Apple Clang 21. Two packaging runs in separate checkouts gave the same bytes. See the [build record](BUILD.txt) and [file hashes](SHA256SUMS).

## What passed

All of these used the extracted, read-only archive on an Apple M2 Ultra with macOS 27.0.1, except `tools/qualify`, which builds and tests the same source.

- `tools/check-candidate`, including all [six corpus profiles](corpora/). 1,180 comparisons covering 5,595 ordered positions matched the recorded x86 GeistFabrik output. It skips the AVX-512 comparison, which needs x86-64.
- `tools/check-scale-replay` at 128, 1,024, 4,096, 5,001 and 10,000 notes.
- [29 live command pairs](commands.json) against GeistFabrik 5466be6 and [their controls](controls.json), plus the creation burst pairs.
- `tools/qualify` with 190 VM tests, 250 native tests and 22 properties. Nothing was skipped.
- [`tools/check-clean-mac`](../../../tools/check-clean-mac) in a new macOS 15.6.1 virtual machine with no developer tools. Every output matched the same archive on macOS 27.0.1.

The programs have an ad hoc signature and are not notarized. In the virtual machine, macOS killed a copy marked as downloaded from a browser. It ran after clearing the mark as the [archive's guide](../../../docs/distribution-macos.md) describes. macOS 15.0 to 15.5, macOS 26 and Macs with other chips were not tested.

## Timing

Medians of three pairs, in seconds of elapsed time, seconds of CPU time and MiB of peak memory. [All 108 samples](samples.csv) come from `tools/scale-run` in `audited` mode, which alternated the engine that ran first.

| Notes | Phase | GF time | RF time | GF CPU | RF CPU | GF memory | RF memory |
| ---: | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 128 | Initialize | 3.27 | 0.12 | 3.2 | 0.0 | 378 | 10 |
| 128 | First | 4.27 | 1.22 | 4.0 | 3.3 | 573 | 251 |
| 128 | Repeat | 3.77 | 0.05 | 3.6 | 0.0 | 497 | 16 |
| 128 | Unfiltered | 3.47 | 0.05 | 3.4 | 0.0 | 469 | 16 |
| 128 | Filtered | 3.67 | 0.05 | 3.5 | 0.0 | 498 | 16 |
| 128 | Graph | 3.01 | 0.07 | 3.0 | 0.0 | 377 | 14 |
| 1,024 | Initialize | 4.07 | 0.25 | 4.0 | 0.1 | 382 | 18 |
| 1,024 | First | 7.74 | 6.24 | 6.7 | 21.9 | 811 | 313 |
| 1,024 | Repeat | 5.29 | 0.36 | 5.0 | 0.3 | 603 | 58 |
| 1,024 | Unfiltered | 5.10 | 0.35 | 4.9 | 0.3 | 577 | 59 |
| 1,024 | Filtered | 5.35 | 0.35 | 5.0 | 0.3 | 602 | 59 |
| 1,024 | Graph | 3.63 | 0.22 | 3.6 | 0.2 | 392 | 43 |
| 5,001 | Initialize | 7.34 | 0.78 | 7.3 | 0.7 | 383 | 50 |
| 5,001 | First | 28.21 | 29.29 | 24.6 | 105.0 | 1069 | 510 |
| 5,001 | Repeat | 20.38 | 1.67 | 19.9 | 1.6 | 712 | 241 |
| 5,001 | Unfiltered | 18.89 | 1.70 | 18.5 | 1.7 | 687 | 239 |
| 5,001 | Filtered | 20.41 | 1.73 | 19.9 | 1.7 | 713 | 239 |
| 5,001 | Graph | 4.73 | 1.10 | 4.7 | 1.1 | 456 | 166 |

**The first preview of a large vault is not faster on a Mac.** At 5,001 notes the two took about the same time, and RoteFabrik used about four times as much CPU. That run computes every embedding. Later runs reuse them and were 4 to 12 times faster at that size. RoteFabrik used less memory in every phase.

Treat these as indicative. This was a desktop Mac with other programs running, with a load average between 7 and 10. The [Linux study](../matrix-0bc1fe3/README.md) used reserved CPUs and is the one to cite.

The outputs matched in order except for `cluster_mirror`. GeistFabrik [clusters differently on a Mac](../../../docs/portability.md#geistfabrik-on-a-mac-is-not-the-recorded-reference). RoteFabrik still matched the recorded x86 output for that generator.
