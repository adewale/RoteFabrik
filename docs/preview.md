# Running a vault preview

Use a copied vault or the synthetic example in the [README](../README.md). The only executables needed for a raw density preview are `rf` and `link_density_analyser`, built by `tools/build`. The plugin receives a JSON array of labels and counts inside a session request. The file contents stay in the parent process. A separately compiled compatible executable can be selected with `--plugin /absolute/path`. A plugin is trusted local code and inherits OS permissions. Choose it explicitly.

```sh
build/rf invoke "$vault" --date 2024-01-31 --geist link_density_analyser --no-filter --json
build/rf invoke "$vault" --date 2024-01-31 --geist link_density_analyser --no-filter --explain
```

The JSON output includes suggestion text and ordered references. Treat it as sensitive. Explain mode emits counts only. Raw mode bypasses the final filters and sampling, so plugin output may contain unexpected references. Each invocation updates the managed index and plugin status. A failed invocation may leave a durable failure receipt. After three consecutive failures the host refuses admission. Templates and previous journal entries stay outside the eligible graph. Repeat `--exclude Private/` with other case-sensitive prefixes for additional exclusions. Exclusions affect candidate generation. The managed index can still contain the full source text. Keep it private.

`init`, `stats` and `validate` each refresh the managed index. Validation compares the incremental result to a fresh parse. It does not validate upstream Python modules. A symlinked root or managed directory is refused. See the [filesystem assumptions](sync.md) before using live files.

## Explicit journal writes

```sh
build/rf invoke "$vault" --date 2024-01-31 --geist link_density_analyser --no-filter --write
build/rf session "$vault" --date 2024-01-31 --json
build/rf diff "$vault" --from 2024-01-31 --date 2024-01-31
```

This writes `geist journal/2024-01-31.md` and saves the corresponding suggestion list. An existing file is protected unless you explicitly add `--force` to `--write`. That option can overwrite hand edits and upstream journals. Session reads first reconcile pending writes for the requested dates. Diff reads both saved payloads in a single SQL statement and compares suggestion identity, text and references, including multiplicity. An unresolved recovery conflict preserves the evidence for manual inspection. See [journal durability](journal.md).

## Repeat the comparison

`tools/check-preview` creates and tears down a fresh temporary vault. It checks a rejected date before side effects, cold and warm counts, raw ordered output, content-free diagnostics, source preservation, a write, overwrite refusal, replay and a self-diff. `tools/check-kepano` verifies a second sample against [the captured reference](../fixtures/kepano/README.md). `tools/check-density` additionally runs the plugin on the empty January case.
