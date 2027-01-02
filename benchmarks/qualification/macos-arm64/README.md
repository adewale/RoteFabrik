# Historical RoteFabrik 0.0.1 for macOS ARM

These receipts are for a build of [4a9c3f7](https://github.com/adewale/RoteFabrik/tree/4a9c3f72d4a28b63ba8246ecf092f646590c4019) with SHA-256 `1a4b83ccf5df456ccfc0bc1101fdb82faff969f18b1712f0b929615b899d2b36`, made with Blood 0.0.30 and Apple Clang 21. An archive cannot contain its own checksum, so the published one is attached to the release. It comes from the later commit tagged `v0.0.1`, which changed only documentation and checks. Two packaging runs in separate checkouts gave the same bytes. See the [build record](BUILD.txt) and [file hashes](SHA256SUMS).

### Archive identities

The historical [archive checksum](RoteFabrik-0.0.1-macos-arm64.tar.gz.sha256) above is not the checksum of the asset currently attached to `v0.0.1`. The [published archive checksum](published-0.0.1-macos-arm64.tar.gz.sha256) is `a4ccababda922672d33d379b38c0f6bc9325e679d134dba5c6d662193cc01c60`, verified against both the [release checksum asset](https://github.com/adewale/RoteFabrik/releases/download/v0.0.1/RoteFabrik-0.0.1-macos-arm64.tar.gz.sha256) and GitHub's release asset digest during RF-320 preparation. Keep these archive identities separate; no new timing was collected during preparation.

The published archive's [build record](published-0.0.1.BUILD.txt) names source `377d849a5526834d5f937c8e880539b748486fff`, not historical source `4a9c3f72d4a28b63ba8246ecf092f646590c4019`. Its [file manifest](published-0.0.1.SHA256SUMS) differs from the historical manifest only in `BUILD.txt` and the packaged `README.md`; every extracted manifest entry verifies. All executable and grammar hashes are unchanged, including `rf` at `f7049f6b3ed7d98af11f6cb8b00d14aceee2e31dc8275abc6f6e212f115c4b95`. This establishes the same executables, not identical archive bytes or identical packaging metadata.

The offline receipt tests pin the captured release checksum independently of this page and the checksum receipt. They also hash `git show 377d849a5526834d5f937c8e880539b748486fff:docs/distribution-macos.md` to verify the packaged `README.md` entry, so a full clone with that source history is required. Negative controls corrupt that entry, replace the archive digest in both the receipt and this page, and alter the recorded build source; each must fail, followed by a passing restored control.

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

**In this historical 0.0.1 study, the 5,001-note first preview was not faster with RoteFabrik.** That run computes every embedding. GeistFabrik used the Mac's GPU by default and the measured RoteFabrik executable used only the CPU. At 5,001 notes the two took about the same time, and RoteFabrik used about four times as much CPU time. In the GPU-hidden GF control (last row), recorded RF elapsed time was lower while its process CPU time was about twice GF's. This is a diagnostic timing observation, not a GF speedup claim; the live compatibility limitation below still applies.

Later runs reuse the embeddings. At 5,001 notes the historical elapsed-time ratios were 4 to 13, but the live output difference below makes these diagnostic observations, not qualified GF speedup claims. The measured RoteFabrik process used less RSS in every phase; GPU memory was not counted.

Treat these as indicative. This was a desktop Mac with other programs running. The [load average](conditions.csv) ranged from 7 to 18. An earlier, quieter set of three pairs gave similar medians. The [Linux study](../matrix-0bc1fe3/README.md) used reserved CPUs and is the one to cite.

The outputs matched in order except for `cluster_mirror`. GeistFabrik [clusters differently on a Mac](../../../docs/portability.md#geistfabrik-on-a-mac-is-not-the-recorded-reference). RoteFabrik still matched the recorded x86 output for that generator.

## Completed missing-size measurements

The [RF-320 study](missing-2027-01-02/README.md) now records 4,096 and 10,000 notes for the public 0.0.1 executable and the exact same candidate binary in CPU and Metal modes. All three series are complete diagnostic comparisons: live GF differs in `cluster_mirror` and stored label groups, so no GF speedups are claimed. Direct candidate CPU/Metal rows, vector bytes and persisted labels match exactly. Metal was slower in elapsed time in these sequential desktop runs. The original table and receipts above remain unchanged.

## Reproduce the completed missing-size study

The RF-320 collection is complete. These commands document its protocol; they do not grant a new quiet-host timing slot. Arrange separate authorization before collecting new measurements. The historical subsection title below is retained for audit-log links.

### Measure the two missing sizes on a Mac

The earlier 4,096- and 10,000-note replays above checked output only; the linked RF-320 study adds separate native timings. To reproduce the protocol, run the following from a clean RoteFabrik checkout on a quiet Apple silicon Mac. Use native Node 24, Git LFS, uv, GNU coreutils and GNU time (`brew install coreutils gnu-time`). Allow several GB of scratch space. Download and [verify the 0.0.1 archive](../../../docs/distribution-macos.md) first, using the published checksum above rather than the historical archive receipt. The runner requires the original executable digest in either archive.

Set up an isolated reference installation. Keep the reference commit and its frozen lockfile fixed, including PyTorch and scikit-learn. The runner checks `uv sync --check --frozen --offline` before collection and after each pair, and uses the two [pinned MiniLM files](../../../docs/weights.md) in that checkout for both programs.

```sh
export PATH="$(brew --prefix coreutils)/libexec/gnubin:$PATH"
work=$(realpath "$(mktemp -d)")
gf="$work/geist_fabrik"
git clone https://github.com/adewale/geist_fabrik.git "$gf"
git -C "$gf" checkout --detach 5466be6e710a17036e8c592317b383c2b4fb9643
git -C "$gf" lfs pull --include="models/all-MiniLM-L6-v2/*"
(cd "$gf" && uv sync --frozen --python 3.12)
bench=benchmarks/qualification/macos-arm64
rf="$HOME/Downloads/RoteFabrik-0.0.1-macos-arm64/rf"
node "$bench/test.cjs"
node "$bench/run.cjs" "$gf" "$rf" "$work/release" missing release
node "$bench/run.cjs" --check "$work/release"
```

Use `missing` for 4,096 and 10,000 notes or `all` for a fresh five-size series. Each size gets three pairs in GF-first, RF-first, GF-first order. Each pair uses fresh copies with the same contents, timestamps, path and enumeration order. The timed GF cold command includes `--verbose` so the receipt can check MPS selection and a cold cache. These runs include the cost of diagnostics. Keep them separate from the older table.

For a candidate with Metal support, compare the **same build** with GPU work disabled and enabled. [Build once](../../../README.md#build) with the pinned toolchain and run the candidate’s encoder checks first. The released 0.0.1 executable has no Metal mode.

```sh
export RF_MODEL="$gf/models/all-MiniLM-L6-v2"
tools/check-metal build/rf
shasum -a 256 build/rf > "$work/candidate.sha256"
node "$bench/run.cjs" "$gf" build/rf "$work/cpu" missing cpu
node "$bench/run.cjs" --check "$work/cpu"
shasum -a 256 -c "$work/candidate.sha256"
node "$bench/run.cjs" "$gf" build/rf "$work/metal" missing metal
node "$bench/run.cjs" --check "$work/metal"
shasum -a 256 -c "$work/candidate.sha256"
```

Metal mode sets `RF_METAL=1` and `RF_METAL_AUDIT=1`. Every cold run must report GPU completion for every new note. This measures the full CLI including CPU work. Neither a GPU request alone nor a cached repeat proves acceleration.

Review `summary.md`, `build.json`, `audit.json`, `conditions.csv` and `samples.csv` under each output directory. Retain the raw directories locally for `--check`. It rebuilds the report from the transcripts, timers and closed databases. It checks all 45 outcomes, ordered RF rows against the recorded x86 GF results, live GF rows, stored vectors and cluster groups. The table adds indexing and first preview **within each pair** before taking the median.

Exit 0 means the comparisons passed. Exit 1 means live rows or groups differ. The report withholds speedups for that size. Exit 2 means a failed check or incomplete run supplies no valid comparison.
