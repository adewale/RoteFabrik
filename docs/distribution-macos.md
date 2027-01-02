# RoteFabrik for macOS

RoteFabrik 0.0.2 targets a Mac with Apple silicon and macOS 15 or newer. The [release record](https://github.com/adewale/RoteFabrik/blob/main/docs/release-0.0.2.md) identifies the archive and its qualification evidence. Keep the four executables and `grammars/` together. Check the archive checksum before extracting. Run `shasum -a 256 -c SHA256SUMS` from the extracted directory.

The programs have ad hoc signatures, not an Apple Developer ID signature, and are not notarized by Apple. If you download the archive with a browser, macOS stops them from running and may report only `Killed: 9`. After checking the checksum, clear the download flag from the extracted directory.

```sh
xattr -dr com.apple.quarantine .
```

Start with a copy of your Markdown vault. No model is required to try one text generator.

```sh
./rf --version
vault="$HOME/Notes copy"
./rf init "$vault"
./rf invoke "$vault" --geist claim_harvester --no-filter
```

An empty result means no qualifying passage was found. RoteFabrik refuses a vault reached through a symlink and prints the real path to use. For a full preview, [install the MiniLM model separately](https://github.com/adewale/RoteFabrik/blob/main/docs/weights.md), set `RF_MODEL` and run `./rf invoke "$vault"`.

CPU inference is the default. Experimental Apple GPU projections require explicit `RF_METAL=1`. The tested pre-version-bump candidate was slower with Metal on larger Mac workloads; selecting the GPU is not a promise of lower latency. An unavailable Metal request fails rather than silently falling back to CPU. Unset `RF_METAL` (or set it to `0`) to return to CPU inference. Switching backends requires the model files to refresh the note embeddings; warm cache hits do not test GPU execution. See the [encoder guide](https://github.com/adewale/RoteFabrik/blob/main/docs/encoder.md#experimental-apple-gpu-projections) before opting in.

Previews update private state in `_rotefabrik/`. Add `--write` to save the session to `geist journal/YYYY-MM-DD.md`. This path is shared with GeistFabrik. Version 0.0.2 fixes journal and template exclusions when folder capitals differ on case-insensitive filesystems; distinct folders stay distinct on case-sensitive filesystems. The old 0.0.1 archive required renaming a differently capitalized journal folder to `geist journal` to avoid reading saved sessions back as notes. That workaround is not required by 0.0.2. This fix does not establish support for managed-state aliases or wildcard characters in literal directory names. Using `--force` can replace a hand-edited journal. Run only trusted plugins.

RoteFabrik’s original work is available under the MIT License in `LICENSE`. See `BUILD.txt` for the source version and `notices/` and `grammars/LICENSE` for third-party terms. Blood includes the runtime, YAML and SQLite packages. GeistFabrik supplied grammars and generator text. Numerical routines include a Blood adaptation of Intel oneDNN 3.14.1 GELU, PyTorch numerical methods, Intel’s sorting algorithm, scikit-learn clustering methods and MT19937 sampling. Model weights are separate.
