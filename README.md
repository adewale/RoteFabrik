# RoteFabrik

RoteFabrik finds connections in your Obsidian vault and asks questions about your notes. It’s a local [GeistFabrik](https://github.com/adewale/geist_fabrik) port written in [Blood](https://blood-lang.org/). All 45 bundled suggestion generators, called *geists*, run offline without Python.

> What do these have in common?
> - [[Alder]] (202 words)
> - [[Dogwood]] (202 words)
> - [[Birch]] (202 words)
>
> Each is over 200 words and links to or from at most one other note in your vault. What pattern does this reveal?

## Build

Use [Blood 0.0.29](https://github.com/anomalyco/blood/releases/tag/v0.0.29) and Clang 16 or later. We tested on Linux x86-64 with Clang 19. From the repository root, run

```sh
blood pkg fetch --frozen
export BLOOD_OFFLINE=1
tools/build
```

## Try it

Reproduce the question above on nine sample notes. This example needs no model.

```sh
vault=$(mktemp -d)
cp -R tests/fixtures/density/input/. "$vault/"
build/rf init "$vault"
build/rf invoke "$vault" --date 2024-01-31 --geist link_density_analyser --no-filter
```

For a full session, set `RF_MODEL` to the directory containing the [pinned MiniLM files](docs/weights.md). The default preview shows up to five suggestions.

```sh
build/rf invoke "$vault" --date 2024-01-31
build/rf stats "$vault"
```

Start with a copy of your own vault. Previews update the index and history in `_rotefabrik/`. Add `--write` to save a session. Both programs use `geist journal/YYYY-MM-DD.md`, so `--force` can replace an entry you want to keep.

## Benchmarks against GeistFabrik

Median elapsed time across three pairs on 10,000 generated notes, with all 45 geists enabled.

| Operation | GeistFabrik | RoteFabrik | Speedup |
| --- | ---: | ---: | ---: |
| First preview after indexing | 182.03 s | 116.89 s | 1.56× |
| Repeat preview | 68.27 s | 5.61 s | 12.16× |

RoteFabrik used 45% less peak memory on the first preview and 7.6% more disk space for the database. The [five-size study](benchmarks/qualification/matrix/README.md) compared `76edd58` with GeistFabrik `5466be6` on four Linux CPUs with the [optional AVX-512 build](docs/encoder.md#optional-avx-512-projections). All 1,353 ordered results matched. See the [current build’s 128-note results](benchmarks/qualification/features/README.md#fresh-timing-on-128-notes) for a fresh comparison.

[Feature compatibility](docs/compatibility.md) · [User guide](docs/README.md) · [Porting lessons](Porting_lessons.md) · [Contributing](AGENTS.md) · [Report an issue](https://github.com/adewale/RoteFabrik/issues)
