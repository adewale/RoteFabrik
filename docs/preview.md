# Running a vault preview

Try the density analyzer on nine notes with [three expected suggestions](../tests/fixtures/density/expected.json). This example uses a different vault from [Mara’s notebook](../README.md#try-it), which has no qualifying density pattern. The only executables needed for a raw density preview are `rf` and `link_density_analyser`, built by `tools/build`. The plugin receives a JSON array of labels and counts inside a session request. The file contents stay in the parent process. A separately compiled compatible executable can be selected with `--plugin /absolute/path`. A plugin is trusted local code and inherits OS permissions. Choose it explicitly.

```sh
vault=$(realpath "$(mktemp -d)")/vault
tools/stage-sample density "$vault"
build/rf invoke "$vault" --date 2024-01-31 --geist link_density_analyser --no-filter --json
build/rf invoke "$vault" --date 2024-01-31 --geist link_density_analyser --no-filter --explain
```

The JSON output includes suggestion text and ordered references. Treat it as sensitive. Explain mode emits counts only. Raw mode bypasses the final filters and sampling, so plugin output may contain unexpected references. Each invocation updates the managed index and plugin status. A failed invocation may leave a durable failure receipt. After three consecutive failures the host refuses admission. Templates and previous journal entries stay outside the eligible graph. Repeat `--exclude Private/` for additional exclusions. [Directory exclusions](portability.md#what-differs-on-a-mac) follow the filesystem’s spelling rules. Literal filename prefixes keep their case. Exclusions affect candidate generation. The managed index can still contain the full source text. Keep it private.

`init`, `stats` and plain `validate` refresh the managed index. Validation compares the incremental result to a fresh parse and checks the installed generators. Use `validate --json` for just the index, or `validate --format json` for just the generators. It does not validate upstream Python modules. A symlinked root or managed directory is refused. See the [filesystem assumptions](sync.md) before using live files.

## Test and recover

```sh
build/rf validate "$vault" --geist what_if --strict --format json
build/rf test link_density_analyser "$vault" --date 2024-01-31
build/rf test-all "$vault" --date 2024-01-31 --json
```

The full diagnostic needs the pinned model. A diagnostic can test a repaired density peer or an explicitly selected metadata or vault peer even when its failure threshold has been reached. A valid response clears the peer's failure state. A failed attempt keeps it disabled. A configuration switch stays in effect for ordinary invocations. See [all six commands](compatibility.md) and [the statistics report](stats.md).

## Explicit journal writes

```sh
build/rf invoke "$vault" --date 2024-01-31 --geist link_density_analyser --no-filter --write
build/rf session "$vault" --date 2024-01-31 --json
build/rf diff "$vault" --from 2024-01-31 --date 2024-01-31
```

This writes `geist journal/2024-01-31.md` and saves the corresponding suggestion list. An existing file is protected unless you explicitly add `--force` to `--write`. That option can overwrite hand edits and upstream journals. Session reads first reconcile pending writes for the requested dates. Diff reads both saved payloads in a single SQL statement and compares suggestion identity, text and references, including multiplicity. An unresolved recovery conflict preserves the evidence for manual inspection. See [journal durability](journal.md).

## Repeat the comparison

`tools/check-preview` creates and tears down a fresh temporary vault. It checks a rejected date before side effects, cold and warm counts, raw ordered output, content-free diagnostics, source preservation, a write, overwrite refusal, replay and a self-diff. `tools/check-kepano` verifies a second sample against [the captured reference](../tests/fixtures/kepano/README.md). `tools/check-density` additionally runs the plugin on the empty January case.

## Dates, filters and migration

The default invocation runs enabled geists in configuration order with a
shared date-seeded random stream. A comma list changes execution order.
Output is regrouped in configuration order. Repeating an ID consumes its
draws again and keeps the last group, as in the reference command.

```sh
build/rf invoke "$vault" --date 2024-01-31 --count 3 --json
build/rf invoke "$vault" --date 2024-01-31 --geists bridge_hunter,method_scrambler --full
build/rf invoke "$vault" --date 2024-01-31 --geist hub_explorer --no-filter \
    --metadata-plugin "$PWD/build/words_1" --vault-plugin "$PWD/build/hubs_1"
build/rf import-history "$vault" --source /absolute/path/to/copied-v15.db
```

Use `--model DIR` or set `RF_MODEL` for semantic operations. A cold run
fills the note embedding cache, refreshes the selected day's history and
encodes candidates. The filter rejects invalid references, applies quality
checks and removes exact or similar text seen in the configured prior window.
It compares candidates only against retained earlier candidates. A bounded
cache holds up to 1,000 prompt digests and vectors from one invocation.
Keep the managed directory private. Explain mode reports the number left
after each stage without rendering any prompt bodies.

The optional [import](import.md) supplies novelty and evidence history.
`session` and `diff` operate on journals written by RoteFabrik. The latter
reports kept, added and removed suggestions with multiplicity. It is not a
file diff of the two vault trees. To compare new questions to the preceding 60 days of saved text, use `invoke --diff`. It labels each excerpt using the highest directional sequence similarity. Above 80% is similar, above 50% through 80% is somewhat similar, and the rest are new. With no history there are no labels.

## Edge cases in the comparison

- Supplying a model refreshes session vectors even for a raw graph-only preview. Omit both the flag and the environment variable for a lightweight, model-free graph run. This omits an observation from future temporal queries. An unknown or excluded nearest-note target is refused before publishing or pruning vectors.
- A citation in the structured list must resolve. A quotation can contain unresolved links in prose. When you configure excluded paths, filtered previews also reject quoted links that cannot be resolved safely. This extra precaution can remove a suggestion that GeistFabrik would show. Raw mode bypasses these checks.
- A linked geist returning an invalid reply, including over 100 references in one suggestion, is reported on standard error. The other geists can still produce output. Check diagnostics as well as the exit status.
- Moving a journal file leaves its saved session in the database. Use `--force` only if you mean to replace that day. A missing file alone does not authorize replacement.
