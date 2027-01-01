# Semantic clusters and change over time

The [independent fixture](../tests/fixtures/clusters/README.md) includes recorded KeyBERT and TF-IDF labels and semantic representatives. To replay with materialized model data, run

```sh
tools/check-clusters /path/to/all-MiniLM-L6-v2
```

The check starts with twelve notes in a disposable vault. It verifies two six-note clusters, both sets of labels, representative ordering, history reads and the absence of churn or drift across an unchanged 60-day interval. Native tests also use captured vectors without a model. Generated tests exercise separated populations and score ordering with ties.

## Scale regressions

Run the first command for a quick check of four sensitive distance comparisons. The second independently encodes each of five nested populations up to 5,001 notes and verifies every assignment.

```sh
tools/check-cluster-scale /path/to/all-MiniLM-L6-v2 --pairs
tools/check-cluster-scale /path/to/all-MiniLM-L6-v2
```

The [probe](../verification/cluster_scale_probe.blood) checks both sides of the 5,000-note algorithm switch. A difference of roughly two ten-millionths between two edge lengths in the 5,001-note case changed a partition boundary in NumPy’s sort. That reordered ties elsewhere and changed the noise status of notes 2073, 4078 and 4459. All five selected suggestions still matched. A vector tolerance and an output snapshot alone would have missed the regression.

For each of 128, 512, 1,024, 4,096 and 5,001 notes we used [the generator](../tools/scale-vault) and a separate GeistFabrik `ca5ffd26` invocation with default clustering on 2026-01-31. The recorded group counts are 11, 19, 27, 99 and 98, respectively. The assigned counts are 103, 427, 832, 3,190 and 4,072. The expected SHA-256 digests cover the UTF-8 bytes of the following SQLite result without a trailing newline.

```sql
WITH source AS (
  SELECT row_number() OVER (ORDER BY note_path) AS pos,
         json_extract(cluster_label, '$.label') AS label
  FROM session_embeddings JOIN sessions USING (session_id)
  WHERE date = '2026-01-31'
), members AS (
  SELECT pos, CASE WHEN label IS NULL THEN 0
                   ELSE min(pos) OVER (PARTITION BY label) END AS member
  FROM source
)
SELECT json_group_array(member ORDER BY pos) AS assignments FROM members
```

This projection compares the membership observable from saved labels. Each distinct label gets the one-based position of its first member. Noise gets zero. Label reuse in an unrelated vault could collapse distinct groups. For these fixtures compare labels, paths, vectors and full CLI replies separately using the [scale protocol](../benchmarks/scale/README.md). The full probe encodes each prefix independently because batch padding can change a vector. The short `--pairs` probe has different neighbors in each batch and serves only as a quick regression. Neither probe measures performance.

At 10,000 notes, two distinct groups had the same displayed label, `museum log, records, group, field`. An independent replay of the tree on the reference vectors found 291 groups with 290 distinct labels. The [database checks](../benchmarks/scale/compare-index.cjs) compare membership under the 290 observable labels. They cannot resolve the two groups that share a label. See the [failed comparison](../benchmarks/qualification/large-v2/README.md) for the two notes whose assignment changed.

### Checking a reused label

The 78 notes with the shared label formed a connected subtree in a separate reconstruction of the mutual-reachability tree from GeistFabrik's saved semantic vectors. Its 77 internal edges had a unique longest edge between Field 04875 and Field 03147 (distance 0.2441190469). The closest outside edge was at 0.2452846344. Cutting the longest internal edge separated six paths from the other 72. We checked the same six paths in each of the three [corrected runs](../benchmarks/qualification/large/README.md). This is a regression fixture derived from the reconstructed tree. GeistFabrik stores the shared label and configuration without the numeric cluster ID.

To reproduce the expected partition digest, use the SQL above on the 10,000-note reference database, replacing `PARTITION BY label` with this expression, which separates those six positions before computing the first member.

```sql
PARTITION BY label, (pos IN (159,1011,3147,8139,8535,8835))
```

