# Testing RoteFabrik

Run commands from the repository root. Start with the [build prerequisites](../README.md#build). The local suite also uses Bash, GNU coreutils, `jq` and [EveryState](https://github.com/mattzcarey/everystate) (tested with 0.4.14). Use Node.js 24 for the documentation, comparison and SQLite checks.

## Run a small test first

```sh
blood pkg fetch --frozen
export BLOOD_OFFLINE=1
blood test --frozen --engine native src/config/config_tests.blood
tools/check
```

`tools/check` runs the VM and native suites, randomized properties, state models and CLI integration checks. It can replace the release executable with a development build. Run `tools/build` again before checking or timing a release.

Run `tools/check-readme --docs-only` to check local documentation links without compiling or downloading a model.

## Check a release against recorded results

Set `RF_MODEL` using the [MiniLM instructions](../docs/weights.md). The following checks use disposable vaults. They do not need a running GeistFabrik installation.

```sh
tools/build
tools/check-compat
tools/check-session
tools/check-features
tools/check-adversarial
tools/check-readme
```

Use the [live comparison guide](../benchmarks/qualification/README.md) to test both programs on identical inputs. A successful replay of saved answers establishes no new performance measurement.

## Check encoder stability

With `RF_MODEL` set, compare against the saved embeddings, then reuse one worker pool for 24 passes over nine inputs. The second check compares each parallel result bit for bit with the serial encoder. It reports peak memory for observation only.

```sh
tools/check-encoder "$RF_MODEL"
blood run --release rotefabrik.encoder_stress.main -- "$RF_MODEL"
```

## Where tests live

- Put unit tests and generated properties in a sibling `*_tests.blood` file in [src](../src/) or [storage/src](../storage/src/). Keep the same namespace. See [the configuration parser](../src/config/config_parse.blood) and [its tests](../src/config/config_tests.blood).
- Keep public sample vaults, expected results and capture notes in [fixtures](fixtures/README.md). Stage a copy with `tools/stage-sample` to preserve the recorded timestamps. Never regenerate expected output from the implementation under test.
- Put standalone Blood drivers in [verification](../verification/) and state machines in [verification/models](../verification/models/). The [audit guide](../docs/audits.md) explains how to check both the fixed and unsafe models.
- Use [tools](../tools/) for commands that orchestrate tests. Keep timing scripts and results under [benchmarks](../benchmarks/).

See [reproducing and shrinking failures](../docs/testing.md#reproduce-and-shrink) for seed replay and fixture provenance.
