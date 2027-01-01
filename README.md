# RoteFabrik

**Rediscover ideas in your Obsidian vault.** RoteFabrik reads your Markdown notes, looks for ideas worth revisiting and prints suggestions with links back to the originals. A default preview shows up to five suggestions. You can save the session in a dated Markdown journal.

In the [sample notebook](tests/fixtures/mara-01/input/Personal/The%20first%20bowl%20cracks%20at%20the%20foot.md), Mara describes a bowl that cracked while cooling. Four days later, RoteFabrik asks her this question.

> In [[The first bowl cracks at the foot]] you claimed: "Took a photograph of the broken edge, which shows more of the process than the finished bowl would have." Is that still true - and what would change your mind?

RoteFabrik is a [Blood](https://blood-lang.org/) port of [GeistFabrik](https://github.com/adewale/geist_fabrik). The CLI, its 45 suggestion generators (*geists*) and compiled plugins run locally without Python. The default build targets Linux on x86-64-v3 CPUs.

## Build

Install [Blood 0.0.30](https://github.com/anomalyco/blood/releases/tag/v0.0.30) and Clang 16 or newer. We tested with Clang 19.

```sh
git clone https://github.com/adewale/RoteFabrik.git
cd RoteFabrik
blood pkg fetch --frozen
export BLOOD_OFFLINE=1
tools/build
```

## Try it

Reproduce Mara’s question on a temporary copy of her 21 files. This example runs just the claim harvester and needs no model.

```sh
vault=$(mktemp -d)/vault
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

Median seconds for GeistFabrik (GF) and RoteFabrik (RF), three pairs per generated vault. First run includes indexing and the first five suggestions. Repeat uses the same day and index.

| Notes | First run (GF → RF) | Speedup | Repeat (GF → RF) | Speedup |
| ---: | ---: | ---: | ---: | ---: |
| 128 | 18.556 → 2.769 | 6.70× | 9.271 → 0.062 | 149.96× |
| 1,024 | 30.525 → 13.175 | 2.32× | 10.179 → 0.525 | 19.38× |
| 4,096 | 77.492 → 46.877 | 1.65× | 16.498 → 1.885 | 8.75× |
| 5,001 | 94.678 → 56.302 | 1.68× | 26.585 → 2.399 | 11.08× |
| 10,000 | 198.205 → 117.924 | 1.68× | 71.843 → 5.663 | 12.69× |

All 45 geists ran and all 1,353 ordered results matched, including repeats. At 10,000 notes, RoteFabrik used 45.1% less peak memory on the first run and 7.6% more database space.

[All phases, CPU, memory and disk](benchmarks/qualification/matrix-7e416fe/metrics.md) · [Method and raw data](benchmarks/qualification/matrix-7e416fe/README.md)

We compared GF `5466be6` and RF `7e416fe` on the same four Linux CPUs using RF’s [optional AVX-512 build](docs/encoder.md#optional-avx-512-projections).

[User guide](docs/README.md) · [Report a bug](https://github.com/adewale/RoteFabrik/issues/new/choose) · [Contribute](.github/CONTRIBUTING.md) · [Porting lessons](Porting_lessons.md) · [Release checklist](docs/release-0.0.1.md) · [MIT license](LICENSE) · [Notices](docs/README.md#attribution)
