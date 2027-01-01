# RoteFabrik 0.0.1 release checklist

**Linux candidate, unpublished.** [Source 8ea8f85](https://github.com/adewale/RoteFabrik/tree/8ea8f8593222dad0a2ef4364834bda303e5d02a7) reports `RoteFabrik 0.0.1`. The [qualification report](../benchmarks/qualification/matrix-0bc1fe3/README.md) identifies the tested archive, toolchain, six corpus replays, live checks and timings.

Use the [licensed archive checksum](../benchmarks/qualification/matrix-0bc1fe3/licensed/RoteFabrik-0.0.1-linux-x86_64-v3.tar.gz.sha256) for `RoteFabrik-0.0.1-linux-x86_64-v3.tar.gz`. The SHA-256 is `c401071981c8aced90ed9496a218a635756ad513f9312789d617c19311915f3c`. The earlier timing archive has the same filename and a different digest.

## Release notes for review

Generate up to five suggestions from a Markdown vault, inspect individual generators and optionally save a dated journal. The CLI and three plugin executables run offline. The [sample](../README.md#try-it) works without the model. A full preview needs [two MiniLM files](weights.md). Models, databases and notes are separate from the archive.

- The tested archive requires **Linux x86-64-v3 and glibc 2.38 or newer**. The highest required GLIBC symbol version was 2.38 for `rf` and 2.34 for the peers. Optional [AVX-512 projections](encoder.md#optional-avx-512-projections) require explicit opt-in. Timings use this mode.
- Keep the executables and `grammars/` together. Use a disposable copy before upgrading. Back up the vault and closed database. Follow the [history guide](import.md) for existing sessions.
- A preview updates `_rotefabrik/`. A write uses the same journal path as GeistFabrik. Review existing entries before using `--force`. If [recovery](journal.md) reports conflicting files, preserve them for manual reconciliation. Trust each external executable individually. Tests exercise the [three plugin contracts](extensions.md).
- The [six-profile runner](../benchmarks/corpora/README.md) uses a benchmark-only command to reproduce shared weekly state. It updates history using fixed settings. Use it only on disposable corpora.

## Verified on the licensed candidate

- [x] Build a clean, versioned archive with Blood 0.0.30, Clang 19.1.7, the MIT license and third-party notices. Check the archive digest, build identity and every file hash before and after testing.
- [x] Test a read-only extraction under an ordinary account from another directory. Run the README, all 45 geists, an explicit plugin, journal write and replay. Verify that a missing grammar and a non-executable peer fail, and that the source notes are unchanged.
- [x] Run the [local qualification suite](../tools/qualify), closed v15 import, persistent lexical checks, sync, feature tests and Blood lint. Zero warnings. Blood also reports 34 advice items.
- [x] Check the installed CLI with acceleration off and on. Compare the portable control and both modes on the encoder fixtures. Run [all six upstream profiles](../benchmarks/qualification/matrix-0bc1fe3/README.md#six-corpus-profiles) on the same installed binary.
- [x] Compare 29 live command pairs and match the four executable and three grammar hashes to the build timed in three full-registry pairs per size. Check the [release criteria](project/PLAN.md#release-checks) against the [raw samples](../benchmarks/qualification/matrix-0bc1fe3/samples.csv).

## Recheck a final archive

Start from the intended clean commit. Put the pinned Blood compiler itself on PATH, with its distribution notices alongside it. Install the [dependencies](../README.md#build) and [test tools](testing.md). Set `RF_MODEL`, `RF_IMPORT_MARA_DB` and `GF_CORPUS` to absolute paths for the verified model directory, a [closed v15 copy](../tests/fixtures/import/README.md) and the [historical GeistFabrik checkout at ca5ffd26](../benchmarks/corpora/README.md). For the separate [live comparisons](testing.md#live-command-comparison), use GeistFabrik `5466be6` and set `GF` to its installed executable.

```sh
set -eu
export BLOOD_OFFLINE=1 TZ=UTC RF_MODEL RF_IMPORT_MARA_DB
out=$(mktemp -d)
name=RoteFabrik-0.0.1-linux-x86_64-v3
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

`tools/qualify` rebuilds the ordinary CLI in `build/` as a separate control. A standalone `tools/check` leaves development binaries in that directory. Run `tools/build` again before comparing release builds. Keep using the extracted `"$bin/rf"` for the [performance study](../benchmarks/qualification/matrix-0bc1fe3/README.md#reproduce). Repeat the checks on the final package after any change. If a measured executable, grammar or model differs, rerun its comparisons and timings.

## Before publication

- [ ] Complete the [redistribution review](README.md#attribution), including adapted algorithms and the compiled runtime. The [MIT license](../LICENSE) covers the original work. Third-party components retain their own terms.
- [ ] Approve a Linux-only preview or finish [RF-266 and RF-270](project/ROADMAP.md). Native ARM, other operating systems and recovery on those hosts remain unverified.
- [ ] Approve the exact archive and release notes. Keep the tested source revision distinct from later documentation commits. Rebuild and recheck the package if it changes.
- [ ] Tag the verified revision `v0.0.1` once approved. Attach the archive and checksums, download them again, verify the hashes and smoke test before linking the release.
