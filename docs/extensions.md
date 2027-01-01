# Grammar and extension contracts

`rotefabrik.extensions.dispatch` takes a managed state directory, grammar
directory, metadata and vault executable paths, attempt ID, selected grammar
IDs, notes, graph, seed and mutable session RNG. Invoke it after computing
modification times and applying exclusions. It executes grammars in the requested
order and emits the last selection of each ID in registry order. It rejects
unknown IDs. Passing a
plugin path without selecting `hub_explorer` is an error.

| ID | Maximum suggestions | Vault functions |
| --- | ---: | --- |
| `contradictor` | 1 | `random_note_title()` |
| `hub_explorer` | 2 | `hubs(5, 3, 100)` |
| `what_if` | 3 | `sample_notes(9)`, `recent_notes(5)`, `old_notes(5)` |

Each bundled YAML file is copied from GeistFabrik commit
`ca5ffd26b09b4ad006852ac87ab82192a3d041ae` under [its MIT license](../grammars/LICENSE).
The host reads the exact name under the supplied directory. Place that directory
under the application's control. File size is limited to 1 MiB and the final
path component must be a regular file. There is no dynamic import or code
evaluation in a grammar.

## Compiled providers

Build two standalone Blood executables from the repository root.

```sh
mkdir -p build
blood build --dev --frozen rotefabrik.words_peer.main -o build/words_1
blood build --dev --frozen rotefabrik.hubs_peer.main -o build/hubs_1
```

Supply either or both absolute executable paths to `dispatch`. An empty path
uses the corresponding in-process implementation. Only use trusted executable
files. A peer can access operating system resources with the caller's
permissions. In particular, opting into the metadata provider sends it all
eligible note bodies.

Both contracts use [RF/1](plugins.md), one JSON request and reply per
process, with a 4 MiB payload cap in each direction. The lower-level helper defaults
to five seconds. The CLI uses `geist_execution.timeout` (30 seconds by
default) and `max_failures` (three consecutive failures by default). The
[external peer test](../benchmarks/portability/README.md) exercises the
metadata frame limit, including a one-byte overflow.
Each peer has a separate status and receipt key, so they can share an attempt
ID. Run with a fresh nonzero ID for each new invocation. A successful first
peer still has a receipt if the second fails. A rejected peer result stops
the dispatch. No partial suggestions are emitted.

| Peer | Request | Successful reply |
| --- | --- | --- |
| `words_1` | Array of body strings in eligible path order | Same length array of unsigned counts up to 16,777,216 each |
| `hubs_1` | Array of objects with unsigned `words` and `backlinks`, same order | At most five unique zero-based positions in range, highest priority first |

The reference implementations count runs of non-whitespace Unicode characters,
then select notes of at least 100 words with at least three backlinks. They
rank descending by backlink count, breaking ties by path. A replacement provider
may choose different counts or rankings within the validated contract. The
host maps positions back to eligible wikilinks. A vault-function peer receives
only counts. The returned pool applies to the hub grammar for that invocation.

## Tracery subset and bounds

Grammar symbols support `#name#` and one of `.s`, `.a`, `.capitalize` for
the English forms in these three files. Vault calls occupy a whole rule and
become literal values. A heading anchor in a returned wikilink never invokes
another symbol. The session RNG samples the vault. Each grammar draws choices
from its own stream seeded with the big-endian first eight bytes of SHA-256
of the decimal session seed, a colon and the grammar ID. Repeated note sets
are skipped. An empty required pool yields no suggestions.

Bounds include 100 requested suggestions, 256 symbols, 256 rules per symbol,
1,024 rules overall, 64 KiB per rule or output, 4 MiB preprocessed, depth 50,
10,000 expansions, 256 vault calls and 10,000 returned vault items. The engine
tries up to 25 draws per requested suggestion within its remaining expansion
budget. The in-process grammar engine has no wall-clock timeout. Arbitrary
Tracery actions, saved symbols, other modifiers and other vault calls are
outside this subset.

## Reproducing the comparison

`tools/check-extensions` runs the Blood driver on a fixed snapshot of the Mara
fixture. It checks the six ordered IDs, questions and wikilinks against
[the captured session](../tests/fixtures/tracery/session.txt). Then it compares
the complete JSON results using the compiled peers together and separately
with the in-process results. This check requires Blood, jq and a POSIX shell.

The independent reference was collected from the pinned GeistFabrik CLI in
offline mode. The following commands describe the original capture. Running
the Blood checks does not require that CLI.

```sh
export TZ=UTC
d=$(mktemp -d)
cp -R tests/fixtures/mara-01/input "$d/vault"
find "$d/vault" -type f -exec touch -d '2024-01-31 12:00:00 UTC' {} +
gf init "$d/vault"
gf invoke "$d/vault" --geists contradictor,hub_explorer,what_if \
  --date 2024-01-31 --no-filter --quiet >"$d/session.txt"
```

The captured stdout SHA-256 was
`b54814fa12a87ed09f0e391872160ce01d219e29e36c93b3475415bc2a60692b`.
The committed receipt omits the final blank line. The test driver supplies
that fixed modification time when a note has no explicit timestamp, so
checkout times cannot affect the ordering.

The second [reference](../tests/fixtures/tracery/reverse.txt) repeats this on a
fresh copy with `--geists what_if,hub_explorer,contradictor`. Its original
stdout SHA-256 was
`d7e5272051d751c371ed54b50d134e643ec4e6f37f837bbfafc5e1c1c062c7c7`.
The vault RNG now draws for `what_if` first. The output still places
`contradictor` first, according to GeistFabrik's default configuration.
