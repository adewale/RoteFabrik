# Full histories with the revised encoder

These [corpus replays](../../corpora/README.md) use the integrated sources at [5344ba5](https://github.com/adewale/RoteFabrik/tree/5344ba5d010b5f61f0acc65faffaeeaeb9ac73ac). Each started from the first observation in its own directory. All receipts include input, reference and executable digests. We retained the original generated inventories and verified reference projections. The lexical run uses the [live GeistFabrik projection](../large-current.json) from the pinned revision.

## Monthly sessions

The guarded CLI ran both histories. Each used the reference's saved configuration and a distinct vault.

| Report | Months | Raw | Filtered | Selected | Saved round trips |
| --- | ---: | ---: | ---: | ---: | ---: |
| [Dated cohorts](dated_cohorts.json) | 24 | 862 | 815 | 120 | 24 |
| [Observed additions](observed_additions.json) | 24 | 875 | 833 | 120 | 24 |

All 144 independent output stages matched, including ordered citations. The two receipts each report 96 comparisons because they also check 24 saved-session reads. Those reads compare to the original selected rows, the emitted rows and the independently saved counts. Count each selected row once. The test also checks whether the journal file was written on the expected day.
