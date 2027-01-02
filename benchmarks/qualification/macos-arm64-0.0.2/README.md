# macOS 0.0.2 archive qualification

These receipts describe the **actual extracted 0.0.2 archive**, not the earlier version-0.0.1 timing candidate. They record completed verification; independent acceptance and publication are separate coordinator decisions in the [release record](../../../docs/release-0.0.2.md) and [task log](../../../docs/project/LOG.md).

| Identity | Value |
|---|---|
| Frozen build source C | `06a35f926aded231d89e1b7f5c7c8813809b805f` |
| Archive | `RoteFabrik-0.0.2-macos-arm64.tar.gz` |
| Archive SHA-256 | `da4962c03d59394a6cc6f744fbf762da4a378ef0f59056833011fd2f48e812dd` |
| Archive bytes | 4,145,068 |
| Extracted `rf` SHA-256 | `6cbecd803ef7aef799696d6fd2ecdef82e8dfb4e7a0f080a587bb24c67d91e53` |
| Full inventory | 26 entries: 22 regular files and four directories |
| Manifest | 21 unique payload rows; the manifest itself is the 22nd file |
| Target | Apple silicon, macOS 15.0+, ad hoc signatures; no notarization |

An independent detached-C rebuild through unchanged `tools/package-rc`, with a separate empty cache, reproduced **every archive byte**. Complete inventory, every payload hash, all four signatures, deployment targets and system-only dependencies were checked before functional qualification. [Identity receipts](identity.json), [BUILD.txt](BUILD.txt), [manifest](SHA256SUMS), [inventory](inventory.txt) and [archive sidecar](RoteFabrik-0.0.2-macos-arm64.tar.gz.sha256) are retained here. All thirteen packaged source-derived guide/license/grammar/notice files match C; three compiler notices match the pinned compiler distribution. The CLI also exactly reproduces RF-326's independently checked version-0.0.2 source build.

The archive contains only the CLI, three peers, grammars, guide, build identity and licenses/notices. Models, vaults, databases, private traces and compiler caches are not included. Qualification used the two separately supplied pinned MiniLM files and a detached real Mara v15 database.

## Completed checks

| Lane | Result |
|---|---|
| Frozen C source | Uncached `tools/qualify`: 193 VM and 257 native fixed tests, zero fixed skips; 22 properties × 1,000 seeds; model and integration stages |
| Source import/lexical/sync | Separate passes, real Mara input enabled; import 6 native tests |
| Frozen lint | Exit 0; zero warnings/errors, 35 existing advice records |
| Actual extracted candidate | Six profiles, 146 days, 1,180 comparisons and 5,595 exact ordered positions |
| Actual extracted live comparison | 29 command pairs, 107 ordered positions; eleven negative controls rejected and restored baseline passed |
| Actual extracted scale replay | 128, 1,024, 4,096, 5,001 and 10,000 notes; all 25 output phases matched recorded answers |
| Actual extracted CLI | Import/idempotent retry, settings, peers, stats, nested paths and exact citations passed |
| Actual extracted host Metal | 30 embeddings / 11,520 components and empty-note tail bit-identical to CPU; exact ordered raw suggestions, 60 saved vectors, backend switches, model-free warm hits, failed-switch preservation and four rejected negative controls |
| Actual extracted host APFS | Insensitive 8 notes / 5 eligible; sensitive 11 / 8, each before/after legacy readers; unchanged source hashes; old CLI as current rejected at `8 !== 5` |
| Clean macOS 15.0 and 15.6.1 | Each passed all 24 driver assertions; each of three `test-all` calls had 45 successes, zero errors, status 0 |

[Six corpus summaries](corpora/smoke/summary.json), [live commands](commands.json), [live controls](controls.json), [scale replay](scale/10000.json), [host checks](native.json) and [clean-Mac receipts](clean-macos.json) retain their separate scopes. The live command/control summaries exactly match the independently recorded historical contract. Scale replay compares saved output answers; `database: null` explicitly makes no scale-database equivalence claim.

All ordinary runs cleared `RF_METAL` and `RF_METAL_AUDIT`; the clean-Mac driver was deliberately given both as `1` and correctly unset them. The actual extraction remained read-only, with the complete inventory and file hashes unchanged afterward. Execution was under an ordinary account from outside the bundle.

## Clean minimum-OS evidence

RF-327 corrected a transposition in the derived receipt's raw-count labels. Frozen C invocation fixtures independently give Mara **25**, density **21** and Kepano **20** raw suggestions; each default array has five. Their total remains 243 primary suggestions across three environments. Actual outputs, comparisons, raw artifacts, archive and source C are unchanged. The verifier now derives these labeled counts and the total from the frozen fixtures, not from the tested application or a handwritten summary.

