# Semantic clusters and change over time

The [independent fixture](../fixtures/clusters/README.md) includes recorded KeyBERT and TF-IDF labels and semantic representatives. To replay with materialized model data, run

```sh
tools/check-clusters /path/to/all-MiniLM-L6-v2
```

The check starts with twelve notes in a disposable vault. It verifies two six-note clusters, both sets of labels, representative ordering, history reads and the absence of churn or drift across an unchanged 60-day interval. Native tests also use captured vectors without a model. Generated tests exercise separated populations and score ordering with ties.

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

[GeistFabrik clustering](https://github.com/adewale/geist_fabrik/blob/ca5ffd26b09b4ad006852ac87ab82192a3d041ae/src/geistfabrik/vault_context.py#L1278-L1433) uses HDBSCAN with three samples including the point itself. Fewer than two minimum groups yields only noise. We compute mutual reachability on the semantic prefix in binary64, construct a single-linkage hierarchy in Prim visitation order, condense small branches and select clusters by excess of mass. The root is excluded. The pair scans take quadratic time and linear working space in the row count. There is no dense all-pairs allocation. Equal reachability chooses the earlier path and equal linkage distances keep visitation order. Floating-point and tied linkage choices may differ from other numerical libraries, especially on larger populations where upstream can switch algorithms.

[Label generation](https://github.com/adewale/geist_fabrik/blob/ca5ffd26b09b4ad006852ac87ab82192a3d041ae/src/geistfabrik/cluster_labeling.py) uses titles and the first 200 prose characters, the [Glasgow English stop-word list](SCIKIT-LEARN-LICENSE), term frequency, smoothed inverse document frequency and a maximum of 100 features. TF-IDF considers up to eight unigram or bigram candidates across the cluster documents. KeyBERT fits each group separately through trigrams, embeds up to sixteen candidates and scores them against the semantic centroid. Both diversify by word-set overlap. A bitonic ordering reproduces the pinned short-list score ties on the recorded fixture. Other NumPy builds can break ties differently. At the 100-feature vocabulary limit we choose lexicographic order on equal frequencies.

## Persistence and history

A label write binds the whole day to the exact vector population and a versioned settings key. The transaction checks the vector digest again, replaces prior labels and commits all assignments together. A policy mismatch, a changed noise row or a changed cluster member invalidates reads. Query these with `Store.cluster_labels(day, rotefabrik.clusters.policy(config))` using an ISO date string. Callers must supply the matching note projection and settings.

`rotefabrik.clusters.history(directory, eligible_notes, day, since_days, k)` returns a path map with the comparison day, semantic drift, Jaccard churn, and sorted arrivals and departures. The default comparison is the latest snapshot at least 180 days earlier, falling back to the oldest snapshot at least 30 days earlier. The two populations are read in one transaction. Only shared paths get results. Each side independently computes its own nearest neighbours. Empty neighbour sets yield zero churn. Drift here means one minus cosine between those same two observations of the note. The three calendar fields never participate.
