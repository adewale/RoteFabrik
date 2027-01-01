# Session trajectories

`rotefabrik.temporal.load(directory, notes, graph, day)` reads the managed session history through the replay day under the sync lease. Call it after publishing the day's semantic snapshot. Supply the same immutable notes and resolved graph to `temporal.one(id, notes, graph, history, mut stream)`. `temporal.ids()` lists the four supported geists. `temporal.rewrites(history, notes, links)` supplies the optional sentence used by creation bursts and declines to name an ambiguous alias.

Storage uses one ordered query for all paths. The loader retains only eligible note identities, drops the three calendar features and prepares a shared cosine index. Rows use the selected session's stored representation even if a later edit has already changed the live vector cache. A merge walk across the two ordered date lists determines the shared sessions for each pair.

| Geist | Selection and abstention |
|---|---|
| convergent_evolution | Sample up to 30 eligible notes from a vault of at least ten. Check up to 100 pairs. An unlinked pair requires at least three shared dates, a rise greater than 0.15 in both halves and endpoints, and final cosine ≥ 0.35. |
| divergent_evolution | Deduplicate reciprocal links among the first five neighbours per sampled note. Require at least two pairs. Sample up to 50, checking the same two strict declines. |
| cyclical_thinking | Start high. A transition below 0.6 leaves the initial state and a transition above 0.8 returns to it. Require two complete returns and at least five observations. |
| vocabulary_expansion | Among the latest five eligible session days, retain days with at least ten vectors. Compare the first and last two means of within-session distances from the centroid. A ratio below 0.8 or above 1.2 prompts a sample of two among the five nearest or farthest current notes. |

Distances use float64 offsets from an actual vector so identical rows have zero dispersion. The cosine kernel matches the shared semantic implementation. Summing centroid distances and trajectory means in input order can differ from NumPy reductions near thresholds. The session store retains one snapshot per day for each surviving path. Multiple same-day sessions, empty sessions and removed paths may differ from a historical GeistFabrik export. Memory use grows with the eligible snapshots because the API supports repeated pair scoring without more database reads.

Run `tools/check-temporal`. Synthetic trajectories exercise inclusion and abstention for all four geists, calendar-only changes, hidden notes, a reopened bsqlite store, a replay cutoff, stable ties and creation rewrites. The [Cycler example](https://github.com/adewale/geist_fabrik/blob/ca5ffd26b09b4ad006852ac87ab82192a3d041ae/tests/unit/test_cyclical_thinking.py#L24-L63) preserves the original dates and wording while substituting orthogonal vectors for the two texts. One hundred generated traces check that adding in-band observations cannot create or erase a cycle. These are source-derived checks. No end-to-end speed or parity inference follows from this suite.
