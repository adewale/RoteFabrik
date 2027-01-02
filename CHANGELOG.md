# Changelog

Each release lists what changed for people who use RoteFabrik. The [project log](docs/project/LOG.md) has the development history.

## 0.0.2 (2 January 2027)

An Apple silicon/macOS release with the folder-casing fix and an explicitly selected experimental GPU path. The [release record](docs/release-0.0.2.md) identifies the archive and its qualification evidence.

- Fix journal and template folder exclusions when the stored capitals differ from the configured path on case-insensitive filesystems. Native APFS tests cover both insensitive and sensitive volumes, including distinct case-sensitive siblings. These checks do not cover managed-state directory aliases or wildcard characters in literal directory names.
- Add [experimental Apple GPU projections](docs/encoder.md#experimental-apple-gpu-projections) for MiniLM on Apple silicon with macOS 15 or newer. CPU inference remains the default. Metal requires explicit `RF_METAL=1`; an unavailable request fails, with no silent GPU-to-CPU fallback. Switching backends requires the model to refresh cached embeddings. The larger candidate study retained exact CPU/Metal outputs and stored vectors, but Metal was slower in elapsed time on the tested M2 Ultra.
- Target macOS 15+ on Apple silicon, using ad hoc signatures without an Apple Developer ID signature or notarization. Source builds remain portable. Linux users can retain the separately qualified [0.0.1 download](https://github.com/adewale/RoteFabrik/releases/tag/v0.0.1); no Linux 0.0.2 archive or qualification is claimed.

The [Mac performance report](benchmarks/qualification/macos-arm64/README.md) distinguishes the old archive and version-0.0.1 timing candidate. The new version output changes the executable bytes; candidate timings do not measure the 0.0.2 archive.

## 0.0.1 (2 January 2027)

The first release. RoteFabrik reads a folder of Markdown notes and suggests passages to revisit, questions to ask and links to explore. It is a [Blood](https://blood-lang.org/) port of [GeistFabrik 5466be6](https://github.com/adewale/geist_fabrik/tree/5466be6e710a17036e8c592317b383c2b4fb9643) and runs on your computer without Python or a network connection.

### What you can do

- Preview up to five suggestions from [45 geists](docs/features.md), or run a single geist. The same notes, settings, history and date give the same suggestions.
- Save a session as a dated Markdown journal, and compare it with earlier ones.
- Choose which geists run, how suggestions are filtered and which folders are left out, using [settings](docs/config.md) that GeistFabrik also reads.
- Find notes similar in meaning to one you pick, and see statistics about your vault.
- [Import saved sessions](docs/import.md) from a closed copy of a GeistFabrik v15 database.
- Replace the link density geist, or the word-count and hub data, with [your own Blood program](docs/plugins.md). You cannot add new geists yet, and GeistFabrik's Python geists do not run.

### Platforms

- **macOS 15 or newer on Apple silicon.** Download the archive.
- **Linux on x86-64-v3 processors with glibc 2.38 or later.** The [Linux build](benchmarks/qualification/linux-x86_64-v3/README.md) passed qualification after the Mac release, from the same tag. See the [Linux guide](docs/distribution.md).

A full preview needs the [MiniLM model files](docs/weights.md), a separate download. Without them, 24 of the 45 geists still run one at a time with `--no-filter`.

### Speed

Once a vault is indexed, a repeat preview takes a fraction of GeistFabrik's time. The first full preview has to process every note. An earlier candidate was faster than GeistFabrik on the [Linux test machine](benchmarks/qualification/matrix-0bc1fe3/README.md). On a [Mac](benchmarks/qualification/macos-arm64/README.md) with 5,001 notes it took about the same time, because GeistFabrik uses the GPU there and RoteFabrik uses only the CPU.

### Know before you start

- Work on a copy of your vault first. RoteFabrik does not edit your notes, but it keeps private state in `_rotefabrik/`, which can contain note text.
- `--write --force` replaces that day's journal, including anything you added to it.
- Vaults reached through a symlink are refused. The message gives the real path to use.
- On a Mac, a journal folder spelled with different capitals, such as `Geist Journal`, makes saved sessions come back as notes. Name it `geist journal`. The [folder fix](https://github.com/adewale/geist_fabrik/issues/102) came after 0.0.1.
- The macOS programs are not notarized by Apple. The [guide in the archive](docs/distribution-macos.md) explains how to run them after a browser download.
- Plugins run with your permissions. Install only ones you trust.
