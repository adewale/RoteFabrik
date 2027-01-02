# Mac comparison

Apple M2 Ultra, macOS 27.0.1. GeistFabrik MPS and RoteFabrik metal.

Three pairs per size. Median seconds and peak process MiB. Index + first sums elapsed time and takes the larger peak within each pair.
One-minute load averages ranged from 5.03 to 13.40. GPU memory is excluded.

| Notes | Phase | GF time | RF time | GF/RF | GF CPU | RF CPU | GF MiB | RF MiB | Live rows matched (pairs) |
| ---: | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 4096 | Initialize | 6.724 | 0.653 | — | 6.65 | 0.54 | 382.6 | 46.6 | — |
| 4096 | First | 14.972 | 34.576 | — | 12.60 | 29.97 | 1310.9 | 472.5 | 3/3 |
| 4096 | Index + first | 22.140 | 35.407 | — | 19.25 | 30.65 | 1310.9 | 472.5 | 3/3 |
| 4096 | Repeat | 7.813 | 1.295 | — | 7.64 | 1.27 | 963.0 | 190.6 | 3/3 |
| 4096 | Unfiltered | 7.979 | 1.326 | — | 7.57 | 1.30 | 935.1 | 190.8 | 0/3 |
| 4096 | Filtered | 8.471 | 1.386 | — | 8.03 | 1.35 | 965.7 | 190.4 | 0/3 |
| 4096 | Graph | 4.334 | 0.924 | — | 4.27 | 0.88 | 437.2 | 136.1 | 3/3 |
| 10000 | Initialize | 11.331 | 1.469 | — | 11.27 | 1.35 | 396.6 | 86.2 | — |
| 10000 | First | 70.101 | 86.197 | — | 63.89 | 76.25 | 1254.0 | 754.5 | 3/3 |
| 10000 | Index + first | 81.640 | 87.677 | — | 75.16 | 77.61 | 1254.0 | 754.5 | 3/3 |
| 10000 | Repeat | 54.113 | 3.468 | — | 53.66 | 3.45 | 832.1 | 444.5 | 3/3 |
| 10000 | Unfiltered | 54.300 | 3.437 | — | 54.05 | 3.41 | 806.4 | 441.4 | 0/3 |
| 10000 | Filtered | 54.099 | 3.463 | — | 54.06 | 3.43 | 829.3 | 445.6 | 0/3 |
| 10000 | Graph | 5.907 | 1.949 | — | 5.86 | 1.91 | 538.2 | 285.9 | 3/3 |

Live rows or cluster groups differ. Timings for affected sizes are diagnostic only. Inspect audit.json for differences such as cluster_mirror.
