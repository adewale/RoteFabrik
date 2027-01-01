# How the port scales

**Historical measurements at 69c1035.** See the [full-registry comparison on 10,000 notes](../benchmarks/qualification/large/README.md) and [qualification results](../benchmarks/qualification/README.md) for subsequent measurements and repairs. All figures and failures on this page refer to the earlier build.

**The original larger cases failed exact compatibility.** The default five suggestions can
match while the candidate pool and stored history differ. The first-invocation
speed advantage also shrinks with size. Treat the results as a measurement
of the tested CLIs. They do not qualify a new release.

- [Raw timings](../benchmarks/scale/samples.csv) · [computed deltas](../benchmarks/scale/deltas.csv) · [per-block evidence](../benchmarks/scale/evidence.json)
- [Reproduction](../benchmarks/scale/README.md) · [port and benchmarking audit](../benchmarks/scale/audit.md) · [plugins and platforms](portability.md)
- [Original small-vault comparison](comparison.md) · [GeistFabrik ca5ffd26](https://github.com/adewale/geist_fabrik/tree/ca5ffd26b09b4ad006852ac87ab82192a3d041ae) · [RoteFabrik 69c1035](https://github.com/adewale/RoteFabrik/tree/69c10352bbe88e2d2ba1c075a084ee3646d4d891)

## Full registry performance

Both installed CLIs ran offline on the same Linux x86-64 host. The first
invocation starts a new process after init. A repeat launches another process
on the same day without writing a journal. GF means GeistFabrik and RF means
RoteFabrik. Times are seconds. Negative elapsed and peak RSS deltas favour RF.

| Notes | Pairs | GF first | RF first | Time Δ | Peak RSS Δ | GF repeat | RF repeat | Repeat speedup |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 128 | 3 | 16.897 | 5.445 | -67.8% | -68.8% | 10.863 | 0.920 | 11.81× |
| 512 | 3 | 25.580 | 18.907 | -26.1% | -68.8% | 13.426 | 1.733 | 7.75× |
| 1,024 | 3 | 25.767 | 25.674 | -0.4% | -67.3% | 13.114 | 2.676 | 4.90× |
| 4,096 | 1 | 61.680 | 102.490 | 66.2% | -67.3% | 16.677 | 19.153 | 0.87× |
| Narrative (166) | 1 | 17.629 | 13.847 | -21.5% | -69.2% | 10.601 | 1.215 | 8.72× |

At 4,096 notes RF took **66.2% longer** on the first invocation and
**14.8% longer** on repeat. Even including init, RF took 102.84 seconds
against 76.39 seconds for GF, a 34.6% increase. Peak RSS fell from 882.3 to
288.8 MiB on first invocation. This pair also differed in output, so the
timing is diagnostic. One pair cannot establish a precise crossover.

The three repeated sizes used fresh copies in both engine orders. The 1,024-note
cold pairs ranged from **44.9% slower** to **22.4% faster** for RF. Its median
advantage of about 94 ms is smaller than the observed variation. At this size
the two CLIs effectively tied on their first invocation. The repeat median
still favoured RF by 4.90×. The original 5.70–9.74× first-invocation ratios
came from different inputs of only 9–21 notes. Do not extrapolate them to larger vaults.

Initialization does different work in the two CLIs. Including it changes the
picture. For the first three prefixes, median **init plus first invocation**
was 4.99×, 1.86× and 1.37× faster respectively. Calculate this by summing
each pair of phases before taking the median. Treat the single-run inputs
as observations. The short synthetic files deliberately include repeated
vocabulary and strong topic clusters. File count alone says little about
token volume or years of history.

## Output and stored state

Compare the exact heading, body and ordered citations of every suggestion.
The raw column covers one unfiltered invocation per workload, the default
column one selected output. Warm and repeated processes do not add distinct
test cases to these denominators. Group comparisons use sorted path sets by
persisted label, so two real clusters with the same label are indistinguishable.

| Notes | Markdown bytes | Default | Raw | Semantic vectors | Calendar vectors | Same members | Same members and label |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 128 | 25,588 | 5/5 | 37/38 | 128/128 | 128/128 | 11/11 | 9/11 |
| 512 | 104,883 | 5/5 | 41/44 | 512/512 | 512/512 | 16/19 | 13/19 |
| 1,024 | 210,262 | 5/5 | 43/46 | 1024/1024 | 1024/1024 | 23/27 | 18/27 |
| 4,096 | 845,516 | 4/5 | 46/50 | 4096/4096 | 4096/4096 | 85/99 | 71/99 |
| Narrative (166) | 83,990 | 5/5 | 34/36 | 166/166 | 166/166 | 6/6 | 3/6 |

Across these five inputs **201 of 214 raw suggestions (93.9%)** and
**24 of 25 default suggestions (96%)** matched at the same position. The
five raw sessions produced at least one suggestion from 30 of the 45 IDs.
Each individual raw stream contained a difference. The 13 mismatches were
confined to `cluster_mirror` and `word_burst`. This is row agreement on these
inputs, not a percentage of the upstream test suite or of all behaviours.

All checked index projections agreed. The 5,926 note vectors across these
five inputs met the semantic tolerances (maximum component error below
3.77 × 10⁻⁷) and all calendar fields matched exactly. The groups column
uses GF groups as its denominator. At 4,096 notes GF stored 99 distinct
label groups, RF 98. A match on vectors did not ensure a match on grouping.

At 4,096 notes the first default suggestion differed in its `word_burst`
excerpt. GF quoted “monthly river log records planting and shade for group”.
RF kept “The monthly river log records planting and shade for group 580”.
The references were identical. See the [mismatched rows](../benchmarks/scale/differences.json)
and [code-level findings](../benchmarks/scale/audit.md).

**A separate timestamp test produced different note references.** The
[bridge probe](../benchmarks/scale/mtime-probe) passed both controls. At 200
notes the result matched. At 201 with equal times it still matched. Moving
only N201 from 09:00 to 19:00 UTC on the same day changed both GF suggestions
and neither RF suggestion. The first GF bridge started at N201, while RF
still started at N001. That version of RF [dropped the time of day](../src/vault/time_notes.blood#L34-L42)
before [selecting 100 recent notes](../src/geists/links/paths.blood#L9-L22) above the 200-note
boundary. A common timestamp in the main grid concealed this difference.
See the [paired excerpts](../benchmarks/scale/mtime.json).

## Indexing and fresh density previews

These blocks ran on new copies, without any earlier semantic session. They
exercise many files at relatively low byte volume. Each row is one pair.

| Notes | Links | GF init (s) | RF init (s) | GF density (s) | RF density (s) | GF vectors | RF vectors |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 4,096 | 7,625 | 13.857 | 0.346 | 55.224 | 0.273 | 4,096 | 0 |
| 10,000 | 18,654 | 29.271 | 1.098 | 217.753 | 0.608 | 10,000 | 0 |

All three density outputs matched on each input. GF computed and retained one
session vector per note. RF saved none and can run this request without a model.
This explains a difference in the work requested from each engine, and the
stored state can affect later temporal suggestions. Do not interpret the ratio
as a comparison of graph algorithms. The 10,000-note case contains 2,066,823
Markdown bytes and tests only indexing and density. It says nothing about the
complete 45-geist pipeline at 10,000 notes.

## Integrity and scope

- The stricter parser rejected malformed or truncated transcripts and the
  simulated per-geist failure.
  Rechecking the 54 original timed invocation transcripts preserved the earlier
  comparison. RF source, GF source and both binaries stayed fixed for this study.
- The first 4,096-note density runner exited with a shell error after recording
  all four successful commands because it was edited while running. Its
  timings are excluded. The published block is a clean rerun.
- At 10,000 notes, adding a managed directory changed filesystem enumeration.
  The original post-run order check stopped the block after GF. The RF leg
  resumed on a fresh copy at the same path. Initial order matched byte for
  byte. All names, hashes and mtimes were preserved. Final enumeration differed.
  The density calculation does not depend on directory discovery order.
  The stricter post-run order check remains in force for the full registry.
- The measurements include launch costs and exclude file staging. OS caches
  were left intact. There is no steady-state service, long history, large
  collection of long documents or alternate-hardware performance result here.
