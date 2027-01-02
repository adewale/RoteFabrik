# RoteFabrik

**Rediscover ideas in your Obsidian vault.** RoteFabrik reads your Markdown notes and asks questions you might never think to search for. Its 45 small programs, called *geists*, act as [programmable muses](https://speakerdeck.com/adewale/geistfabrik-and-ai-augmented-software-development?slide=3). One challenges a claim you made. Another puts two apparently unrelated notes side by side.

<a href="https://github.com/adewale/RoteFabrik/raw/refs/heads/main/docs/media/RoteFabrik-Bloodshot.mp4">
  <picture>
    <source media="(prefers-reduced-motion: reduce)" srcset="docs/media/RoteFabrik-still.webp">
    <img src="docs/media/RoteFabrik.webp" alt="Watch RoteFabrik turn old notes into new questions and see how it scales to 10,000 notes.">
  </picture>
</a>

[Watch with sound (30 seconds, MP4)](https://github.com/adewale/RoteFabrik/raw/refs/heads/main/docs/media/RoteFabrik-Bloodshot.mp4) · [Speaker Deck slides](https://speakerdeck.com/adewale/geistfabrik-and-ai-augmented-software-development)

In the [sample notebook](tests/fixtures/mara-01/input/Personal/The%20first%20bowl%20cracks%20at%20the%20foot.md), Mara describes a bowl that cracked while cooling. Run the claim harvester four days later and it asks her this question.

> In [[The first bowl cracks at the foot]] you claimed: "Took a photograph of the broken edge, which shows more of the process than the finished bowl would have." Is that still true - and what would change your mind?

A default session filters out repetition and samples up to five suggestions. That gives a forgotten note a chance to surface alongside a favourite. You choose which links to follow, what to write in your journal and [which geists to keep](docs/config.md).

[Explore all 45 geists](docs/features.md) or search the [interactive feature inventory](docs/features.html). For the interactive version, choose **Download raw file** on GitHub and open the saved HTML in your browser.

RoteFabrik is a [Blood](https://blood-lang.org/) port of [GeistFabrik](https://github.com/adewale/geist_fabrik). The CLI and compiled plugins run locally without Python. It runs on Linux with an x86-64-v3 CPU and on Macs with Apple silicon and macOS 15 or newer. See the [changelog](CHANGELOG.md).

## Install

Choose the download for your platform. Verify the matching `.sha256` file and keep the four programs and `grammars/` together.

- [Mac 0.0.2](https://github.com/adewale/RoteFabrik/releases/tag/v0.0.2) targets Apple silicon and macOS 15 or later. See the [archive identity and qualification record](docs/release-0.0.2.md) and [Apple silicon guide](docs/distribution-macos.md). The programs use ad hoc signatures, not an Apple Developer ID signature, and are not notarized.
- [Linux 0.0.1](https://github.com/adewale/RoteFabrik/releases/tag/v0.0.1) is the separately qualified download. [Linux x86-64-v3](docs/distribution.md) requires glibc 2.38 or later. AVX-512 is optional. No Linux 0.0.2 archive or qualification is claimed.

CPU inference is the default. On supported Macs, [experimental Metal projections](docs/encoder.md#experimental-apple-gpu-projections) require explicit `RF_METAL=1`; an unavailable GPU request fails rather than silently falling back to CPU. The tested pre-version-bump candidate was slower with Metal on the larger Mac workloads; GPU selection is not a promise of lower latency. You can also [build portable source](#build) on either platform.

Run `./rf --version` in the extracted folder. The examples below use a source checkout and its sample notes.

## Build

Install [Blood 0.0.30](https://github.com/anomalyco/blood/releases/tag/v0.0.30) and Clang 16 or newer. We tested with Clang 19 on Linux and Apple Clang 21 on a Mac. Source builds remain portable; this does not qualify a new Linux 0.0.2 binary.

```sh
git clone https://github.com/adewale/RoteFabrik.git
cd RoteFabrik
blood pkg fetch
export BLOOD_OFFLINE=1
tools/build
```

## Try it

Reproduce Mara’s question on a temporary copy of her 21 files. This example runs just the claim harvester and needs no model.

```sh
vault=$(realpath "$(mktemp -d)")/vault
tools/stage-sample mara-01 "$vault"
build/rf init "$vault"
build/rf invoke "$vault" --date 2024-01-31 --geist claim_harvester --no-filter
```

For a full session, [set up the two MiniLM files](docs/weights.md#set-up-the-model) and set `RF_MODEL`. Run this on the same copy to see five suggestions, including a connection between *Waiting time* and *A map can hide the route*.

```sh
build/rf invoke "$vault" --date 2024-01-31
```

## Use your own notes

Keep `RF_MODEL` set and point `vault` at a copy of your notes. A preview leaves your source notes alone and updates the index and history in `_rotefabrik/`. That directory can contain private note text.

```sh
vault="$HOME/Notes copy"
build/rf init "$vault"
build/rf invoke "$vault"
build/rf stats "$vault"
```

Run `build/rf invoke "$vault" --write` to save the session. Open `geist journal/YYYY-MM-DD.md` in Obsidian and follow the links. GeistFabrik uses the same journal path, so avoid `--force` unless you intend to replace an entry.

[Choose geists and filters](docs/preview.md) · [Move from GeistFabrik](docs/compatibility.md) · [Write a plugin](docs/sdk.md)

## Benchmarks against GeistFabrik

### Historical Linux x86-64 candidate

Median seconds for GeistFabrik (GF) and RoteFabrik (RF), three pairs per generated vault. First run includes indexing and the first five suggestions. Repeat uses the same day and index.

| Notes | First run (GF → RF) | Speedup | Repeat (GF → RF) | Speedup |
| ---: | ---: | ---: | ---: | ---: |
| 128 | 18.697 → 2.822 | 6.62× | 9.416 → 0.067 | 140.56× |
| 1,024 | 29.918 → 12.651 | 2.36× | 10.303 → 0.500 | 20.60× |
| 4,096 | 71.957 → 46.366 | 1.55× | 15.873 → 1.946 | 8.16× |
| 5,001 | 96.400 → 55.901 | 1.72× | 27.005 → 2.166 | 12.47× |
| 10,000 | 199.848 → 116.597 | 1.71× | 69.401 → 5.114 | 13.57× |

All 45 geists ran and all 1,353 ordered results matched, including repeats. At 10,000 notes, RoteFabrik used 45.3% less peak memory on the first run and 7.6% more database space.

[All phases, CPU, memory and disk](benchmarks/qualification/matrix-0bc1fe3/metrics.md) · [Method and raw data](benchmarks/qualification/matrix-0bc1fe3/README.md)

We compared GF `5466be6` and RF `0bc1fe3` on the same four Linux CPUs using the candidate’s [optional AVX-512 projections](docs/encoder.md#optional-avx-512-projections). The [tagged Linux build](benchmarks/qualification/linux-x86_64-v3/README.md) passed separate compatibility checks.

### Historical Mac CPU/Metal candidate

The completed [4,096/10,000-note study](benchmarks/qualification/macos-arm64/missing-2027-01-02/README.md) used the same candidate bytes for CPU and Metal: source `8a908569400b88ea0747c338d326f24d19f96cf3`, reporting version **0.0.1**, executable SHA-256 `c77ac05ee8cbd115a8ce718e24742dae88ae2d09f602232b016943e00f99ef04`. These are **not timings of the published Mac 0.0.2 archive**.

Median elapsed seconds from three pairs per size/backend on an Apple M2 Ultra. First preview excludes indexing; index + first preview sums both commands within each pair before taking the median.

| Notes | Backend | First preview elapsed (s) | Index + first preview elapsed (s) | Repeat elapsed (s) |
| ---: | --- | ---: | ---: | ---: |
| 4,096 | CPU | 23.928 | 24.573 | 1.263 |
| 4,096 | Metal | 34.576 | 35.407 | 1.295 |
| 10,000 | CPU | 67.485 | 68.942 | 3.774 |
| 10,000 | Metal | 86.197 | 87.677 | 3.468 |

Metal used less process CPU time but had higher first-preview elapsed time at both sizes. CPU remains the default. Repeats reuse embeddings and do not prove GPU work. Modes ran sequentially on a loaded desktop, not a randomized reserved host; process RSS excludes GPU allocations. See [CPU/RSS details and methodology](benchmarks/qualification/macos-arm64/missing-2027-01-02/README.md#candidate-process-costs).

Candidate CPU/Metal suggestions, vectors and persisted labels matched exactly. Live Mac GF differed in `cluster_mirror` and stored groups, so **all GF speedups for both sizes are withheld**. The [historical Mac archive report](benchmarks/qualification/macos-arm64/README.md) retains its separate measurements. The [published 0.0.2 record](docs/release-0.0.2.md) establishes separate actual-archive correctness, not a new timing study.

[User guide](docs/README.md) · [Dependencies](docs/dependencies.md) · [Report a bug](https://github.com/adewale/RoteFabrik/issues/new/choose) · [Contribute](.github/CONTRIBUTING.md) · [Porting lessons](Porting_lessons.md) · [Release checklist](docs/release-0.0.2.md) · [0.0.1 release records](docs/release-0.0.1.md) · [MIT license](LICENSE) · [Notices](docs/README.md#attribution)
