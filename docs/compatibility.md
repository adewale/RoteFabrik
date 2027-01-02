# Moving from GeistFabrik

RoteFabrik implements the six public commands in [GeistFabrik 5466be6](https://github.com/adewale/geist_fabrik/tree/5466be6e710a17036e8c592317b383c2b4fb9643) and the [45 bundled geists](../tests/fixtures/invocations/ids). It runs on Linux x86-64 and on Macs with Apple silicon. The two CLIs have different storage, extension and output formats. Keep separate vault copies for comparisons.

## Command guide

Replace `gf` with `rf`. You can omit the vault for `invoke`, `stats` and `validate` when inside an Obsidian vault. RoteFabrik walks up to the nearest directory containing `.obsidian/`.

| Goal | Example | What to check |
| --- | --- | --- |
| Index a vault | `rf init VAULT` | Safe to repeat. `--force` reparses sources and keeps existing settings. GeistFabrik can replace settings. |
| Preview suggestions | `rf invoke VAULT --date 2024-01-31 --count 2` | Supply [local model files](weights.md). Use `--full` for all filtered results or `--no-filter` for raw results. Semantic geists still need the model. |
| Try one geist | `rf test link_density_analyser VAULT` | Run raw even if disabled in settings. A successful, validated diagnostic can [restore an external peer](host.md). It leaves the configuration unchanged. |
| Test the installation | `rf test-all VAULT --json` | Run the entire bundled registry in ID order with a model. Inspect each ID, success flag and count. A valid empty result is a success. |
| Inspect history | `rf stats VAULT --history 30 --json` | [Statistics](stats.md) include sessions, saved suggestions, geists, retained vectors and a graph across all indexed notes. |
| Check generators | `rf validate VAULT --strict --format json` | Use `--geist ID` for one entry. Strict mode treats warnings as failures. The original RoteFabrik `validate VAULT --json` checks the index instead. Plain `validate` checks both. |

### Execution and output

- `--geist ID` and `--geists ID,ID` set execution order. The configuration controls display order. A repeated ID takes more draws and replaces its previous group. Each grammar reuses the notes sampled the first time it ran.
- `invoke --explain` shows stage counts. `--quiet` suppresses status messages. `--verbose` and `--debug` log per-geist results to standard error. Exact diagnostics and display headings differ. The parser rejects conflicting modes such as `--count` with `--full`.
- `--timeout SECONDS` accepts 1 through 3,600. External processes have a deadline. Linked generators run in the CLI process. An explicit budget can reject a late result after it returns. It cannot interrupt that computation. Vault synchronization, model loading and filtering have separate costs.
- `invoke --diff` compares the preview with saved text from the preceding 60 days, excluding the requested date. `rf diff VAULT --from DATE --date DATE` instead compares two saved RoteFabrik sessions. [Journal replay and writes](preview.md) use native history.
- Both programs use the same journal filenames. The saved heading and footer identify the writer. For an unfiltered write GeistFabrik labels the mode `full` and RoteFabrik labels it `raw`. With all geists disabled RoteFabrik still synchronizes notes and supplied vectors and preserves the journal.

## Boundaries

[Configuration](config.md) reads `_rotefabrik/config.yaml` first, then `_geistfabrik/config.yaml`. RoteFabrik keeps its own database and never appends newly discovered IDs to the input YAML. [History import](import.md) accepts a closed copy of a v15 database. It cannot reconstruct missing references or import old vectors. A preview with neither a model nor a journal leaves no session record. A model-backed preview can leave a vector-only session.

The statistics schemas differ. Compare the nested `graph` for all notes. The legacy flat `edges`, `orphans` and `hubs` describe the eligible graph used for suggestion generation. The flat `links` total includes all indexed notes. GeistFabrik also reports model quality, ranked changes and recommendations. RoteFabrik reports vector coverage and an aggregate drift comparison. Search uses the [in-memory backend](search.md).

Code geists are linked Blood functions. The three Tracery files use a [bounded dialect](extensions.md). Validation checks registered IDs, the presence of a nonempty standalone density peer and all grammar branches. It does not execute plugins. Use `test` for that. Existing Python modules need a port to a [compiled interface](sdk.md). Only run trusted peers. The [platform tests](portability.md) describe which targets have run.

## Verify the comparison

[The Blood 0.0.30 results](../benchmarks/qualification/matrix-0bc1fe3/README.md) cover 29 live command pairs and 1,353 ordered positions in 15 new full-registry comparisons. The [earlier replay](../benchmarks/qualification/features/README.md) checked 451 positions against archived output. The [live feature test](../tools/check-feature-pair) uses separate copies of the nine-note density vault. It checks statuses, ordered prompts and references, filter counts before and after writing, journal blocks, diff classifications, validation and shared statistics. The verifier deliberately swaps two zero-output generators and must reject that result. See [the rerun instructions](testing.md#live-command-comparison).

The [recorded sessions](../tests/fixtures/invocations/README.md), [upstream histories](../benchmarks/qualification/matrix-0bc1fe3/README.md#six-corpus-profiles) and [five-size study](../benchmarks/qualification/matrix-0bc1fe3/README.md) answer different questions. Each report gives its own inputs and revisions. Matching a session on one fixture cannot establish arbitrary plugin support, numerical identity on other hardware or identical terminal output.
