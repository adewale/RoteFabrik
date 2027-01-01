# A fast run that failed compatibility

The [corrected run](../large/README.md) passed all three pairs. This page preserves the original failure.

These are **diagnostic timings** from [49056d9](https://github.com/adewale/RoteFabrik/tree/49056d9cb984821b71b802b468b65afce3ee3056). The guarded CLI had SHA-256 `b7a80b5b61aefab8f76fe5286c679e6f59204e2f90a07e8dcae640cc6c91d21b`. We used the [audited procedure](../README.md#auditing-a-10000-note-run) and the reference checkout at ca5ffd26. The run used MiniLM cache revision 2. Its [direct-child receipt](status.json) records exit 1. The [three comparisons](evidence.json) all show the same failure.

| Check per block | Matched |
| --- | ---: |
| Generator outcomes | 45/45 |
| Selected and repeated, combined | 10/10 |
| Unfiltered | 50/50 |
| All filtered before sampling | 32/32 |
| Isolated link density | 3/3 |
| Calendar triples, bitwise | 10,000/10,000 |
| Semantic vectors, within tolerance | 10,000/10,000 |
| Member sets with the same stored label | **288/290** |

GeistFabrik assigned 7,599 notes. RoteFabrik left Field 04555 and Field 09586 unassigned. The other 9,998 note assignments matched. The [additional preview checks](preview.json) on all six pairs of closed database snapshots matched 286,646 per-document term counts per snapshot, creation and modification dates, origins, stored body content and the dated creation prompt's ten ordered citations.

All 9,999 tree edges had the same endpoints. A distance comparison during sorting reversed. In the reference the distance between Field 01003 and Field 07531 was 0.30400997519, just below the 0.30401001414 between Field 02585 and Field 04433. In the port these distances were 0.30401035047 and 0.30400992981. This moved a partition boundary from 334 to 335 entries in a 775-entry segment. Both affected assignments involved tied edges. Simply increasing the vector tolerance would have left both wrong.

The first 86,016 inputs to the first layer's GELU activation matched exactly for Field 01003. The outputs differed at 22,271 positions. A direct operator comparison against the pinned CPU installation confirmed the cause. See [the numerical changes](../../../docs/encoder.md#cpu-floating-point-behavior).

[All samples](samples.csv) · [Medians](deltas.csv) · [Storage](databases.csv)

The following command should return 1 and name all three databases. It must reject damaged evidence separately with exit 2.

```sh
node benchmarks/qualification/check-pairs.cjs --large benchmarks/qualification/large-v2
```

## Earlier interrupted attempt

At [5b384c5](https://github.com/adewale/RoteFabrik/tree/5b384c5) the harness stopped before timing RoteFabrik. Two copies made with `cp -a` had different GNU find output. The [six completed reference processes](order-abort.csv) and [exit receipt](order-abort.json) are retained here. No pair was formed. Later direct directory reads found the same 10,000 Markdown names in the same order in both copies. We corrected our interpretation of this failure, generated both candidate directories in numeric order before starting any timers, and retained the strict manifest checks. The additional [directory check](../../scale/check-preview.cjs) uses a separate API and checks the reference list in the actual transcript.
