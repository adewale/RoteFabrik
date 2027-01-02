# RoteFabrik 0.0.1 for macOS ARM

These receipts are for a build of [4a9c3f7](https://github.com/adewale/RoteFabrik/tree/4a9c3f72d4a28b63ba8246ecf092f646590c4019) with SHA-256 `1a4b83ccf5df456ccfc0bc1101fdb82faff969f18b1712f0b929615b899d2b36`, made with Blood 0.0.30 and Apple Clang 21. An archive cannot contain its own checksum, so the published one is attached to the release. It comes from the later commit tagged `v0.0.1`, which changed only documentation and checks. Two packaging runs in separate checkouts gave the same bytes. See the [build record](BUILD.txt) and [file hashes](SHA256SUMS).

## What passed

All of these used the extracted, read-only archive on an Apple M2 Ultra with macOS 27.0.1, except `tools/qualify`, which builds and tests the same source.

- `tools/check-candidate`, including all [six corpus profiles](corpora/). 1,180 comparisons covering 5,595 ordered positions matched the recorded x86 GeistFabrik output. It skips the AVX-512 comparison, which needs x86-64.
- `tools/check-scale-replay` at 128, 1,024, 4,096, 5,001 and 10,000 notes.
- [29 live command pairs](commands.json) against GeistFabrik 5466be6 and [their controls](controls.json), plus the creation burst pairs.
- `tools/qualify` with 190 VM tests, 250 native tests and 22 properties. Nothing was skipped.
- [`tools/check-clean-mac`](../../../tools/check-clean-mac) in new virtual machines running macOS 15.0 and 15.6.1, with no developer tools. Every output matched the same archive on macOS 27.0.1.

The programs have an ad hoc signature and are not notarized. In the virtual machine, macOS killed a copy marked as downloaded from a browser. It ran after clearing the mark as the [archive's guide](../../../docs/distribution-macos.md) describes. We set the mark by hand instead of using a browser. macOS 26 and other Apple chips were not tested.

## Timing

Medians of three pairs, in seconds of elapsed time, seconds of CPU time and MiB of peak memory. The [144 samples](samples.csv) come from `tools/scale-run` in `audited` mode. We alternated which engine ran first. The timed programs are byte for byte the ones in the archive.

| Notes | Phase | GF time | RF time | GF CPU | RF CPU | GF memory | RF memory |
| ---: | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 128 | Initialize | 3.08 | 0.13 | 3.1 | 0.0 | 377 | 10 |
| 128 | First | 4.42 | 1.26 | 4.1 | 3.4 | 571 | 258 |
| 128 | Repeat | 4.14 | 0.05 | 3.9 | 0.0 | 496 | 16 |
| 128 | Unfiltered | 3.95 | 0.05 | 3.8 | 0.0 | 471 | 16 |
| 128 | Filtered | 4.23 | 0.05 | 4.0 | 0.0 | 497 | 16 |
| 128 | Graph | 2.96 | 0.07 | 2.9 | 0.0 | 379 | 14 |
| 1,024 | Initialize | 3.85 | 0.27 | 3.8 | 0.1 | 383 | 19 |
| 1,024 | First | 6.75 | 6.27 | 6.2 | 21.9 | 810 | 315 |
| 1,024 | Repeat | 4.90 | 0.36 | 4.7 | 0.3 | 606 | 59 |
| 1,024 | Unfiltered | 4.77 | 0.35 | 4.6 | 0.3 | 580 | 59 |
| 1,024 | Filtered | 5.10 | 0.35 | 4.8 | 0.3 | 607 | 59 |
| 1,024 | Graph | 3.36 | 0.25 | 3.3 | 0.2 | 394 | 44 |
| 5,001 | Initialize | 7.77 | 0.81 | 7.6 | 0.7 | 385 | 50 |
| 5,001 | First | 27.72 | 29.11 | 24.4 | 104.8 | 1069 | 508 |
| 5,001 | Repeat | 18.95 | 1.57 | 18.8 | 1.6 | 712 | 238 |
| 5,001 | Unfiltered | 19.29 | 1.53 | 18.9 | 1.5 | 682 | 238 |
| 5,001 | Filtered | 19.47 | 1.64 | 19.3 | 1.6 | 709 | 238 |
| 5,001 | Graph | 4.74 | 1.07 | 4.7 | 1.0 | 457 | 166 |
| 5,001 | First, GF without GPU | 43.16 | 29.18 | 50.2 | 104.5 | 695 | 509 |

**The first preview of a large vault is not faster on a Mac.** That run computes every embedding. GeistFabrik uses the Mac's GPU by default and RoteFabrik uses only the CPU. At 5,001 notes the two took about the same time, and RoteFabrik used about four times as much CPU time. With the GPU hidden from GeistFabrik, the last row, RoteFabrik was faster and still used about twice the CPU time.

Later runs reuse the embeddings. At 5,001 notes they were 4 to 13 times faster than GeistFabrik. RoteFabrik used less memory in every phase, not counting GPU memory.

Treat these as indicative. This was a desktop Mac with other programs running. The [load average](conditions.csv) ranged from 7 to 18. An earlier, quieter set of three pairs gave similar medians. The [Linux study](../matrix-0bc1fe3/README.md) used reserved CPUs and is the one to cite.

The outputs matched in order except for `cluster_mirror`. GeistFabrik [clusters differently on a Mac](../../../docs/portability.md#geistfabrik-on-a-mac-is-not-the-recorded-reference). RoteFabrik still matched the recorded x86 output for that generator.
