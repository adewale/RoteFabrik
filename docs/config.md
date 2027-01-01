# Vault configuration

`rotefabrik.config.load(root)` reads the first existing file in this order.

1. `_rotefabrik/config.yaml` in the vault
2. `_geistfabrik/config.yaml` in the vault

A local file replaces the upstream configuration in full. A missing, empty or
null document returns defaults. A present invalid document fails without
reading the second file. Loading settings creates no files and never executes
code. The CLI loads settings before refreshing an index.
Directory components are checked with `lstat`. The final file must be a regular
file and the read refuses symlinks. These checks assume a stable directory tree
as described in [sync](sync.md).

An example for a small selection of overrides is available as
[custom.yaml](../tests/fixtures/config/custom.yaml). The [default template](../tests/fixtures/config/default.yaml)
is the byte-for-byte output of `gf init` at GeistFabrik
`ca5ffd26b09b4ad006852ac87ab82192a3d041ae` under the [upstream license](../tests/fixtures/GEISTFABRIK-LICENSE).
Its SHA-256 is `8b2cb3adae3ff851dcf66560e401e20fda9a38fca964de75adab2c03eb45b6b7`.

## Selection

`default_geists` maps ID strings to booleans. Setting one to false disables
the bundled geist. `select(cfg, registry)` returns the enabled, available IDs
in configuration order followed by unlisted members in registry order.
The CLI lists the code geists alphabetically, then the Tracery grammars
alphabetically. This also applies when the mapping is empty. RoteFabrik leaves
the YAML file unchanged. Settings for unavailable IDs stay
in the configuration and do not cause executable discovery. Leaving a geist
out of the mapping keeps it enabled. The upstream default template lists 42
code geists and three grammars.

## Validated settings

These are the parser's accepted fields and defaults. Runtime consumers choose
which values they can apply. The presence of a valid backend name or module
entry does not install software, load extensions or connect to any service.

| Section | Defaults and constraints |
| --- | --- |
| `session` | `default_suggestions` is 5, from 1 through 1,000. |
| `geist_execution` | `timeout` is 30 seconds, from 1 through 3,600. `max_failures` is 3, from 1 through 100. |
| `filtering.boundary` | `enabled` is true. `exclude_paths` is an empty string list. |
| `filtering.quality` | `min_length` and `max_length` are 10 and 2,000. Minimum may be zero. Maximum must be positive and at least the minimum. Both are capped at 1,000,000. |
| `filtering.novelty` | `window_days` is 60, from 0 through 100,000. `threshold` is 0.85, from 0 through 1. |
| `filtering.diversity` | `threshold` is 0.85, from 0 through 1. |
| `date_collection` | `enabled` is true. `min_sections` defaults to 2, `date_threshold` to 0.5 and `exclude_files` to an empty list. |
| `session_embedding_retention` | Top-level integer from 0 through 100,000, default 730. Zero requests unbounded retention. |
| `vector_search` | Default `backend` is `in-memory`. `sqlite-vec` is also a recognized name. Legacy `backends` settings are validated but discarded. |
| `clustering` | `labeling_method` is `keybert` or `tfidf`. `min_cluster_size` defaults to 5 and `n_label_terms` to 4. |
| `enabled_modules` | Top-level string list, empty by default. Executables require explicit trusted paths. |
| `lexical_analysis` | Enabled by default. `ngram_max` is 2, `include_quotes` is false, `capture_observed` is true and `exclude_paths` contains `Templates/`. |
| `word_burst` | Defaults to `dated_cohorts` over 104 weeks. See the template for support, exposure and state limits. Directions must be a nonempty subset of rising and declining, with no duplicates. |

## Parsing boundaries

The Blood YAML parser accepts a single UTF-8 document up to 1 MiB with at
most 20,000 nodes and depth 100. It rejects unknown keys, duplicate keys,
aliases and explicit tags. The reference loader also bounds resource use
and rejects aliases. It can accept some tags and duplicate keys. Prefer
plain decimal numbers, `true` and `false` for booleans, and quoted paths
that resemble dates, numbers or booleans. Scalar resolution uses Blood's
YAML 1.2 numeric rules, plus common YAML 1.1 boolean spellings. Ambiguous
octal spellings, numeric underscores, timestamps and unusual YAML tags can
differ from the upstream loader.

Run `blood test --engine native src/config/config_tests.blood` to exercise both
templates and negative controls. The seeded count and timeout property also
runs with `blood test --engine vm --seeds 0:1000 src/config/config_tests.blood`.

## CLI application

Setting `default_geists.word_burst` or `lexical_analysis.enabled` to `false`
pauses lexical indexing on every refresh. Existing observations for live notes
survive. The first refresh after re-enabling both settings establishes a baseline
without recording edits made during the pause. Selecting another geist with
`--geist` for one run keeps indexing active. To keep counts up to date while
pausing only edit capture, set `lexical_analysis.capture_observed` to `false`.
The parsed `Config.lexical_enabled` reports the effective index setting.

The CLI applies the selected order, disabled IDs, default count, date collection,
exclusion prefixes, quality limits, novelty and diversity thresholds, lexical and
burst settings, clustering choices and session embedding retention. Host limits
apply to the compiled external programs. The linked geists share the CLI process.
The search engine uses the in-memory backend. Backend names and module names in
a migrated settings file never trigger foreign code execution. Lexical
exclusions support wildcards but reject bracket expressions. Date collection
exclusions also accept bracket expressions.
