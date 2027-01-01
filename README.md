# RoteFabrik

**Rediscover ideas in your Obsidian vault.** RoteFabrik reads your Markdown notes, looks for ideas worth revisiting and prints suggestions with links back to the originals. A default preview shows up to five suggestions. You can save the session in a dated Markdown journal.

In the [sample notebook](tests/fixtures/mara-01/input/Personal/The%20first%20bowl%20cracks%20at%20the%20foot.md), Mara describes a bowl that cracked while cooling. Four days later, RoteFabrik asks her this question.

> In [[The first bowl cracks at the foot]] you claimed: "Took a photograph of the broken edge, which shows more of the process than the finished bowl would have." Is that still true - and what would change your mind?

RoteFabrik is a [Blood](https://blood-lang.org/) port of [GeistFabrik](https://github.com/adewale/geist_fabrik). The CLI, its 45 suggestion generators (*geists*) and compiled plugins run locally without Python. The current preview targets Linux x86-64.

## Build

Install [Blood 0.0.29](https://github.com/anomalyco/blood/releases/tag/v0.0.29) and Clang 16 or newer. We tested with Clang 19.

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

Median elapsed time across three pairs on 10,000 generated notes, with all 45 geists enabled.

| Operation | GeistFabrik | RoteFabrik | Speedup |
| --- | ---: | ---: | ---: |
| First preview after indexing | 182.03 s | 116.89 s | 1.56× |
| Repeat preview | 68.27 s | 5.61 s | 12.16× |

RoteFabrik used 45% less peak memory on the first preview and 7.6% more disk space for the database. The [five-size study](benchmarks/qualification/matrix/README.md) compared `76edd58` with GeistFabrik `5466be6` on four Linux CPUs with the [optional AVX-512 build](docs/encoder.md#optional-avx-512-projections). All 1,353 ordered results matched. See the [current build’s 128-note results](benchmarks/qualification/features/README.md#fresh-timing-on-128-notes) for a fresh comparison.

[User guide](docs/README.md) · [Report a bug](https://github.com/adewale/RoteFabrik/issues/new/choose) · [Contribute](.github/CONTRIBUTING.md) · [Porting lessons](Porting_lessons.md) · [Release checklist](docs/release-0.0.1.md) · [Licensing](docs/README.md#attribution)