The resulting SHA-256 is `d6ddc8e1b2db511a3189277eabb5c6251c1ccd96409af3170819de3155272819`. The [preview verifier](../benchmarks/scale/check-preview.cjs) computes the candidate digest independently from RoteFabrik's numeric layout IDs, maps each ID to its first member and checks the label for each path. Its recorded collision lists the smaller group using the same one-based positions.

## API

After [semantic refresh](search.md), pass the full ordered notes and vectors and the allowed note IDs. The default uses KeyBERT and assumes the default template exclusion. Record custom exclusions in the settings and apply them when building the graph.

```blood
let config = rotefabrik.clusters.Settings {}
let groups = rotefabrik.clusters.classify(directory, model, notes, vectors, graph.eligible, day, config)?
for group in groups {
    let examples = rotefabrik.clusters.representatives(group, vectors, 3)?
}
```

Each group has a label, formatted phrase, centroid and original note indices. For in-memory calls on already sorted eligible rows use `partition(vectors, minimum)`, `analyse(notes, vectors, minimum, count)` for TF-IDF or `keybert(notes, vectors, model, minimum, count)` for semantic labels. These lower-level calls do not write history. Missing model data on the KeyBERT path raises a typed error when phrases need encoding.

## Numerical contract

[GeistFabrik clustering](https://github.com/adewale/geist_fabrik/blob/ca5ffd26b09b4ad006852ac87ab82192a3d041ae/src/geistfabrik/vault_context.py#L1278-L1433) uses HDBSCAN with three samples including the point itself. Fewer than two minimum groups yields only noise. We compute mutual reachability on the semantic prefix in binary64, construct a single-linkage hierarchy in Prim visitation order, condense small branches and select clusters by excess of mass. The root is excluded. The pair scans take quadratic time and linear working space in the row count. There is no dense all-pairs allocation. We compute bounded squared distances in four binary64 SIMD accumulators for the 384-component semantic case. A prefix can stop as soon as the squared distance rules the pair out. Above 5,000 rows we retain the closest source of each selected edge, as the reference switches to its tree-based search. RoteFabrik continues to scan the population directly.

The [brute-force implementation](https://github.com/scikit-learn/scikit-learn/blob/1.10.0/sklearn/cluster/_hdbscan/_linkage.pyx) picks the earlier path on equal reachability during Prim traversal. It then [orders the resulting edges by distance](https://github.com/scikit-learn/scikit-learn/blob/1.10.0/sklearn/cluster/_hdbscan/hdbscan.py#L148-L168) with NumPy's `argsort`. This second sort can reorder ties. On our reference host, NumPy 2.6.0 uses the finite binary64 [x86-simd-sort algorithm](https://github.com/intel/x86-simd-sort/blob/main/src/xss-common-argsort.h). [The Blood version](../src/clusters/numpy_order.blood) emulates the ordering without requiring AVX-512 instructions. Through 256 items, a sorting network decides ties. Longer inputs first split around a sampled pivot, packing eight-lane batches to either side before reapplying the network to small partitions. RoteFabrik falls back to a stable comparison sort if the recursion budget runs out. Ties at that fallback or on another NumPy build may differ.

The [Mara regression](../src/clusters/cluster_mara_tests.blood) uses [independently captured embeddings](../tests/fixtures/embeddings/README.md). The reference command `gf invoke "$vault" --date 2024-01-31 --no-filter --geist cluster_mirror` produced no suggestion. The session contained 21 embeddings with no cluster labels. Of the 19 eligible notes, one sat at an equal-distance bridge between a four-note and a twelve-note component. Processing the bridge edges in visitation order promoted the smaller component to five and produced two spurious clusters. The corrected ordering leaves every note unassigned. The `clusters-v3` policy invalidates labels written under the prior tie rule.

[Label generation](https://github.com/adewale/geist_fabrik/blob/ca5ffd26b09b4ad006852ac87ab82192a3d041ae/src/geistfabrik/cluster_labeling.py) uses titles and the first 200 prose characters, the [Glasgow English stop-word list](SCIKIT-LEARN-LICENSE), term frequency, smoothed inverse document frequency and a maximum of 100 features. TF-IDF considers up to eight unigram or bigram candidates across the cluster documents. KeyBERT fits each group separately through trigrams, embeds up to sixteen candidates and scores them against the semantic centroid. Both diversify by word-set overlap. The vocabulary starts in alphabetical order. At the 100-feature limit, we select by ascending index order of negated frequencies, then restore alphabetical order among survivors. We sort the normalized scores again, this time taking the highest candidates in reverse order. Both tie orders affect the final label. In the [128-note transit case](../src/clusters/cluster_tests.blood) the old cutoff lost the reference phrase “cooperative transit log” despite the same nine members.

## Persistence and history

A single cached layout stores numeric cluster IDs alongside the ordered labels. Equal display labels do not merge distinct groups. The key includes the model identity, encoder revision and sorted eligible paths with the exact title and prose samples. A read checks the day, versioned settings, supplied and stored vector digests, layout checksum and current label assignments in one snapshot. Missing or stale entries are recomputed. A vector change between inference and publication aborts the write. Cluster assignment and layout replacement share a transaction. A cascading foreign key removes the layout when the referenced day is pruned.

A label write binds the whole day to the exact vector population and a versioned settings key. The transaction checks the vector digest again, replaces prior labels and commits all assignments together. A policy mismatch, a changed noise row or a changed cluster member invalidates reads. Query these with `Store.cluster_labels(day, rotefabrik.clusters.policy(config))` using an ISO date string. Callers must supply the matching note projection and settings.

`rotefabrik.clusters.history(directory, eligible_notes, day, since_days, k)` returns a path map with the comparison day, semantic drift, Jaccard churn, and sorted arrivals and departures. The default comparison is the latest snapshot at least 180 days earlier, falling back to the oldest snapshot at least 30 days earlier. The two populations are read in one transaction. Only shared paths get results. Each side independently computes its own nearest neighbours. Empty neighbour sets yield zero churn. Drift here means one minus cosine between those same two observations of the note. The three calendar fields never participate.

## Sorting algorithm notice

The partition order follows Intel’s x86-simd-sort distributed with NumPy 2.6.0.

```text
BSD 3-Clause License

Copyright (c) 2022, Intel. All rights reserved.

Redistribution and use in source and binary forms, with or without
modification, are permitted provided that the following conditions are met:

1. Redistributions of source code must retain the above copyright notice, this
   list of conditions and the following disclaimer.

2. Redistributions in binary form must reproduce the above copyright notice,
   this list of conditions and the following disclaimer in the documentation
   and/or other materials provided with the distribution.

3. Neither the name of the copyright holder nor the names of its
   contributors may be used to endorse or promote products derived from
   this software without specific prior written permission.

THIS SOFTWARE IS PROVIDED BY THE COPYRIGHT HOLDERS AND CONTRIBUTORS "AS IS"
AND ANY EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT LIMITED TO, THE
IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE ARE
DISCLAIMED. IN NO EVENT SHALL THE COPYRIGHT HOLDER OR CONTRIBUTORS BE LIABLE
FOR ANY DIRECT, INDIRECT, INCIDENTAL, SPECIAL, EXEMPLARY, OR CONSEQUENTIAL
DAMAGES (INCLUDING, BUT NOT LIMITED TO, PROCUREMENT OF SUBSTITUTE GOODS OR
SERVICES; LOSS OF USE, DATA, OR PROFITS; OR BUSINESS INTERRUPTION) HOWEVER
CAUSED AND ON ANY THEORY OF LIABILITY, WHETHER IN CONTRACT, STRICT LIABILITY,
OR TORT (INCLUDING NEGLIGENCE OR OTHERWISE) ARISING IN ANY WAY OUT OF THE USE
OF THIS SOFTWARE, EVEN IF ADVISED OF THE POSSIBILITY OF SUCH DAMAGE.

```
