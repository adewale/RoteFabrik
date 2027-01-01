# Vault and session statistics

```sh
build/rf stats "$vault"
build/rf stats "$vault" --history 30 --date 2026-01-31 -v
build/rf stats "$vault" --json | jq '.sessions, .coverage, .temporal'
```

`stats` refreshes the current vault index using its configured parsing rules.
It can create managed state in an empty vault. It never invokes a plugin,
loads the model, creates a journal or computes new embeddings. The existing
flat JSON fields such as `notes`, `changed` and `eligible` remain available.
The additional note, word and tag counts include all indexed notes. A dated
section split out of a physical Markdown file counts as one virtual note.

## Graph measures

For comparisons use the JSON `graph` object or the text summary. These match
[GeistFabrik's graph definitions](https://github.com/adewale/geist_fabrik/blob/5466be6e710a17036e8c592317b383c2b4fb9643/src/geistfabrik/stats.py#L256-L284)
across all indexed notes, including notes outside the suggestion boundary.

- An orphan has no outgoing link and no resolved incoming link. A hub has
  at least ten links, counting outgoing and resolved incoming occurrences.
  Embeds and repeated references count. A self-link contributes one of each.
- Density divides all written links by `N × (N − 1)`, or returns zero for
  fewer than two notes. Repeated and unresolved references can push it above one.
- The largest component counts notes connected by resolved links in either
  direction. Each isolated note forms a component of size one.

The original top-level JSON fields `edges`, `orphans` and `hubs` still describe
the eligible graph used by geists. That graph drops self-links, deduplicates
edges and lists every note with an incoming edge as a possible hub. For
example, if A links once to B, `.hubs` is 1 and `.graph.hubs` is 0.

## Sessions

The `sessions` object follows GeistFabrik's summary fields. A session date
counts once if it has a saved native journal, an imported v15 session or
retained session vectors. A native journal supersedes an imported day, even
when the new journal is empty. All three sources are read in one transaction.
A damaged imported payload fails the report.

- `total` includes empty and vector-only days. `average_interval_days` divides
  the first-to-last date span by the number of intervals.
- `suggestion_sessions` counts days with at least one persisted suggestion.
  Only these days contribute to `average_suggestions_per_session`.
- `recent_sessions` lists up to five saved suggestion days, newest first,
  with counts of suggestions and distinct contributing geists. Use `-v`
  or `--verbose` to include them in text output.

`--date` sets an inclusive upper bound on session dates. Without it the
summary includes all retained dates, including future-dated replays.
`coverage` reports the overlap between native journals, imported days and
retained vectors. Its activity window covers the last `--history N` calendar
days through the selected date or today, inclusive. N defaults to 30 and must
be between 1 and 36,500. This window does not truncate the session totals.
A historical cutoff does not restore an earlier Markdown tree, configuration
or plugin state.

## Embedding drift and coverage limits

Like GeistFabrik, `temporal` compares the latest retained vector day with
the latest strictly before that day minus N days. At least five paths must
overlap. Each score is one minus cosine similarity between the same path's
384 semantic components, ignoring the three calendar components. A single
interval cannot establish a trend. JSON gives the dates, overlap and mean
drift, or `null` if the measurement is unavailable.

A model-free preview with no journal leaves no session record. Vector
retention and source deletion can remove previously indexed days. Imported
sessions carry no vectors. These differences from GeistFabrik can affect
counts and available comparisons. The report omits per-note drift rankings,
graph recommendations and model quality diagnostics.

`geists` distinguishes configured code and Tracery IDs. A disabled external
peer appears under `disabled_plugins` separately because the linked
implementation can still participate in a multi-geist invocation.
