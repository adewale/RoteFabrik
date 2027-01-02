# RoteFabrik product specification

RoteFabrik helps an Obsidian user discover connections across their own Markdown notes. It reads a vault locally and offers questions or observations with ordered references back to the notes. A *geist* is a suggestion generator. A geist may abstain when it lacks evidence.

The current compatibility target is [GeistFabrik 5466be6e](https://github.com/adewale/geist_fabrik/tree/5466be6e710a17036e8c592317b383c2b4fb9643). Earlier fixtures retain their own source pins. For a creation burst, order notes by full relative path, preserve the true count and cite at most 100 notes. A forced journal rewrite must distinguish a committed replacement from a rollback even when the suggestions are unchanged. Each plugin attempt has exactly one terminal outcome. The [implementation plan](PLAN.md) describes how to build and verify the port. The [original comparison](../comparison.md) and [current qualification](../../benchmarks/qualification/README.md) record separate revisions and workloads. Start with the [CLI examples](../../README.md) to try it.

See [the command comparison](../compatibility.md) for the supported options and migration differences.

## Operating constraints

- Implement the engine, storage, tokenizer, inference, geists, plugin executables and behavioural tests in [Blood](https://github.com/anomalyco/blood/releases/tag/v0.0.30). Keep Python out of RoteFabrik’s build, runtime, tests and fixture generation. Capture reference outputs and measure the original CLI in a separate GeistFabrik environment. Import those outputs as fixed data.
- Work offline after fetching locked packages and providing any necessary model files. Treat grammars and model weights as data. Do not require a model service or a network request during a session.
- Run verification locally. Shell scripts orchestrate checks and EveryState checks the models. Do not use GitHub Actions.
- The verified environments are Linux x86-64 with Clang 19 and macOS on Apple silicon with Apple Clang 21, both with Blood 0.0.30. See [what runs elsewhere](../portability.md). Use a trusted local vault and trusted plugin executables. Keep managed state private.

## User-visible behaviour

| User goal | Required behaviour |
| --- | --- |
| Inspect a vault | `rf init` and `rf stats` refresh the managed index. `stats --history N` reports recent activity. Keep the all-note graph report separate from the eligible graph used by geists. |
| Check the installation | `rf validate` checks bundled generators and compares the index with a fresh parse. `--format json` selects the generator report and `--json` selects the index. `--strict` promotes warnings to failures. |
| Diagnose a failure | `rf test ID VAULT` tests a single generator. `rf test-all VAULT` checks every bundled ID, including disabled ones. Only a newly validated successful probe restores a disabled peer. |
| Discover suggestions | `rf list` reports the [45 bundled IDs](../../tests/fixtures/invocations/ids) in registry order. `rf invoke` previews up to five suggestions by default. `--geist` or `--geists` limits which generators run. |
| Inspect a decision | `--json` preserves suggestion order, geist ID, exact text and ordered note references. `--explain` reports counts without note text. |
| Control selection | `--count` changes the final sample size. `--full` returns all filtered suggestions. `--no-filter` bypasses final filtering and sampling. A geist can still sample internally. |
| Explore related notes | `rf nearest` ranks eligible neighbours by cosine similarity, excluding the query. Preserve input order on equal scores. |
| Save and revisit | `--write` publishes `geist journal/YYYY-MM-DD.md`. Require `--force` to replace an existing entry. `rf session` and `rf diff` inspect native saved history. |
| Compare recent suggestions | `rf invoke --diff` labels matches against saved suggestions in the previous 60 days. Exclude the requested date itself and include the oldest boundary. |
| Bring prior sessions across | `rf import-history VAULT --source COPIED_DB` imports validated suggestions and available evidence from a closed, standalone GeistFabrik v15 copy. Repeating an identical import adds no sessions. |

### Inputs and reproducibility

1. Use the first existing [settings](../config.md) file from `_rotefabrik/config.yaml` or `_geistfabrik/config.yaml`, in that order. An empty file selects defaults. Files are never merged. Reject invalid settings before synchronizing the vault.
2. [Synchronize](../sync.md) physical Markdown files and virtual dated entries. Fingerprints account for source and parser settings. Preserve ordered wikilinks, backlinks and tags. Exclude templates, journal entries, configured prefixes and backing sources of virtual entries from eligible candidates. Exclusions do not remove sensitive text from managed storage.
3. Pin the date with `--date YYYY-MM-DD` for replay. Match note bytes, paths, file times, clock inputs, settings, model and prior history. Results do not depend on the order in which a filesystem lists the notes. The same seed alone cannot reproduce a session if those inputs differ.
4. Run the selected geists in request order against a shared random stream seeded from the date as `YYYYMMDD`. Group output in configured or registry order, retaining the last group for a repeated ID. Use a separately date-seeded stream for final sampling.

### Default filters

Apply these checks before the final sample.

1. **Boundary.** Reject a suggestion if a cited label matches no known note or any excluded note. Multiple matches are allowed when all are visible.
2. **Quality.** Check IDs, evidence, trimmed length (10–2,000 characters) and exact duplicates.
3. **Novelty.** Compare against saved texts from the preceding 60 days, excluding the session day. Suppress exact repeats and cosine matches at or above 0.85. [Burst evidence](../burst.md) has a separate durable identity check.
4. **Diversity.** Apply the 0.85 similarity threshold greedily against suggestions already retained for this session.

The CLI requires `--model DIR` or `RF_MODEL` for nearest-neighbour search, filtered sessions and semantic geists even in raw mode. A raw graph-only density preview can run without a model. Supplying one also publishes session vectors for temporal history. Verify the local [MiniLM files](../weights.md) when loading them. Cache semantic components by content and encoder identity. Refresh the three calendar components for each day. [Search](../search.md) scores the 384 semantic components in memory.

## Persistence and recovery

- Own `_rotefabrik/rote.db` using [bsqlite](../storage.md). Rebuild the index from notes. Never upgrade or write the reference database. Preview may update the index, embeddings, lexical observations and plugin status. It must leave source Markdown and journal entries unchanged.
- [Journal publication](../journal.md) holds a cooperative lease from recovery through cleanup. Check generations before changing durable state. After interruption, reconcile the file and database without overwriting subsequent user edits. Refuse ambiguous recovery.
- [History import](../import.md) validates the entire input before publishing any dates. Reject conflicts atomically and preserve source bytes. A later native entry takes precedence over an imported day. Read the two sources in a single snapshot for each history query so a concurrent save cannot hide both versions.
- Vector retention keeps the selected day and, by default, the newest 730 other dates. Zero means unlimited. Pruning vectors must preserve saved suggestions.

## Compiled extensions

The bundle contains 42 geists linked into the CLI and three Tracery grammars. Density runs as a standalone compiled Blood plugin when selected alone. Mixed sessions use its linked implementation to preserve the shared random stream. The other two compiled examples provide word counts and hub IDs. Select trusted replacements explicitly by absolute path through `--plugin`, `--metadata-plugin` or `--vault-plugin`. See the [SDK](../sdk.md) and [extension guide](../extensions.md).

[RF/1](../plugins.md) verifies the protocol and plugin identity before sending application data. Bound UTF-8 frames to 4 MiB and correlate replies with a nonzero attempt ID. Require one valid reply, clean EOF and a successful process exit. Enforce a process deadline. The [host](../host.md) records at most one durable status effect per plugin and attempt, including late or duplicated replies. A crash before commit can cause another execution. Process isolation provides no sandbox.

## Acceptance and limits

Release requires **100% of the pinned compatibility checks to pass** and **better measured performance than GeistFabrik** on equivalent workloads. Compare exact ordered outputs before interpreting timings. Keep numerical tolerances explicit and require matching discrete decisions. Publish elapsed time, peak memory, database size and the conditions for interpreting each delta. The [release checks](PLAN.md#release-checks) define the evidence.

The target covers the recorded behavioural contracts. It excludes identical CLI presentation, the full upstream test suite, shared database writes, migration of old embeddings or status and lexical tables, and automatic execution of upstream extensions. Port custom extensions to Blood. The [comparison limits](../comparison.md#behaviour-outside-the-comparison) cover Markdown, Unicode, timestamps, numerical ties and workload size.
