# Semantic geists

These three compiled built-ins return ordinary SDK suggestions. Call `rotefabrik.semantic_geists.one(id, notes, graph, day, mut stream, directory, model, vectors, excluded)` after [refreshing vectors](search.md). Supply full aligned notes and vectors, the resolved graph, the session RNG, the managed directory and local model directory. The optional last argument records the exclusion policy for cluster history. The graph determines the actual eligible population.

- `cluster_mirror` computes and records [KeyBERT-labelled clusters](clusters.md). It samples at most three clusters, cites up to three nearest members per centroid and abstains below two clusters.
- `attention_shift` reads the two stored snapshots selected for 180-day churn. A candidate needs churn strictly above 0.6 and available neighbours on both sides. It samples once from path-sorted candidates, citing up to three links per side in path order.
- `surprisal` compares each unit direction to the mean of its ten nearest unit directions in binary64. It needs eleven eligible notes. It samples from the top five candidates containing at least fifty prose words and then draws one closing question. The word counter is a threshold check on parsed Markdown bodies. It approximates the reference regex handling for malformed spans and overlapping slash compounds and apostrophes.

## Replay

```sh
tools/check-semantic-geists /path/to/all-MiniLM-L6-v2
```

This checks complete ordered suggestion objects against [recorded reference replies](../tests/fixtures/semantic-geists/README.md), including pipe aliases, line breaks, punctuation and evidence order. Every run starts from disposable copies and uses the local pinned model. The ordinary native test can check Mara surprisal from captured semantic vectors without model files. The generated property compares one-neighbour surprisal with exhaustive cosine maxima.
