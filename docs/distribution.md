# RoteFabrik for Linux

This candidate requires Linux x86-64-v3 with glibc 2.38 or newer. Keep the four executables and `grammars/` together. Check the archive checksum before extracting. Run `sha256sum --check SHA256SUMS` from the extracted directory.

Start with a copy of your Markdown vault. No model is required to try one text generator.

```sh
./rf --version
vault="$HOME/Notes copy"
./rf init "$vault"
./rf invoke "$vault" --geist claim_harvester --no-filter
```

An empty result means no qualifying passage was found. For a full preview, [install the MiniLM model separately](https://github.com/adewale/RoteFabrik/blob/main/docs/weights.md), set `RF_MODEL` and run `./rf invoke "$vault"`. Setting `RF_AVX512=1` requests acceleration on supported processors.

Previews update private state in `_rotefabrik/`. Add `--write` to save the session to `geist journal/YYYY-MM-DD.md`. This path is shared with GeistFabrik. Using `--force` can replace a hand-edited journal. Run only trusted plugins.

RoteFabrik’s original work is available under the MIT License in `LICENSE`. See `BUILD.txt` for the source version and `notices/` and `grammars/LICENSE` for third-party terms. Blood includes the runtime, YAML and SQLite packages. GeistFabrik supplied grammars and generator text. Numerical routines include a Blood adaptation of Intel oneDNN 3.14.1 GELU, PyTorch numerical methods, Intel’s sorting algorithm, scikit-learn clustering methods and MT19937 sampling. Model weights are separate.
