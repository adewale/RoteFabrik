The [January inputs](../mara-01/input/) and [independent semantic vectors](../embeddings/) use zero-based path order. Reference capture used a fresh copy of the January files with every mtime set to 2024-01-31 12:00 UTC. In the pinned GeistFabrik ca5ffd2 checkout, run the following commands offline.

```sh
gf init COPY
gf invoke COPY --no-filter --date 2024-01-31 --geists bridge_builder,concept_cluster,density_inversion,hidden_hub,orphan_connector --quiet
```

Four geists abstain on this snapshot. The fifth returns one suggestion with the journal alias and two related notes. The synthetic vector test separately exercises positive high-similarity cases and a template collision. See [licence](../GEISTFABRIK-LICENSE).
