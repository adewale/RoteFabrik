# Feature compatibility with GeistFabrik

The [RoteFabrik application at 8134667](https://github.com/adewale/RoteFabrik/tree/813466715373306dcb911ed34ace7eae33f911af) passed **29 paired commands** against [GeistFabrik 5466be6](https://github.com/adewale/geist_fabrik/tree/5466be6e710a17036e8c592317b383c2b4fb9643) on Linux x86-64. These are behavioral checks. See [the migration guide](../../../docs/compatibility.md) for differences in flags, storage, diagnostics and plugins.

## Live, on identical copies

The [runner](../../../tools/check-feature-pair) executed both CLIs on the nine-note density vault with fixed timestamps and UTC, the same MiniLM files and separate state. Blood 0.0.29 and Clang 19 built the standard release. [Input hashes](inputs.sha256) identify the launcher, binary, density peer, grammars and model files. The Git pin identifies the code behind the GeistFabrik launcher. No private notes or timestamps from a personal vault were used.

| Observation | Result |
| --- | --- |
| Six commands, including the expected failure for an unknown ID | 29 of 29 pairs agreed on the checked outcomes |
| `test-all` | 45 of 45 IDs in order, all per-ID counts matched, 21 suggestions |
| `validate` | 45 of 45 IDs, types and pass flags matched |
| Previews and individual test | 107 of 107 positions matched the exact text and ordered references |
| Saved Markdown | 21 blocks with identical IDs and text. Each complete file matched its expected heading, mode and footer |
| Recent text | All 24 labels and excerpts matched. Day 60 was included and day 61 was excluded |
| Novelty | 21 prompts before saving. The next day, 11 were removed and the same ten survived in order |
| Statistics | Both indexed nine notes and 16 links before writing, then ten notes and 74 links. Session summaries, graph fields and shared generator counts matched |

The 107 positions include repeats across commands. The two programs share a journal filename. Each writes its own header and footer, and the raw mode labels differ. The comparison enforces each program's documented format. It checks shared statistics and exit behavior, excluding process timing, absolute paths and unrelated presentation.

[Command counts and observations](commands.json) · [Rejected mutations](controls.json) · [Run the comparison](../../../docs/testing.md#live-command-comparison)

The [negative controls](../../../tools/check-feature-controls.cjs) corrupted one value at a time in scratch transcripts. All 11 changes failed verification. Restoring the originals restored the result. The controls include a swapped pair of zero-output generators, altered references, a wrong surviving prompt, a changed journal date and an extra byte order mark.

## Replaying the size study

We generated fresh notes, checked their order, contents and modification times and ran the candidate against [the original first pair at each size](../matrix/evidence.json). We checked the ordered output digest against GeistFabrik for each of five phases, plus exact generator counts. The archived GeistFabrik databases supplied the reference notes, vectors and stored label groups. The [older RoteFabrik partitions](../matrix/preview.json) provided an additional regression check for cluster identity. At 10,000 notes two clusters share a display label, so the reference database alone cannot establish the complete partition.

All **451 ordered positions** matched. The checks covered 20,249 note instances across the five sizes, including overlapping inputs. Each cached semantic vector matched byte for byte. The label comparison covered all 15,796 assigned paths across these runs.

| Notes | Producing | First | Repeat | Raw | Full | Graph | Matched | Clusters | Labels |
| ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 128 | 17 | 5 | 5 | 38 | 26 | 3 | 77 | 11 | 11 |
| 1,024 | 23 | 5 | 5 | 46 | 29 | 3 | 88 | 27 | 27 |
| 4,096 | 24 | 5 | 5 | 50 | 33 | 3 | 96 | 99 | 99 |
| 5,001 | 24 | 5 | 5 | 50 | 32 | 3 | 95 | 98 | 98 |
| 10,000 | 24 | 5 | 5 | 50 | 32 | 3 | 95 | 291 | 290 |

All 45 geists ran in each full preview. The producing column counts those with at least one raw suggestion. The graph phase ran just the standalone density peer. The tests used the standard release. At 10,000 notes the process also requested the wide kernel with `RF_AVX512=1`. That flag alone does not build an optimized executable. These replays ran alongside other tests and supply no timings. The [published measurements](../matrix/README.md) used a separately compiled, guarded build at a different revision.

[Results and checked projections](replays.json) · [Rerun on your machine](../../../docs/testing.md#replay-a-large-vault-without-retiming-it)

## Fresh timing on 128 notes

We timed the current application separately on the same generated 128-note input. Each row reports medians across three paired vaults. Each command used a new process. The repeat kept the database and embedding caches. Peak RSS is in MiB. CPU seconds add user and system time for each command. These ratios include CLI startup and do not predict performance on larger vaults.

| Phase | GF elapsed | RF elapsed | Speedup | GF RSS | RF RSS | GF CPU | RF CPU |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Index | 7.696 s | 0.037 s | 208.78× | 427.4 | 10.1 | 8.35 | 0.02 |
| First preview | 10.811 s | 2.908 s | 3.72× | 622.5 | 234.0 | 19.28 | 7.76 |
| Repeat preview | 8.912 s | 0.059 s | 149.93× | 597.1 | 12.5 | 12.68 | 0.04 |
| Raw | 8.218 s | 0.056 s | 145.86× | 513.3 | 12.5 | 10.66 | 0.05 |
| All filtered | 9.054 s | 0.059 s | 152.95× | 597.1 | 12.5 | 12.59 | 0.05 |
| Density only | 7.748 s | 0.047 s | 165.34× | 430.2 | 11.5 | 8.44 | 0.03 |

GeistFabrik ran first in pairs 1 and 3 and RoteFabrik ran first in pair 2. The runner checked all six phases, recorded the 45 per-generator outcomes and compared database snapshots before and after a separate diagnostic. All three pairs matched all 77 ordered positions apiece. The closed databases used 991,232 bytes in GeistFabrik and 1,044,480 bytes in RoteFabrik, a 5.4% increase. RoteFabrik's three repeat previews took 59.440, 114.559 and 58.941 ms. Speedup uses unrounded median elapsed times.

[All 36 process measurements](timing.csv) · [Per-pair checks and database bytes](pairs.json)

The host and model settings follow the [matrix procedure](../matrix/README.md#reproduce-and-verify). We used Linux x86-64 on four Intel Xeon Platinum 8573C CPUs, Clang 19 and Blood 0.0.29. For timing only, replace the standard `rf` in [the input list](inputs.sha256) with the [guarded AVX-512 build](../../../docs/encoder.md#optional-avx-512-projections) at SHA-256 `fd2de69423da05cb8b2aca7002865adcc7317acace7f8f534a47e39a3db6d999`. To rerun with the same environment variables and prerequisites, use Bash from the repository root with `RF` pointing to that build.

```bash
set -euo pipefail
export TZ=UTC RF_AVX512=1
root=$(mktemp -d)
for rep in 1 2 3; do
    first=gf
    if [[ $rep == 2 ]]; then first=rf; fi
    export OUT="$root/128-$rep-$first-audited"
    taskset -c 0-3 tools/scale-run "$GF" "$RF" 128 "$rep" "$first" audited
    node --no-warnings tools/scale-compare "$OUT" >"$OUT/comparison.json"
    node --no-warnings benchmarks/scale/check-preview.cjs "$OUT" >"$OUT/preview.json"
done
```
