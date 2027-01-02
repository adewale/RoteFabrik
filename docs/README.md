# Using RoteFabrik

[Install](../README.md#install) · [Build](../README.md#build) · [Try Mara’s notebook](../README.md#try-it) · [GeistFabrik compatibility](compatibility.md) · [Report a problem](https://github.com/adewale/RoteFabrik/issues)

## Work with a vault

- [Explore the features and all 45 geists](features.md) by task and audience. To search offline, open [features.html](features.html) on GitHub, choose **Download raw file** and open the saved file in your browser. Only links to GitHub need a connection.
- [Run a preview](preview.md), choose geists, save a journal and compare sessions.
- [Configure the vault](config.md), [read the statistics](stats.md) and [understand word bursts](burst.md).
- [Install the pinned MiniLM files](weights.md). Use materialized files from Git LFS. If you have an older index, the first semantic refresh replaces cached v1 and v2 embeddings with [v3 entries](encoder.md#cpu-floating-point-behavior).
- [Import a closed copy of a GeistFabrik v15 database](import.md). RoteFabrik has its own [store](storage.md), [synchronization rules](sync.md) and [journal recovery](journal.md).
- [Build a compiled plugin](sdk.md). Keep `rf`, `link_density_analyser`, `words_1`, `hubs_1` and `grammars/` together. Read the [extension contracts](extensions.md) and [failure and recovery rules](host.md) before replacing a peer. Plugins run with your permissions. A metadata provider can receive note bodies.

## How it works

Start with the [specification](project/SPEC.md) and [plan](project/PLAN.md). Use the [dependency map](dependencies.md) to replace a library or extract an implementation, identify affected caches and choose the tests to run. The model guides cover [tokenization](tokenizer.md), [inference](encoder.md), [search](search.md) and [clustering](clusters.md). The generators use [metadata](metadata.md), [text](harvest.md), [lexical changes](lexical.md), [session history](temporal.md) and [semantic similarity](semantic-geists.md).

## Verify a change

Edit [features.md](features.md) to update the guide. From the repository root, run [`tools/export-features`](../tools/export-features) with Bash, Node.js 24 and Pandoc 3 (tested with 3.1.11.1). Commit the Markdown and generated HTML together. Run `tools/check-readme --docs-only` to check the source digest, generator descriptions and IDs without Pandoc.

Start with [contributing](../.github/CONTRIBUTING.md) and [running the tests](../tests/README.md). Read the [compatibility policy](testing.md), [state-machine reviews](audits.md), [pending 0.0.2 release checklist](release-0.0.2.md) and [historical 0.0.1 release records](release-0.0.1.md). The [roadmap](project/ROADMAP.md) and [log](project/LOG.md) record dependencies, fixes and remaining platform checks. The [porting lessons](../Porting_lessons.md) explain how to divide a port among agents.

See the [five-size measurements](../benchmarks/qualification/matrix-0bc1fe3/README.md), [corpus replays](../benchmarks/corpora/README.md) and [platform checks](portability.md). The [initial comparison](comparison.md) and [earlier scale study](scale.md) preserve failures that shaped the current checks.

## Attribution

RoteFabrik’s original code and documentation are available under the [MIT License](../LICENSE). See the notices for [GeistFabrik fixtures](../tests/fixtures/GEISTFABRIK-LICENSE), [grammars](../grammars/LICENSE), [Unicode](tokenizer-unicode-license.txt), [oneDNN](ONEDNN-LICENSE) and [scikit-learn](SCIKIT-LEARN-LICENSE). The [additional notices](notices/) cover MT19937, PyTorch, oneDNN and x86-simd-sort. Third-party materials retain their respective terms.
