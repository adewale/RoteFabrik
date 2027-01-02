# RoteFabrik 0.0.2 release checklist

The exact archive below passed the recorded source, extracted-program and clean-Mac checks. This record was added **after construction**: frozen source C contains a pre-build snapshot linking to this current main-branch record. `BUILD.txt` names C; the archive digest and qualification receipts were committed afterward rather than modifying the frozen build input. Independent acceptance and publication are separate checklist decisions below; the tag must name C from `BUILD.txt`, not a later receipt commit. Do not replace the [0.0.1 release records](release-0.0.1.md), tag or assets.

## Scope and identity

- Published download: [Mac 0.0.2](https://github.com/adewale/RoteFabrik/releases/tag/v0.0.2), `RoteFabrik-0.0.2-macos-arm64.tar.gz` and its `.sha256` sidecar.
- Apple silicon, macOS 15 or newer. Ad hoc signatures only: no Apple Developer ID signature or notarization. Follow the [packaged guide](distribution-macos.md) for checksum and browser quarantine handling.
- CPU inference is the default. [Experimental Metal projections](encoder.md#experimental-apple-gpu-projections) require explicit `RF_METAL=1`. An unavailable request fails rather than silently falling back to CPU.
- Source builds remain portable. Linux users retain the separately qualified [Linux 0.0.1 download](https://github.com/adewale/RoteFabrik/releases/tag/v0.0.1). No Linux 0.0.2 archive or qualification is claimed.
- Source commit: **06a35f926aded231d89e1b7f5c7c8813809b805f**.
- Archive SHA-256: **da4962c03d59394a6cc6f744fbf762da4a378ef0f59056833011fd2f48e812dd**; **4,145,068 bytes**.
- 0.0.2 qualification receipts: [version-specific report](../benchmarks/qualification/macos-arm64-0.0.2/README.md), including full inventory/manifest/build identity, independent exact rebuild, six corpus summaries, live controls, scale, host and clean-Mac evidence. These are separate from historical [Mac benchmark receipts](../benchmarks/qualification/macos-arm64/README.md).

The journal/template casing fix has native APFS probe evidence in [portability](portability.md#native-apfs-folder-regression-rf-322). The actual 0.0.2 extracted CLI also passed both volume contracts, including repeat reads after the old CLI and rejection when the old CLI was supplied as current. Managed-state directory aliases and wildcard characters in literal directory names remain outside that evidence. Keep these limits in the release notes.

## Prerequisites and source qualification

RF-320's exclusive timed collection ended at 13:11:31 UTC before this qualification began. No native qualification overlapped those measurements. This task added no new timing study.

- [x] Review and integrate RF-320 evidence: complete repetitions, unchanged measured payloads, real Metal completions and ordered comparisons. Retain known GeistFabrik clustering discrepancies and any withheld speedup verdict; do not turn differing outputs into a speed claim.
- [x] Freeze a clean source commit with matching `package.blood` and CLI version 0.0.2. Review the [changelog](../CHANGELOG.md), platform scope and [README](../README.md).
- [x] Supply the real pinned [MiniLM model](weights.md) and a detached, closed [Mara v15 import database](../tests/fixtures/import/README.md#generate-a-fresh-snapshot). Require the recorded import cases, not a synthetic-only run or skip.
- [x] Run full [`tools/qualify`](../tools/qualify), plus separate [`tools/check-import`](../tools/check-import), [`tools/check-lexical`](../tools/check-lexical) and [`tools/check-sync`](../tools/check-sync). Retain exact revisions, commands, statuses and summaries. Earlier suite counts are historical, not new results.
- [x] Run frozen lint with **zero warnings**. Do not weaken warnings or assertions. Retain compiler identity and any advice separately.

For reproduction, use a clean separate checkout of **C**, the exact source named above. The later receipt commit is not the build source. The native slot was released before these commands:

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

- [x] Run [`tools/package-rc`](../tools/package-rc) on native Apple silicon from the clean immutable source. Retain compiler and linker identities, minimum deployment target 15.0, signatures, permitted system dependencies, notices and complete expected archive inventory. Packaging needs the pinned compiler distribution and network access to fetch locked packages into an empty cache.
- [x] Independently compute and pin the archive SHA-256, not merely a self-consistent manifest. Require a nonempty sidecar and full manifest inventory. Compare retained `BUILD.txt` and `SHA256SUMS` with the extraction, verify every expected entry, and require `BUILD.txt` source to equal the frozen commit. Recheck all identities after qualification.
- [x] Verify `./rf --version` reports `RoteFabrik 0.0.2`. Keep the four executables and `grammars/` together. Make the extraction read-only and exercise it under an ordinary account from another directory.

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

- [x] [`tools/check-candidate`](../tools/check-candidate): README, feature, compatibility, session, adversarial and peer checks, plus **six profiles / 1,180 comparisons**. Reverify archive identities before and after. Darwin skips the x86 AVX-512 check; that skip does not test Metal.
- [x] [`tools/check-cli`](../tools/check-cli) against the extracted CLI with the real detached Mara database, including import and idempotent retry. [`tools/check-import`](../tools/check-import) alone is a source-level test, not this CLI gate.
- [x] [`tools/check-stats`](../tools/check-stats) against the extracted CLI with real import input, and [`tools/check-nested`](../tools/check-nested) for both nested creation orders and exact citations.
- [x] **29 live command pairs and controls**, using [`tools/check-feature-pair`](../tools/check-feature-pair) and [`tools/check-feature-controls.cjs`](../tools/check-feature-controls.cjs).
- [x] **Five scale replays**, at 128, 1,024, 4,096, 5,001 and 10,000 notes, using [`tools/check-scale-replay`](../tools/check-scale-replay). A saved-answer replay is not a new timing measurement.
- [x] [`tools/check-metal`](../tools/check-metal) natively against the **actual extracted binary**. Require real GPU completions on cold/switch runs, exact component and ordered raw comparisons, cache/session preservation, model-free failure checks, empty-note tail and all negative controls. This focused check alone is not larger filtered-pipeline parity; retain RF-320's exact scope separately.
- [x] Native APFS insensitive and sensitive integration via [`tools/check-folders`](../tools/check-folders) with `--rf "$bin/rf"`. Require **8 notes / 5 eligible** on insensitive APFS and **11 / 8** on sensitive APFS. Preserve the exact path-layer probes, handwritten oracle, source hashes, legacy probe and 0.0.1 CLI negative controls. Repeat the current CLI after legacy initialization; do not pass the new binary as `PRE_FIX_RF`.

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

- [x] Verify meaningful harness failure sensitivity after the timing slot is released. RF-326 independently reproduced the old harness's false pass after real successful `test-all` calls followed by injected status 73; the corrected harness failed and retained stderr, and restored controls passed. Omitted environment sanitization failed its real-CLI adapter control. The version-0.0.2 source-build CLI exactly matches this archive's CLI bytes; actual-archive APFS positive and old-as-current negative runs also passed separately.
- [x] Run [`tools/check-clean-mac`](../tools/check-clean-mac) on the final archive on **clean macOS 15.0**, preferably also **15.6.1**, without developer tools. Use the real pinned model and documented fixture kit, with Metal disabled. Retain OS/build and all outputs. Compare to the independently checked native baseline, inspect stderr and expected exit statuses, and check actual suggestion content; two agreeing faulty runs are not an oracle.
- [x] Verify signatures, loading, peer/grammar failure handling and quarantine instructions. Both clean guests actually expose AppleParavirtGPU: ordinary CPU runs cleared inherited Metal flags, and separate fresh GPU requests completed 21 notes. On each VM all 8,064 semantic and 8,127 session components matched CPU bit for bit. No GPU-less/nil-device Mac case was exercised; unavailable-device, device-loss and post-submit fault coverage must not be inferred. Local transfer did not exercise browser Gatekeeper UX; the ad hoc/notarization warning and quarantine instructions were reviewed.
- [x] Recheck the final archive digest, full manifest/inventory, source identity and extracted bytes after all runs. The new-archive receipt verifier in `tests/docs.cjs` preserves all historical 0.0.1 checks and verifies actual version-specific receipts.

## Performance attribution and publication hold

The timing candidate is source `8a908569400b88ea0747c338d326f24d19f96cf3`, version **0.0.1**, executable SHA-256 `c77ac05ee8cbd115a8ce718e24742dae88ae2d09f602232b016943e00f99ef04`. The new version output changes executable bytes. Do not claim identical measured/released binaries or transfer exact candidate timings to 0.0.2. Exact final-binary timing claims require new measurements of that binary after behavioural comparisons. Leave the original Linux README performance table and historical receipts unchanged.

- [x] Independent review of the immutable final source, archive digest, complete receipts and platform/experimental wording. A changed source or archive needs fresh review and qualification.
- [x] Coordinator records integrated acceptance after independent review. The user's request authorizes publication only after the four tasks and release qualification are complete; RF-324 must be claimed separately. This evidence record alone does not authorize tagging or uploading.
- [x] After authorization, tag the source named in `BUILD.txt`, publish the Mac archive and sidecar, independently download them again, verify exact identities and run the public-download clean-Mac gate. Preserve `v0.0.1` and every existing asset.

RF-323 candidate D `5a6363a5ba244fa43fbc45d461146ed9fa8ceb87` received fresh independent acceptance and was integrated at `a2786b6afe660b4ae99b686affd1e0bcb16964fd`. The reviewer reran actual extracted CLI/import/stats/nested/Metal/APFS checks, supplied plus 20 additional receipt controls, and checked all 870 clean-validation artifact hashes and recorded-fixture/vector comparisons. Combined `tools/check` passed again after integration (193 VM, 257 native, 22 properties × 1,000 seeds), with zero lint warnings/errors. This acceptance preserves the stated unavailable-device/browser/device-loss limits. RF-324 publication and fresh public-download verification are separate from that acceptance; the published tag identifies **C**, not D or an integration commit.

## Public publication and download verification

[Release v0.0.2](https://github.com/adewale/RoteFabrik/releases/tag/v0.0.2), ID 507711099, became public at **2027-01-02 14:37:28 UTC**. Annotated tag object `1129acdad7b20e40ad0216c2229d7ba35a90aa8c` peels to C. Exactly the accepted Mac archive and 102-byte sidecar were uploaded; neither was rebuilt or replaced. A separate verifier fetched both official public URLs with fresh unauthenticated requests and confirmed byte-for-byte equality with the qualified store, complete inventory/manifest, 13 source-derived files, all four strict ad hoc signatures and minimum macOS 15.0. See the separate [public-download receipt](../benchmarks/qualification/macos-arm64-0.0.2/public-download.json).

A fresh kit containing those downloaded bytes passed the clean **macOS 15.0 / 24A335** gate: 24 assertions, three `test-all` runs each with 45 successes/zero errors/status zero, 26 ordinary and ten peer comparisons against native, and 20 independent frozen-fixture checks including two negative controls. All 12 ordinary and two peer stderr captures plus driver stderr were empty. This was a new public-download run, not a new 15.6.1 or GPU study; earlier checks apply only because all bytes match. All four existing v0.0.1 assets were also freshly downloaded and retained their exact identities; the v0.0.1 tag and release body were preserved.

The public verifier caught transposed raw-count labels in the derived clean-Mac receipt, while actual outputs and independent fixtures already agreed. RF-327 corrected only those labels to Mara/density/Kepano **25/21/20** (five defaults each), derived their guards from frozen C fixtures, received fresh review and integrated at `d3c3dfadaf7340dc3876e46e2663cea607c9102a`. The 243-suggestion total, actual outputs, source C, archive, tag and public assets never changed. The original diagnostic remains retained; the receipt records the resolved hold explicitly.

Both test VMs were restored to their initially stopped state. No browser Gatekeeper UX, synthetic quarantine clearing, unavailable/nil-device Mac, device loss or new timing result is claimed. The driver still discards write stderr, and second-day output was checked against native rather than an independent second-day fixture.
