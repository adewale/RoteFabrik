# Mac comparison

Apple M2 Ultra, macOS 27.0.1. GeistFabrik MPS and RoteFabrik cpu.

Three pairs per size. Median seconds and peak process MiB. Index + first sums elapsed time and takes the larger peak within each pair.
One-minute load averages ranged from 7.63 to 14.05. GPU memory is excluded.

| Notes | Phase | GF time | RF time | GF/RF | GF CPU | RF CPU | GF MiB | RF MiB | Live rows matched (pairs) |
| ---: | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 4096 | Initialize | 6.257 | 0.644 | — | 6.22 | 0.52 | 381.4 | 47.0 | — |
| 4096 | First | 15.452 | 23.928 | — | 12.40 | 86.35 | 1311.4 | 484.7 | 3/3 |
| 4096 | Index + first | 21.872 | 24.573 | — | 18.71 | 86.88 | 1311.4 | 484.7 | 3/3 |
| 4096 | Repeat | 8.146 | 1.263 | — | 7.77 | 1.24 | 962.7 | 190.5 | 3/3 |
| 4096 | Unfiltered | 7.579 | 1.240 | — | 7.42 | 1.22 | 933.6 | 191.0 | 0/3 |
| 4096 | Filtered | 8.022 | 1.252 | — | 7.71 | 1.23 | 966.2 | 192.6 | 0/3 |
| 4096 | Graph | 4.097 | 0.993 | — | 4.06 | 0.79 | 437.1 | 137.0 | 3/3 |
| 10000 | Initialize | 12.578 | 1.456 | — | 11.26 | 1.33 | 395.0 | 87.0 | — |
| 10000 | First | 75.786 | 67.485 | — | 68.00 | 217.27 | 1259.2 | 760.0 | 3/3 |
| 10000 | Index + first | 88.867 | 68.942 | — | 79.60 | 218.60 | 1259.2 | 760.0 | 3/3 |
| 10000 | Repeat | 60.847 | 3.774 | — | 58.93 | 3.73 | 831.6 | 441.7 | 3/3 |
| 10000 | Unfiltered | 58.688 | 3.662 | — | 57.52 | 3.62 | 808.9 | 443.7 | 0/3 |
| 10000 | Filtered | 55.704 | 3.715 | — | 55.14 | 3.68 | 830.3 | 444.5 | 0/3 |
| 10000 | Graph | 5.828 | 2.070 | — | 5.78 | 2.03 | 538.5 | 284.1 | 3/3 |

Live rows or cluster groups differ. Timings for affected sizes are diagnostic only. Inspect audit.json for differences such as cluster_mirror.
