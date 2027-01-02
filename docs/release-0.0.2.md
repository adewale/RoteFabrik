# RoteFabrik 0.0.2 release checklist

This file at the frozen build source is a **pre-build checklist snapshot**, not a qualification claim. Archive identities and checked gates are recorded after construction on the main branch; see the [current qualification and publication record](https://github.com/adewale/RoteFabrik/blob/main/docs/release-0.0.2.md). This avoids making an archive contain its own digest or source commit. The packaged installation guide states requirements and links to that current record. Do not replace the [0.0.1 release records](release-0.0.1.md), tag or assets.

## Scope and identity

- Intended download: [Mac 0.0.2](https://github.com/adewale/RoteFabrik/releases/tag/v0.0.2), `RoteFabrik-0.0.2-macos-arm64.tar.gz` and its `.sha256` sidecar.
- Apple silicon, macOS 15 or newer. Ad hoc signatures only: no Apple Developer ID signature or notarization. Follow the [packaged guide](distribution-macos.md) for checksum and browser quarantine handling.
- CPU inference is the default. [Experimental Metal projections](encoder.md#experimental-apple-gpu-projections) require explicit `RF_METAL=1`. An unavailable request fails rather than silently falling back to CPU.
- Source builds remain portable. Linux users retain the separately qualified [Linux 0.0.1 download](https://github.com/adewale/RoteFabrik/releases/tag/v0.0.1). No Linux 0.0.2 archive or qualification is claimed.
- Source commit: **pending**.
- Archive SHA-256: **pending**.
- 0.0.2 qualification receipt location: **pending**. The coordinator must record version-specific archive/manifest/build identities and command reports separately from the historical [Mac benchmark receipts](../benchmarks/qualification/macos-arm64/README.md).

The journal/template casing fix has native APFS probe evidence in [portability](portability.md#native-apfs-folder-regression-rf-322). This is not yet a packaged-CLI pass. Managed-state directory aliases and wildcard characters in literal directory names remain outside that evidence. Keep these limits in the release notes.

## Prerequisites and source qualification

Do not run builds, model hashing, native tests, mounts, VMs or timings until the coordinator releases the exclusive RF-320 benchmark slot.

- [ ] Review and integrate RF-320 evidence: complete repetitions, unchanged measured payloads, real Metal completions and ordered comparisons. Retain known GeistFabrik clustering discrepancies and any withheld speedup verdict; do not turn differing outputs into a speed claim.
- [ ] Freeze a clean source commit with matching `package.blood` and CLI version 0.0.2. Review the [changelog](../CHANGELOG.md), platform scope and [README](../README.md).
- [ ] Supply the real pinned [MiniLM model](weights.md) and a detached, closed [Mara v15 import database](../tests/fixtures/import/README.md#generate-a-fresh-snapshot). Require the recorded import cases, not a synthetic-only run or skip.
- [ ] Run full [`tools/qualify`](../tools/qualify), plus separate [`tools/check-import`](../tools/check-import), [`tools/check-lexical`](../tools/check-lexical) and [`tools/check-sync`](../tools/check-sync). Retain exact revisions, commands, statuses and summaries. Earlier suite counts are historical, not new results.
- [ ] Run frozen lint with **zero warnings**. Do not weaken warnings or assertions. Retain compiler identity and any advice separately.

From the exact candidate source, after permission to use the native slot:

```sh
set -eu
unset RF_METAL RF_METAL_AUDIT
export BLOOD_OFFLINE=1 TZ=UTC RF_MODEL RF_IMPORT_MARA_DB
: "${RF_MODEL:?Set the pinned model directory}"
: "${RF_IMPORT_MARA_DB:?Set the real detached Mara v15 database}"
tools/qualify
tools/check-import
tools/check-lexical
tools/check-sync
blood lint --frozen
```

`tools/qualify` builds a separate source control. It does not establish that the extracted release binary passes. `tools/check` can leave development binaries in `build/`; rebuild with `tools/build` before any release comparison or timing.

## Package and independently anchor the identity

- [ ] Run [`tools/package-rc`](../tools/package-rc) on native Apple silicon from the clean immutable source. Retain compiler and linker identities, minimum deployment target 15.0, signatures, permitted system dependencies, notices and complete expected archive inventory. Packaging needs the pinned compiler distribution and network access to fetch locked packages into an empty cache.
- [ ] Independently compute and pin the archive SHA-256, not merely a self-consistent manifest. Require a nonempty sidecar and full manifest inventory. Compare retained `BUILD.txt` and `SHA256SUMS` with the extraction, verify every expected entry, and require `BUILD.txt` source to equal the frozen commit. Recheck all identities after qualification.
- [ ] Verify `./rf --version` reports `RoteFabrik 0.0.2`. Keep the four executables and `grammars/` together. Make the extraction read-only and exercise it under an ordinary account from another directory.

```sh
set -eu
unset RF_METAL RF_METAL_AUDIT
out=$(realpath "$(mktemp -d)")
name=RoteFabrik-0.0.2-macos-arm64
tools/package-rc "$out/package"
(cd "$out/package" && shasum -a 256 -c "$name.tar.gz.sha256")
# Independently retain the archive digest and compare it to the pinned receipt.
shasum -a 256 "$out/package/$name.tar.gz"
tar -xzf "$out/package/$name.tar.gz" -C "$out"
bin="$out/$name"
test "$(awk '/^source / {print $2}' "$bin/BUILD.txt")" = "$(git rev-parse HEAD)"
(cd "$bin" && shasum -a 256 -c SHA256SUMS)
test "$("$bin/rf" --version)" = 'RoteFabrik 0.0.2'
chmod -R a-w "$bin"
```

The command block is not a substitute for independent provenance and complete inventory review. Empty checksum lists, missing files or a different self-consistent build must fail acceptance.

## Qualify the actual extracted executable

Use the same read-only `"$bin/rf"` throughout. Retain outputs, stderr, exit codes, negative controls and source-preservation evidence. Set `GF_CORPUS` to the historical GeistFabrik checkout at ca5ffd26 for the [six profiles](../benchmarks/corpora/README.md), and `GF` to the installed live-comparison CLI at 5466be6. See [testing prerequisites](testing.md).

- [ ] [`tools/check-candidate`](../tools/check-candidate): README, feature, compatibility, session, adversarial and peer checks, plus **six profiles / 1,180 comparisons**. Reverify archive identities before and after. Darwin skips the x86 AVX-512 check; that skip does not test Metal.
- [ ] [`tools/check-cli`](../tools/check-cli) against the extracted CLI with the real detached Mara database, including import and idempotent retry. [`tools/check-import`](../tools/check-import) alone is a source-level test, not this CLI gate.
- [ ] [`tools/check-stats`](../tools/check-stats) against the extracted CLI with real import input, and [`tools/check-nested`](../tools/check-nested) for both nested creation orders and exact citations.
- [ ] **29 live command pairs and controls**, using [`tools/check-feature-pair`](../tools/check-feature-pair) and [`tools/check-feature-controls.cjs`](../tools/check-feature-controls.cjs).
- [ ] **Five scale replays**, at 128, 1,024, 4,096, 5,001 and 10,000 notes, using [`tools/check-scale-replay`](../tools/check-scale-replay). A saved-answer replay is not a new timing measurement.
- [ ] [`tools/check-metal`](../tools/check-metal) natively against the **actual extracted binary**. Require real GPU completions on cold/switch runs, exact component and ordered raw comparisons, cache/session preservation, model-free failure checks, empty-note tail and all negative controls. This focused check alone is not larger filtered-pipeline parity; retain RF-320's exact scope separately.
- [ ] Native APFS insensitive and sensitive integration via [`tools/check-folders`](../tools/check-folders) with `--rf "$bin/rf"`. Require **8 notes / 5 eligible** on insensitive APFS and **11 / 8** on sensitive APFS. Preserve the exact path-layer probes, handwritten oracle, source hashes, legacy probe and 0.0.1 CLI negative controls. Repeat the current CLI after legacy initialization; do not pass the new binary as `PRE_FIX_RF`.

```sh
set -eu
unset RF_METAL RF_METAL_AUDIT
export BLOOD_OFFLINE=1 TZ=UTC RF_MODEL RF_IMPORT_MARA_DB
: "${GF_CORPUS:?Set the pinned historical corpus checkout}"
: "${GF:?Set the pinned installed live-comparison CLI}"
tools/check-candidate "$bin" "$GF_CORPUS" "$out/checks"
tools/check-cli "$bin/rf"
tools/check-stats "$bin/rf"
tools/check-nested "$bin/rf"
tools/check-feature-pair "$GF" "$bin/rf" "$out/pair" >"$out/commands.json"
node tools/check-feature-controls.cjs "$out/pair" >"$out/controls.json"
mkdir "$out/scale"
for n in 128 1024 4096 5001 10000; do
    tools/check-scale-replay "$bin/rf" "$n" >"$out/scale/$n.json"
done
tools/check-metal "$bin/rf"
# Set these to the independently built current and pre-fix probes and old CLI.
: "${PROBE:?Set the current folder probe}"
: "${PRE_FIX_PROBE:?Set the pre-fix folder probe}"
: "${PRE_FIX_RF:?Set the old 0.0.1 CLI, not the new binary}"
tools/check-folders --rf "$bin/rf" "$PROBE" "$PRE_FIX_PROBE" "$PRE_FIX_RF"
(cd "$bin" && shasum -a 256 -c SHA256SUMS)
```

Sanitize `RF_METAL` and `RF_METAL_AUDIT` for every ordinary CPU run, including clean-Mac runs; `tools/check-candidate` does not do this itself. `tools/check-metal` explicitly selects each backend internally. Device-loss/post-submit faults, external-edit races and power-loss recovery are not established by the focused Metal/APFS checks.

## Harness sensitivity and clean minimum-macOS runs

- [ ] After the native slot is released, verify meaningful failure sensitivity of the harness changes. A nonzero `test-all` status must fail `tools/check-clean-mac`, with default and `test-all` stderr retained. The current 0.0.2 CLI must pass both APFS fixtures; using the old CLI for the current insensitive contract must fail. Confirm restored controls pass. These native red/green checks were not run during preparation; do not report invented TDD evidence.
- [ ] Run [`tools/check-clean-mac`](../tools/check-clean-mac) on the final archive on **clean macOS 15.0**, preferably also **15.6.1**, without developer tools. Use the real pinned model and documented fixture kit, with Metal disabled. Retain OS/build and all outputs. Compare to the independently checked native baseline, inspect stderr and expected exit statuses, and check actual suggestion content; two agreeing faulty runs are not an oracle.
- [ ] Verify signatures, loading, peer/grammar failure handling and browser quarantine instructions. CPU must work without requesting Metal on a GPU-less VM. A separate explicit unavailable Metal request must fail, not fall back silently. Do not count a VM CPU pass as GPU qualification.
- [ ] Recheck the final archive digest, full manifest/inventory, source identity and extracted bytes after all runs. Add a new-archive receipt verifier to `tests/docs.cjs` only when real receipts exist, preserving all historical 0.0.1 checks.

## Performance attribution and publication hold

The timing candidate is source `8a908569400b88ea0747c338d326f24d19f96cf3`, version **0.0.1**, executable SHA-256 `c77ac05ee8cbd115a8ce718e24742dae88ae2d09f602232b016943e00f99ef04`. The new version output changes executable bytes. Do not claim identical measured/released binaries or transfer exact candidate timings to 0.0.2. Exact final-binary timing claims require new measurements of that binary after behavioural comparisons. Leave the original Linux README performance table and historical receipts unchanged.

- [ ] Independent review of the immutable final source, archive digest, complete receipts and platform/experimental wording. A changed source or archive needs fresh review and qualification.
- [ ] Coordinator fills the source, digest and receipt fields above and updates preparation wording only after accepted evidence. Obtain explicit publication authorization. This checklist does not authorize tagging or uploading.
- [ ] Only after authorization, tag the source named in `BUILD.txt`, publish the Mac archive and sidecar, independently download them again, verify exact identities and run the public-download clean-Mac gate. Preserve `v0.0.1` and every existing asset.
