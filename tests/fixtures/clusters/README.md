# Orchard and Planets

These twelve fictional notes form two deliberately close groups. Each title repeats across a group. Plot and field numbers, dates, inline punctuation and common English words exercise the label filters. Input files, reference labels and vectors are pinned in [SHA256SUMS](SHA256SUMS).

The independent capture used an isolated copy of the inputs and unmodified [GeistFabrik ca5ffd26b09b4ad006852ac87ab82192a3d041ae](https://github.com/adewale/geist_fabrik/tree/ca5ffd26b09b4ad006852ac87ab82192a3d041ae) in the [CPU reference environment](../embeddings/README.md), with scikit-learn 1.10.0 and NumPy 2.6.0 on Linux x86-64 with AVX-512. The clock used UTC. Creation days come from frontmatter. The sequence was

```sh
export GEISTFABRIK_OFFLINE=1 HF_HUB_OFFLINE=1 OMP_NUM_THREADS=1 OPENBLAS_NUM_THREADS=1
gf init "$vault"
gf invoke "$vault" --date 2024-01-31 --no-filter --geist cluster_mirror
printf '\nclustering:\n  labeling_method: tfidf\n' >> "$vault/_geistfabrik/config.yaml"
gf invoke "$vault" --date 2024-03-31 --no-filter --geist cluster_mirror
```

The first invocation used the default KeyBERT labels. Both runs used a minimum cluster size of five and four label terms. An external SQLite reader projected each date separately.

```sql
SELECT s.note_path AS path, s.embedding, s.cluster_label
FROM session_embeddings AS s JOIN sessions t ON s.session_id=t.session_id
WHERE t.date=? ORDER BY s.note_path
```

[expected.json](expected.json) preserves the per-path label field of the two JSON records. [session.f32](session.f32) concatenates the twelve original January BLOBs in the same order. Each is 387 little-endian binary32 values. The two distinct labels identify the partition independently of numeric cluster IDs.

Each invocation named Orchard-2, Orchard-3, Orchard-1 and Planets-1, Planets-4, Planets-3 as its ordered representatives. The [probe](../../../verification/cluster_probe.blood) checks these as zero-based path indices. The ordinary native test uses the captured January rows. The [full check](../../../docs/clusters.md) starts again from the text and local model. It never runs an upstream interpreter.
