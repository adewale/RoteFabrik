# Mac comparison

Apple M2 Ultra, macOS 27.0.1. GeistFabrik MPS and RoteFabrik 0.0.1 CPU.

Three pairs per size. Median seconds and peak process MiB. Index + first sums elapsed time and takes the larger peak within each pair.
One-minute load averages ranged from 6.77 to 17.15. GPU memory is excluded.

| Notes | Phase | GF time | RF time | GF/RF | GF CPU | RF CPU | GF MiB | RF MiB | Live rows matched (pairs) |
| ---: | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 4096 | Initialize | 6.586 | 0.652 | — | 6.50 | 0.54 | 383.2 | 43.3 | — |
| 4096 | First | 13.397 | 23.893 | — | 11.62 | 86.11 | 1309.9 | 471.0 | 3/3 |
| 4096 | Index + first | 19.983 | 24.545 | — | 18.12 | 86.65 | 1309.9 | 471.0 | 3/3 |
| 4096 | Repeat | 7.915 | 1.282 | — | 7.72 | 1.26 | 964.3 | 197.5 | 3/3 |
| 4096 | Unfiltered | 8.509 | 1.251 | — | 8.05 | 1.22 | 939.5 | 196.7 | 0/3 |
| 4096 | Filtered | 8.729 | 1.301 | — | 8.20 | 1.27 | 967.4 | 195.9 | 0/3 |
| 4096 | Graph | 4.263 | 0.880 | — | 4.23 | 0.82 | 436.5 | 139.5 | 3/3 |
| 10000 | Initialize | 12.652 | 1.465 | — | 11.68 | 1.32 | 394.0 | 84.2 | — |
| 10000 | First | 67.471 | 64.384 | — | 62.45 | 214.69 | 1256.0 | 752.8 | 3/3 |
| 10000 | Index + first | 82.459 | 66.261 | — | 75.22 | 216.22 | 1256.0 | 752.8 | 3/3 |
| 10000 | Repeat | 54.745 | 3.554 | — | 54.14 | 3.52 | 832.9 | 449.5 | 3/3 |
| 10000 | Unfiltered | 54.583 | 3.557 | — | 54.13 | 3.51 | 811.2 | 447.7 | 0/3 |
| 10000 | Filtered | 54.453 | 3.500 | — | 54.25 | 3.47 | 830.8 | 446.4 | 0/3 |
| 10000 | Graph | 5.907 | 2.075 | — | 5.84 | 2.03 | 537.6 | 299.7 | 3/3 |

Live rows or cluster groups differ. Timings for affected sizes are diagnostic only. Inspect audit.json for differences such as cluster_mirror.
