# RoteFabrik 0.0.1 release checklist

0.0.1 ships one archive, for macOS on Apple silicon. Its source is the commit tagged `v0.0.1`, and its checksum is attached to the [release](https://github.com/adewale/RoteFabrik/releases). It [passed its checks](../benchmarks/qualification/macos-arm64/README.md), including clean virtual machines on macOS 15.0 and 15.6.1.

**No Linux archive in this release.** The [archive already checked](../benchmarks/qualification/matrix-0bc1fe3/README.md) came from [8ea8f85](https://github.com/adewale/RoteFabrik/tree/8ea8f8593222dad0a2ef4364834bda303e5d02a7), before the clearer symlink message. Replacing it needs an x86-64 machine with AVX-512, which was not available on 2 January 2027. Linux users can [build from source](../README.md#build).

The older Linux archive has SHA-256 `c401071981c8aced90ed9496a218a635756ad513f9312789d617c19311915f3c` ([recorded here](../benchmarks/qualification/matrix-0bc1fe3/licensed/RoteFabrik-0.0.1-linux-x86_64-v3.tar.gz.sha256)). A still earlier timing archive has the same filename and a different digest.

## Release notes for review

Publish the 0.0.1 section of the [changelog](../CHANGELOG.md). The details below are for reviewers.

A default preview generates up to five suggestions from a Markdown vault. You can inspect individual generators and save a dated journal. The CLI and three plugin executables run offline. The [sample](../README.md#try-it) works without the model. A full preview needs [two MiniLM files](weights.md). Models, databases and notes are separate from the archive.

- The macOS archive requires **Apple silicon and macOS 15 or newer**. It links only the system library.
- A Linux archive, when there is one, requires **Linux x86-64-v3 and glibc 2.38 or newer**. The highest required GLIBC symbol version was 2.38 for `rf` and 2.34 for the peers. Optional [AVX-512 projections](encoder.md#optional-avx-512-projections) require explicit opt-in. Timings use this mode.
- Keep the executables and `grammars/` together. Use a disposable copy before upgrading. Back up the vault and closed database. Follow the [history guide](import.md) for existing sessions.
- A preview updates `_rotefabrik/`. A write uses the same journal path as GeistFabrik. Review existing entries before using `--force`. If [recovery](journal.md) reports conflicting files, preserve them for manual reconciliation. Trust each external executable individually. Tests cover the [density suggestion](plugins.md) and the [metadata and vault-function contracts](extensions.md).
- The [six-profile runner](../benchmarks/corpora/README.md) uses a benchmark-only command to reproduce shared weekly state. It updates history using fixed settings. Use it only on disposable corpora.

## Verified on the licensed candidate

- [x] Build a clean, versioned archive with Blood 0.0.30, Clang 19.1.7, the MIT license and third-party notices. Check the archive digest, build identity and every file hash before and after testing.
- [x] Test a read-only extraction under an ordinary account from another directory. Run the README, all 45 geists, an explicit plugin, journal write and replay. Verify that a missing grammar and a non-executable peer fail, and that the source notes are unchanged.
- [x] Run the [local qualification suite](../tools/qualify), closed v15 import, persistent lexical checks, sync, feature tests and Blood lint. Zero warnings. Blood also reports 34 advice items.
- [x] Check the installed CLI with acceleration off and on. Compare the portable control and both modes on the encoder fixtures. Run [all six upstream profiles](../benchmarks/qualification/matrix-0bc1fe3/README.md#six-corpus-profiles) on the same installed binary.
- [x] Compare 29 live command pairs and match the four executable and three grammar hashes to the build timed in three full-registry pairs per size. Check the [release criteria](project/PLAN.md#release-checks) against the [raw samples](../benchmarks/qualification/matrix-0bc1fe3/samples.csv).

## Distribution review

The engineering review found no missing notice or linked library for this archive. We compared a fresh extraction with the committed [build identity](../benchmarks/qualification/matrix-0bc1fe3/licensed/BUILD.txt) and [manifest](../benchmarks/qualification/matrix-0bc1fe3/licensed/SHA256SUMS). All 21 listed files verified. The archive also contains the manifest itself. This engineering inventory does not certify legal compliance.

| Material | What ships |
| --- | --- |
| RoteFabrik and GeistFabrik | [MIT license](../LICENSE) for the original work, [GeistFabrik notice](../tests/fixtures/GEISTFABRIK-LICENSE) and the [grammar license](../grammars/LICENSE) for the adapted materials. |
| Blood runtime, YAML, bsqlite and Unicode data | Blood 0.0.30 license, third-party notices and Unicode license in `notices/blood/`. These match the compiler distribution. The Unicode license also matches [the local copy](tokenizer-unicode-license.txt). |
| Numeric methods, ordering and sampling | [oneDNN license](ONEDNN-LICENSE) and notices, [scikit-learn terms](SCIKIT-LEARN-LICENSE), [PyTorch, Intel sorting and MT19937 notices](notices/). Upstream notice files describe their wider distributions. We ship Blood implementations of the relevant operations. |
| Runtime and model files | Four executables. The ELF dependencies listed by `readelf -d` are host `libc.so.6` and, for `rf`, `libm.so.6`. No Python environment, shared libraries, model weights or tokenizer snapshot are bundled. Revisit the [model notice](weights.md) before bundling data. |

Check an existing archive against the repository’s digest from a checkout containing the report. Set `archive_dir` to the directory containing the tarball.

```sh
set -eu
report="$PWD/benchmarks/qualification/matrix-0bc1fe3/licensed"
name=RoteFabrik-0.0.1-linux-x86_64-v3
dest=$(mktemp -d)
(cd "$archive_dir" && sha256sum -c "$report/$name.tar.gz.sha256")
tar -xzf "$archive_dir/$name.tar.gz" -C "$dest"
cmp "$dest/$name/BUILD.txt" "$report/BUILD.txt"
cmp "$dest/$name/SHA256SUMS" "$report/SHA256SUMS"
(cd "$dest/$name" && sha256sum -c SHA256SUMS && ./rf --version)
```

## Recheck a final archive

Before switching to `8ea8f85`, [stage the Mara snapshot](../tests/fixtures/import/README.md#generate-a-fresh-snapshot) from the current checkout or reuse a verified copy. Keep the database outside the checkout and retain its absolute path in `RF_IMPORT_MARA_DB`. The release commit predates `tools/stage-mara-history`.

Run from a clean checkout of the intended source commit. For the earlier Linux archive, use `8ea8f85`. The [candidate runner](../tools/check-candidate) checks `HEAD` against `BUILD.txt`. The [three-way encoder check](../benchmarks/qualification/check-encoder-builds) requires a Linux host with AVX-512 F, BW, CD, DQ and VL to exercise the accelerated path. Normal use only needs the runtime baseline above.

Put the pinned Blood compiler itself on PATH, with its distribution notices alongside it. Packaging downloads the two locked Blood packages into an empty compiler cache, so it needs network access. Install the [dependencies](../README.md#build) and [test tools](testing.md). Set `RF_MODEL`, `RF_IMPORT_MARA_DB` and `GF_CORPUS` to absolute paths for the verified model directory, a [detached Mara v15 snapshot](../tests/fixtures/import/README.md#generate-a-fresh-snapshot) and the [historical GeistFabrik checkout at ca5ffd26](../benchmarks/corpora/README.md). For the separate [live comparisons](testing.md#live-command-comparison), use GeistFabrik `5466be6` and set `GF` to its installed executable.

```sh
set -eu
export BLOOD_OFFLINE=1 TZ=UTC RF_MODEL RF_IMPORT_MARA_DB
out=$(mktemp -d)
case $(uname -s) in Darwin) platform=macos-arm64 ;; *) platform=linux-x86_64-v3 ;; esac
name=RoteFabrik-0.0.1-$platform
tools/package-rc "$out/package"
(cd "$out/package" && sha256sum -c "$name.tar.gz.sha256")
tar -xzf "$out/package/$name.tar.gz" -C "$out"
bin="$out/$name"
test "$(awk '/^source / {print $2}' "$bin/BUILD.txt")" = "$(git rev-parse HEAD)"
(cd "$bin" && sha256sum -c SHA256SUMS)
chmod -R a-w "$bin"
tools/qualify
tools/check-import
tools/check-lexical
tools/check-sync
blood lint --frozen
tools/check-candidate "$bin" "$GF_CORPUS" "$out/checks"
RF_AVX512=1 tools/check-feature-pair "$GF" "$bin/rf" "$out/pair" >"$out/commands.json"
node tools/check-feature-controls.cjs "$out/pair" >"$out/controls.json"
```

On a Mac, `RF_AVX512` has no effect. Also run [`tools/check-clean-mac`](../tools/check-clean-mac) on a Mac without developer tools, and on this one, then compare the two output directories.

`tools/qualify` rebuilds the ordinary CLI in `build/` as a separate control. A standalone `tools/check` leaves development binaries in that directory. Run `tools/build` again before comparing release builds. Keep using the extracted `"$bin/rf"` for the [performance study](../benchmarks/qualification/matrix-0bc1fe3/README.md#reproduce). Repeat the checks on the final package after any change. If a measured executable, grammar or model differs, rerun its comparisons and timings.

## Before publication

- [x] Verify [distribution contents and notices](#distribution-review) against the licensed archive.
- [x] Verify Mac support. The [macOS ARM archive](../benchmarks/qualification/macos-arm64/README.md) passed the candidate checks and clean macOS 15.0 and 15.6.1 virtual machines.
- [ ] After this release, rebuild the Linux archive on x86-64 with AVX-512 and repeat [its checks](#recheck-a-final-archive).
- [x] Signing. The owner decided on 2 January 2027 to ship 0.0.1 for macOS without an Apple signature or notarization. Browser downloads need the [manual step in the guide](distribution-macos.md).
- [x] Approval. The owner authorised the macOS release on 2 January 2027, once the remaining problems were fixed.
- [ ] Tag the source commit in the archive's `BUILD.txt` as `v0.0.1`. Attach the archive and checksum, download them again, verify the hashes and run `tools/check-clean-mac` on the download. The [log](project/LOG.md) records the result.
