# Port and benchmark audit

The review used [RoteFabrik 69c1035](https://github.com/adewale/RoteFabrik/tree/69c10352bbe88e2d2ba1c075a084ee3646d4d891)
and [GeistFabrik ca5ffd26](https://github.com/adewale/geist_fabrik/tree/ca5ffd26b09b4ad006852ac87ab82192a3d041ae).
The measured application source matches the original release. The
[results](../../docs/scale.md) and [reproduction protocol](README.md)
separate product behaviour from measurement artifacts.

## Mistakes that can hide incompatibility

| Risk | Finding and control |
| --- | --- |
| Extrapolating from a sample | The three earlier raw sessions yielded at least one row from only 20 of 45 IDs. Empty is a legitimate outcome. A matching default selection can hide a different candidate set. Check raw streams, selected streams and persisted groups separately. |
| Treating exit zero as success | [GeistFabrik reports individual failures](https://github.com/adewale/geist_fabrik/blob/ca5ffd26b09b4ad006852ac87ab82192a3d041ae/src/geistfabrik/commands/invoke.py#L747-L785) even when the process succeeds. The new reader requires all intended geists to be accounted for with zero failed, skipped or unknown. |
| Dropping output during normalization | The old `sed` range assumed every suggestion had citations. The reference can omit them. The [reader](rows.cjs) checks headings, counts, modes, multiline bodies, references and the reference footer. The stricter reader reproduced all 54 saved invocation transcripts from the earlier study. It rejects a truncated capture. |
| Confusing numerical closeness with parity | Nearly identical vectors can give different ties, candidates or cluster labels. Compare ordered outputs and persisted label groups in addition to vector errors. |
| Testing only stable timestamps | The generated prefixes preserve dates and have identical file mtimes. Use the [separate timestamp probe](mtime-probe) to test the 200-note sampling boundary. |
| Timing different work | GF creates configuration and maintains lexical state at init. RF defers lexical observation until `word_burst`. Include paired init plus first invocation. A fresh GF density preview computes embeddings. RF skips them. Always disclose the resulting difference in history. |
| Assuming repeat means warm process | Every command launches a new process. Database caches can be warm while code, model and per-process caches are rebuilt. No estimate of a long-lived service or isolated kernel follows from these measurements. |
| Biased timing order | The small study ran GF first. Here both orders occur within each repeatedly measured size. Report individual observations, medians and wins. Three runs give no reliable tail latency or statistical significance. |
| Hiding a failed comparison | [scale-compare](../../tools/scale-compare) exits nonzero for different results, including persisted state. It records verdicts separately from elapsed time. A fast mismatch is a failed compatibility case. |

The source and fixture review found no production path substituting recorded
answers. The tests import reference observations from a separate installation.
An independently authored [Blood peer](../portability/README.md) also exposed
the difference between implementing RF/1 and supporting arbitrary plugins.

## Reproduced product differences

**Passage extraction.** [RF](../../src/geists/burst/burst_geist.blood#L27-L65) returns a
whole visible sentence when short enough and truncates from its beginning.
[GF](https://github.com/adewale/geist_fabrik/blob/ca5ffd26b09b4ad006852ac87ab82192a3d041ae/src/geistfabrik/lexical_index.py#L374-L394)
keeps at most six words on each side of the matched term and trims at word
boundaries. For an oversized passage it restarts at the match. This explains
a retained Markdown heading marker on the narrative input and a trailing
`502` in the 512-note excerpt. A repair should use the same normalized token
spans for counting and rendering. Test headings, punctuation, long passages
and multiword terms.

**Labels and membership.** On the narrative input all six persisted groups
agreed on membership and three on their names. At 512 and 1,024 notes,
membership also differed. The [feature cutoff](../../src/clusters/cluster_labels.blood#L94-L116)
uses lexical order among tied frequencies, while the reference depends on
scikit-learn and NumPy ordering. RF also uses a [short-array ordering](../../src/clusters/cluster_order.blood)
for linkage distances. Inspect candidate vocabulary, rank ties and partitions
independently before attributing every difference to one sort. The reference
[changes clustering strategy](https://github.com/adewale/geist_fabrik/blob/ca5ffd26b09b4ad006852ac87ab82192a3d041ae/src/geistfabrik/vault_context.py#L1340-L1348)
above 5,000 notes. A 10,000-note density test does not cover that branch.

**Session history.** [GF](https://github.com/adewale/geist_fabrik/blob/ca5ffd26b09b4ad006852ac87ab82192a3d041ae/src/geistfabrik/commands/base.py#L378-L393)
computes session embeddings before geist selection. [RF](../../src/cli/cli.blood#L197-L239)
allows density to run without any model. A user who later asks for temporal
suggestions can have different historical inputs. Decide explicitly whether
a model-free preview should be able to opt into a historical snapshot.

## Performance investigations to prioritize

The observations below are from code review. Establish their individual
costs with profiling before changing algorithms.

1. The note encoder, [cluster labeller](../../src/clusters/cluster_keybert.blood#L16-L28)
   and [filter](../../src/session/pipeline_cache.blood#L25-L38) can independently load
   the same model. Check the number of actual loads and time spent validating
   and decoding weights. Consider sharing an immutable model within a process.
2. [Tokenization](../../src/encoder/tokenizer.blood#L134-L150) pads inputs to a common
   width and the [encoder](../../src/encoder/encoder.blood#L239-L278) trims padding for
   individual sentences dispatched in up to four chunks. GF uses different
   batching and deduplication. Matching CPU affinity and thread ceilings
   still permits different amounts of CPU work.
3. [Clustering](../../src/clusters/clusters.blood#L38-L77) and [semantic ranking](../../src/search/semantic_math.blood#L77-L126)
   include quadratic scans. Measure these separately from the cost of
   reading and checking files. Preserve tie order and discrete decisions
   when evaluating any optimization.
4. [Temporal history](../../storage/src/history/temporal.blood) can grow across sessions.
   Measure edits, deletions, several days of accumulated vectors, varied
   document lengths and multiple vault layouts. One-day prefixes cannot
   predict that cost. Keep stale-input protections intact.
