# Completed native Mac measurements: RF-320

Collected on an Apple M2 Ultra running macOS 27.0.1, from 2027-01-02 11:53:39Z to 13:11:31Z. This completes the 4,096- and 10,000-note native measurements for the public 0.0.1 release and one candidate with CPU and Metal modes.

**All three series are complete diagnostic comparisons, not GF speedup results.** Live Mac GeistFabrik differs in `cluster_mirror` and persisted label groups at both sizes. Every GF/RF speed ratio is withheld, including phases whose displayed rows happen to agree. No oracle or tolerance was changed.

## Identity and protocol

The [provenance record](provenance.json) separates three identities:

- **Runner:** `f844ca26cb5c264eac71632ea117e3a0258444c3`, unchanged throughout collection. The coordinator supplied the integrated full-suite and Metal prerequisite passes before granting the timing slot.
- **Public 0.0.1:** archive SHA-256 `a4ccababda922672d33d379b38c0f6bc9325e679d134dba5c6d662193cc01c60`, packaged source `377d849a5526834d5f937c8e880539b748486fff`, executable `f7049f6b3ed7d98af11f6cb8b00d14aceee2e31dc8275abc6f6e212f115c4b95`. This is not the [earlier archive receipt](../RoteFabrik-0.0.1-macos-arm64.tar.gz.sha256); the [archive identity explanation](../README.md#archive-identities) preserves that distinction.
- **Candidate:** [source](candidate.SOURCE) `8a908569400b88ea0747c338d326f24d19f96cf3`, executable `c77ac05ee8cbd115a8ce718e24742dae88ae2d09f602232b016943e00f99ef04`. The coordinator provided this read-only build with `BLOOD_CPU=apple-m1`, `MACOSX_DEPLOYMENT_TARGET=15.0` and `BLOOD_OBJ_CACHE=0`. It reports version **0.0.1**, not the published Mac 0.0.2 archive. It was not rebuilt or replaced. Both CPU and Metal series used these exact bytes and [peers/grammars](candidate.SHA256SUMS).

The isolated reference installation stayed at GeistFabrik `5466be6e710a17036e8c592317b383c2b4fb9643`, with its frozen lockfile, Python 3.12.16, PyTorch 2.9.0 and scikit-learn 1.7.2. Native Node 24.22.3 ran the collector. The same pinned MiniLM weights and tokenizer served both engines. Frozen offline dependency checks and source/model/program integrity checks passed before collection, after every pair and after all modes. The existing user's reference checkout was not modified.

Each mode has three fresh pairs per size, ordered GF-first, RF-first, GF-first. Both engines use the same vault path, note contents, timestamps and enumeration order. The six timed phases are initialize, first, repeat, unfiltered, filtered and graph-only. There are **72 timed process samples per mode, 216 total**. The GF cold command includes `--verbose` to prove MPS selection and a cold cache. Metal mode includes completion auditing; every new note completed on the GPU in each cold run. These diagnostic costs are inside the timers. Keep these series separate from the older release table's `audited` measurements.

### Desktop limitations

The coordinator stopped its builds, containers and VMs for the granted slot. This was nevertheless a desktop, **not a reserved-CPU or otherwise controlled host**. One-minute load averages ranged from 5.03 to 17.15:

| Series | Minimum load | Maximum load |
| --- | ---: | ---: |
| Release | 6.77 | 17.15 |
| Candidate CPU | 7.63 | 14.05 |
| Candidate Metal | 5.03 | 13.40 |

Modes ran sequentially: release, CPU, then Metal. CPU/Metal trials were not randomized or interleaved. Engine-first order alternated only within each mode. Peak memory is process RSS and excludes GPU allocations. Treat timing differences as observations of these runs, not controlled causal estimates.

## Observed first-preview costs

Medians of three pairs. Elapsed and process CPU time are seconds; memory is MiB. Index + first is summed **within each pair** before taking the median. The full phase tables retain their separately measured GF times but show no GF/RF ratios.

| Notes | RF series | First elapsed | Index + first elapsed | First CPU | First peak MiB |
| ---: | --- | ---: | ---: | ---: | ---: |
| 4096 | Public 0.0.1 | 23.893 | 24.545 | 86.11 | 471.0 |
| 4096 | Candidate CPU | 23.928 | 24.573 | 86.35 | 484.7 |
| 4096 | Candidate Metal | 34.576 | 35.407 | 29.97 | 472.5 |
| 10000 | Public 0.0.1 | 64.384 | 66.261 | 214.69 | 752.8 |
| 10000 | Candidate CPU | 67.485 | 68.942 | 217.27 | 760.0 |
| 10000 | Candidate Metal | 86.197 | 87.677 | 76.25 | 754.5 |

**Metal was slower in elapsed time in this series**, despite completing every cold note on the GPU and using less process CPU time. This is not evidence of CLI acceleration. Repeat runs reuse embeddings and do not prove GPU work.

## Candidate process costs

Medians from the same three repetitions per size/backend. Process CPU is user + system time; RSS is KiB / 1,024. Index + first preview adds elapsed and CPU time within each pair and takes the larger process RSS, then takes medians. **Do not add displayed phase medians**: Metal at 4,096 notes totals 35.407 seconds, not 35.229. RSS excludes GPU allocations and is not total backend memory or energy use.

| Notes | Backend | Phase | Elapsed (s) | Process CPU (s) | Peak process RSS (MiB) |
| ---: | --- | --- | ---: | ---: | ---: | ---: |
| 4,096 | CPU | First preview | 23.928 | 86.35 | 484.7 |
| 4,096 | CPU | Index + first preview | 24.573 | 86.88 | 484.7 |
| 4,096 | CPU | Repeat | 1.263 | 1.24 | 190.5 |
| 4,096 | Metal | First preview | 34.576 | 29.97 | 472.5 |
| 4,096 | Metal | Index + first preview | 35.407 | 30.65 | 472.5 |
| 4,096 | Metal | Repeat | 1.295 | 1.27 | 190.6 |
| 10,000 | CPU | First preview | 67.485 | 217.27 | 760.0 |
| 10,000 | CPU | Index + first preview | 68.942 | 218.60 | 760.0 |
| 10,000 | CPU | Repeat | 3.774 | 3.73 | 441.7 |
| 10,000 | Metal | First preview | 86.197 | 76.25 | 754.5 |
| 10,000 | Metal | Index + first preview | 87.677 | 77.61 | 754.5 |
| 10,000 | Metal | Repeat | 3.468 | 3.45 | 444.5 |

## Behavioural verdicts and retained receipts

| Series | Collection exit | `--check` exit | Phase table | Build | Audit | Samples | Conditions |
| --- | ---: | ---: | --- | --- | --- | --- | --- |
| Release | 1 | 1 | [summary](release/summary.md) | [build](release/build.json) | [audit](release/audit.json) | [samples](release/samples.csv) | [conditions](release/conditions.csv) |
| Candidate CPU | 1 | 1 | [summary](cpu/summary.md) | [build](cpu/build.json) | [audit](cpu/audit.json) | [samples](cpu/samples.csv) | [conditions](cpu/conditions.csv) |
| Candidate Metal | 1 | 1 | [summary](metal/summary.md) | [build](metal/build.json) | [audit](metal/audit.json) | [samples](metal/samples.csv) | [conditions](metal/conditions.csv) |

Exit 1 means complete, internally checked evidence with live differences, not an incomplete run or a failed invariant. There were no exit-2 checks. [Mode timestamps and statuses](modes.csv) record the collection window.

In every pair:

- RF ordered output and all 45 generator/filter outcomes match the fixed recorded x86 GF expectations.
- Source integrity, initialization, indices, ordered links/tags and stored vector checks pass. Maximum semantic component error against live GF is approximately `3.56e-7`, within the unchanged comparison policy.
- Live GF cold, repeat and graph output rows match RF. Raw and full output differ **only for `cluster_mirror`**; stored label groups differ too. All GF/RF speedups therefore remain withheld for both sizes.

### Exact candidate CPU/Metal parity

The benchmark-only [mode comparator](../compare-modes.cjs) reuses the existing pair checker, then compares the candidate directly. [Parity evidence](candidate-parity.json) covers all six CPU/Metal pairs:

- Exact ordered RF rows in cold, repeat, raw, full and graph phases; identical initialization and filter audit output.
- 42,288 semantic cache vectors and 42,288 session vectors, byte for byte, with exact paths and dates.
- All 32,367 persisted label rows, including label text, policy and epoch. Empty or missing comparisons are rejected.
- Matching RF/density/model identities, pinned grammar identities, identical input hashes/enumeration and supplementary same-peer attestations.

Only **one `metal-v1/` prefix on Metal semantic-cache signatures** is removed for comparison. No vector, path, date, label, policy, epoch or remaining signature field is ignored.

[Corruption controls](../compare-modes-tests.cjs) change disposable evidence copies, never the retained originals. [Results](candidate-parity-controls.log) reject altered transcript text, semantic bytes, session bytes, label text, label policy, label epoch, cache prefix, a missing semantic row and empty labels. Each corruption is followed by a passing restored control.

The [CPU](cpu/identity.json) and [Metal](metal/identity.json) peer identities are explicitly **retrospective supplementary attestations**. They derive from the common read-only candidate manifest and retained before/after shell checks, not extra fields recorded by `run.cjs`. Raw `build.json` remains unchanged and independently records RF, density and model digests. The [identity log excerpt](identity-checks.log) replaces two local absolute paths with `$RF_RELEASE` and `$RF_CANDIDATE`; the full external log is SHA-256 anchored in the attestations and provenance. Unrecorded per-mode peers rely on these shell checks, not independent runner fingerprints.

## Replay the evidence without new timings

Recompute the numeric tables offline from the retained CSVs, without launching either engine:

```sh
node benchmarks/qualification/macos-arm64/metrics.cjs
node benchmarks/qualification/macos-arm64/metrics-tests.cjs
tools/check-readme --docs-only
```

The formatter validates complete pairs and recorded identities/diagnostic status; the tests guard the README summary, detailed table and original first-preview table, including corruption/drift and restored controls. These are consistency checks, not a fresh runtime/parity attestation. Full replay still needs the raw evidence below.

Retain raw directories outside Git: both vault copies, transcripts, timers, input manifests and closed databases. The candidate parity replay also needs the supplementary `identity.json` in each mode and common `candidate.SHA256SUMS` / `identity-checks.log` beside the mode directories. Set `RAW` to that retained root. From a full checkout with native Node 24:

```sh
bench=benchmarks/qualification/macos-arm64
study="$bench/missing-2027-01-02"
for mode in release cpu metal; do
    status=0
    node "$bench/run.cjs" --check "$RAW/$mode" || status=$?
    test "$status" -eq 1
    for file in build.json audit.json samples.csv conditions.csv summary.md; do
        cmp "$RAW/$mode/$file" "$study/$mode/$file"
    done
done
node "$bench/compare-modes.cjs" "$RAW/cpu" "$RAW/metal" | cmp - "$study/candidate-parity.json"
node "$bench/compare-modes-tests.cjs" "$RAW/cpu" "$RAW/metal"
```

The shareable summaries alone cannot reconstruct the full raw comparison. `--check` needs the retained databases, sources and transcripts; the parity comparator additionally needs the supplementary identity receipts.

## Collect a new series

Do not infer a new quiet-host slot from this completed study. Arrange one before retiming. Use a separate clean runner checkout at `f844ca26cb5c264eac71632ea117e3a0258444c3`, the frozen reference setup described in the [main guide](../README.md#reproduce-the-completed-missing-size-study), and a qualified, pinned read-only candidate. Verify its full peer manifest before and after each mode. Never rebuild between CPU and Metal trials.

The collection commands used were the following, with `RAW` a new external scratch root and `RF_CANDIDATE` the fixed candidate path. Each command returned 1 and was immediately replayed with `--check` before the next mode. An exit 2 must stop collection; do not discard it or relax a check.

```sh
node "$bench/run.cjs" "$GF_CHECKOUT" "$RF_RELEASE" "$RAW/release" missing release
node "$bench/run.cjs" --check "$RAW/release"
node "$bench/run.cjs" "$GF_CHECKOUT" "$RF_CANDIDATE" "$RAW/cpu" missing cpu
node "$bench/run.cjs" --check "$RAW/cpu"
node "$bench/run.cjs" "$GF_CHECKOUT" "$RF_CANDIDATE" "$RAW/metal" missing metal
node "$bench/run.cjs" --check "$RAW/metal"
```
