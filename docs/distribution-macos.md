# RoteFabrik for macOS

This candidate requires a Mac with Apple silicon and macOS 15 or newer. It was tested on 15.0, 15.6.1 and 27.0.1. Keep the four executables and `grammars/` together. Check the archive checksum before extracting. Run `shasum -a 256 -c SHA256SUMS` from the extracted directory.

The programs are not notarized by Apple. If you download the archive with a browser, macOS stops them from running and may report only `Killed: 9`. After checking the checksum, clear the download flag from the extracted directory.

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

Previews update private state in `_rotefabrik/`. Add `--write` to save the session to `geist journal/YYYY-MM-DD.md`. This path is shared with GeistFabrik. If your vault already has that folder with different capitals, rename it to `geist journal` first. Otherwise saved sessions are read back as notes. Using `--force` can replace a hand-edited journal. Run only trusted plugins.

RoteFabrik’s original work is available under the MIT License in `LICENSE`. See `BUILD.txt` for the source version and `notices/` and `grammars/LICENSE` for third-party terms. Blood includes the runtime, YAML and SQLite packages. GeistFabrik supplied grammars and generator text. Numerical routines include a Blood adaptation of Intel oneDNN 3.14.1 GELU, PyTorch numerical methods, Intel’s sorting algorithm, scikit-learn clustering methods and MT19937 sampling. Model weights are separate.