The two existing Lima VMs ran macOS **15.0 / 24A335** and **15.6.1 / 24G90**, without installed Xcode/Command Line Tools, Blood or Node. Apple developer stubs were identified, not invoked. Native comparison used an M2 Ultra on macOS 27.0.1. All 52 ordinary-file and 20 supplemental-peer comparisons against native passed. An independent recorded-fixture comparator passed 60 checks, including 243 primary suggestions across 18 arrays and two sensitivity controls. All 42 ordinary/peer stderr files were empty; default and `test-all` stderr were retained.

Both VMs actually exposed **AppleParavirtGPU**. Fresh explicit Metal requests completed 21 notes, with exact CPU/GPU/native suggestion parity. Guest-native, read-only SQLite queries compared all 21 semantic vectors (8,064 components) and all 21 combined session vectors (8,127 components) bit for bit **on each VM**. All 84 source/model signature checks passed, normalizing only the literal GPU cache prefix. No developer tooling was installed to perform these checks.

## Public download verification

The [public-download receipt](public-download.json) is separate from prepublication source/archive qualification. Independent unauthenticated downloads from [v0.0.2](https://github.com/adewale/RoteFabrik/releases/tag/v0.0.2) matched both accepted assets exactly. The annotated tag names C; a fresh downloaded kit passed the clean macOS 15.0 gate (24 assertions, three successful 45-case `test-all` runs, 26 ordinary/ten peer comparisons and 20 independent fixture checks). All four v0.0.1 assets were freshly downloaded and preserved. Its original overall hold concerned the mislabeled receipt fields described above; reviewed RF-327 integration resolved that hold without changing source, application, fixtures, archive, tag or assets. This adds no new 15.6.1/GPU execution, timing, nil-device or browser Gatekeeper claim.

## Recheck receipts

From a full clone with C in its history, using Node 24:

```sh
node benchmarks/qualification/macos-arm64-0.0.2/check.cjs
node benchmarks/qualification/macos-arm64-0.0.2/check-tests.cjs
tools/check-readme --docs-only
```

The verifier independently pins the archive identity, complete manifest/inventory, frozen source-derived files, original corpus/live/scale contracts and bounded host/VM receipts. Fourteen [receipt corruption controls](receipt-controls.json) reject altered/missing evidence, wrong source/OS/output counts, string-valued parity and invented unavailable-device coverage; every restored copy passes. Controls mutate disposable copies only. It checks evidence consistency; it does **not** download the archive, execute the programs, independently attest a runtime or authorize publication. For actual-byte verification, obtain the archive and sidecar from the release, verify the archive checksum, then verify every extracted manifest entry. The [release checklist](../../../docs/release-0.0.2.md) gives the native commands. Run `tools/check-candidate` from **C**, not the later receipt commit, because it checks `BUILD.txt` against the source checkout.

## Limits and performance

- CPU remains the default. Metal is experimental opt-in and is not a latency improvement promise. The separate [larger candidate study](../macos-arm64/missing-2027-01-02/README.md) measured version 0.0.1, executable `c77ac05…`; its exact timings/byte identity do not transfer to this version-bumped archive. This qualification performed no new timing study.
- Live Mac GeistFabrik's large `cluster_mirror`/group differences remain documented and GF speedups withheld; the small live lane and recorded canonical corpus/scale lanes here passed independently.
- The clean VMs share one physical host, not separate bare-metal Macs. Guest GPU results cover the paravirtualized devices, not every Apple GPU or driver.
- Both guest GPUs were available. No unavailable/nil-device Mac, device-loss/post-submit failure, concurrent source-edit race or power-loss case was induced. Linux platform rejection and focused shader/dispatch failure controls are separate evidence.
- Neither local kit transfer nor unauthenticated downloads exercised a browser's Gatekeeper/quarantine UX. Programs are ad hoc signed, not Developer ID signed or notarized. Separate public-download identity and fresh clean-15.0 execution are recorded above. The unchanged clean driver discards write stderr; retained raw/default/`test-all` and peer stderr were reviewed.
- APFS tests do not establish managed-state directory aliases or wildcard characters in literal directory names. Only the exact archive digest above is covered; Linux retains its separately qualified **0.0.1** download, with no Linux 0.0.2 archive claim.

Full raw outputs, commands, source/kit hashes, independent rebuild artifacts and fault-control reproductions were retained outside Git. These small receipts do not contain the model or raw databases.
