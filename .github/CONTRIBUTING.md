# Contributing to RoteFabrik

A small vault that reproduces a surprising result is a useful contribution. [Open an issue](https://github.com/adewale/RoteFabrik/issues/new/choose) with a command, the expected result and what happened. Use fictional notes. Vault databases, logs, journals and generated suggestions can contain private text even if you excluded a folder.

## Find the code

| To change | Start here |
| --- | --- |
| Options, commands and output | [CLI](../src/cli/) and [configuration](../src/config/) |
| Markdown, dates and links | [Vault](../src/vault/) |
| Questions and filtering | [Geists](../src/geists/), [session](../src/session/) and [plugins](../src/plugins/) |
| Similarity and language | [Encoder](../src/encoder/), [search](../src/search/), [clusters](../src/clusters/) and [terms](../src/lexical/) |
| Journals, history and the database | [History](../src/history/) and [storage](../storage/src/) |

The application and compiled plugins use Blood. The root package discovers sources recursively. Storage has its own package. Keep tests beside their subjects, as in [Siren](https://github.com/adewale/siren/tree/main/src) and Blood’s [Easy Racer example](https://github.com/anomalyco/blood/tree/v0.0.29/examples/easyracer/src).

## Send a change

1. [Build the CLI](../README.md#build) and follow the [test guide](../tests/README.md). For a fix, start with a failing example. Add a small regression test or a property with an independent expected result.
2. Run `tools/check` locally. If you change user-visible behavior, run the relevant [compatibility checks](../docs/testing.md). For history, storage or plugin lifecycle changes, follow the [state-machine review](../docs/audits.md).
3. In the pull request, explain what the user will see, include the reproducer and list the checks you ran. Note any checks you skipped. Leave generated databases, models and private logs out of the patch.

For coordinated work, check [the roadmap](../docs/project/ROADMAP.md) and [agent instructions](../AGENTS.md). The [task log](../docs/project/LOG.md) records past decisions and evidence.
