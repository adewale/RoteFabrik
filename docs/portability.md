# What runs outside the primary environment

## Native macOS on ARM

RF-306 built the CLI and three peers natively on an Apple M2 Ultra with macOS 27.0.1, Apple Clang 21 and Blood 0.0.30. The application source is unchanged from cd7da47. Only check scripts changed.

| Check | Result |
| --- | --- |
| `tools/check` | Passed. 190 VM tests, 249 native tests and 22 properties with 1,000 seeds each. One native test skipped because it needs the undistributed Mara v15 database. |
| [Platform checks](../benchmarks/portability/platforms.md) | Passed with a native ARM density peer. |
| [Semantic smoke test](../benchmarks/portability/platforms.md#semantic-smoke-test) | Passed. All 1,152 components had zero absolute error. |
| `check-encoder`, `check-search`, `check-clusters`, `check-semantic-geists`, `check-pipeline` | Passed. All 21 reference embeddings had zero absolute error. |

Two differences affect users and scripts.

- RoteFabrik refuses a vault reached through a symlink, including a symlinked parent. The default macOS temporary directory is below `/var`, a symlink to `/private/var`. Use `realpath "$(mktemp -d)"` for a scratch vault. The [README example](../README.md#try-it) needs the same change on macOS.
- `blood pkg fetch --frozen` fails with an empty package cache. Run `blood pkg fetch` once first. It left `package.lock` unchanged.

RF-307 still has to cover `tools/qualify`, full sessions, the live GeistFabrik comparison, the six corpus profiles, larger vaults, case-insensitive and Unicode filenames, and performance. Several of those scripts still use GNU-only options such as `sed -i`, `stat -c` and `realpath -e`. There is no macOS package.

## Follow-up at 5344ba5

The [new checks](../benchmarks/portability/abi-report.json) repeat the 45-ID registry, indexing, validation, statistics and suggestion cases below. Both the **static x86-64 musl** executable and the **AArch64 glibc executable under QEMU** passed. They used generic CPU targets and development builds. The external density peer ran on the x86-64 glibc host.

Each build also matched six ordered neighbours on three Mara notes. All 1,152 semantic components passed the pinned tolerance. The largest absolute error was 1.155 × 10⁻⁷. A second query used the stored vectors with the model path unavailable. Both builds returned identical query transcripts and stored vector bytes. The native x86-64 glibc candidate passed the same three-note check. See [reproduction steps](../benchmarks/portability/platforms.md#semantic-smoke-test).

This adds a small inference and cache check. Native ARM hardware, other operating systems, full recovery on both additional Linux targets and performance outside native x86-64 glibc remain open.

## Earlier checks at 69c1035

The [scale study](scale.md) uses the Linux x86-64 glibc release binaries.
The swarm checked two more Linux targets with the same application source
at [69c1035](https://github.com/adewale/RoteFabrik/tree/69c10352bbe88e2d2ba1c075a084ee3646d4d891).
These tests narrow two open questions about portability and plugins.

## Linux targets

| CLI target | How it ran | What passed |
| --- | --- | --- |
| x86-64 glibc | Native release | Original release checks, platform checks and the [independent peer test](../benchmarks/portability/README.md) |
| x86-64 musl | Static development build on the same Linux kernel | Platform checks |
| AArch64 glibc | Development binary under QEMU user mode on x86-64 | Platform checks |

The [platform checks](../benchmarks/portability/platforms.md) compare the 45
registry IDs, fresh and incremental indexing, validation, link and tag counts,
and specific suggestions on three small snapshots. They also check three
density suggestions on a 1,024-note input. The separate process in the
single-geist test is the original x86-64 plugin, including when the host CLI
runs under QEMU. The 1,024-note check exercises linked code.

There is no native ARM latency result here. Neither additional build went
through the full semantic, journal or crash matrix. Both use the same host
kernel. Windows still needs its own build and run. See the macOS results above. In particular,
test directory enumeration, symlinks in temporary paths, executable naming,
hard links, renames and directory durability on each target filesystem.

## Extension compatibility

A swarm member built a standalone Blood package from the published wire
contract. It imports no RoteFabrik code. One executable supplied three
alternative implementations. The test demonstrated a different suggestion,
an independently chosen hub, metadata-driven inclusion and abstention when
composing both providers. It also forced bad identities, a zero attempt ID,
protocol mismatches, invalid counts, duplicate ranks and disabled admission.

| Supported ID | Data provided by the CLI | Boundary |
| --- | --- | --- |
| `link_density_analyser` | Labels, counts, orphan status and seed | Only when selected alone. The projection only includes eligible notes of 50 words or more. |
| `words_1` | Eligible note bodies as a JSON array | One unsigned count per entry. The entire request must fit in a single frame. |
| `hubs_1` | Word and backlink counts | At most five distinct positions in the supplied array. |

The metadata peer succeeded with 4,194,304 serialized request bytes. At
4,194,305 the original CLI returned a generic Tracery failure. The revised CLI rejects the request before dispatch and reports the serialized byte count and limit. Both
in-process processing and the counts-only query still worked. A large vault
can cross this limit with fewer than 4 MiB of unescaped prose.
A chunked protocol would have to preserve ordering and atomic admission.

These are replaceable roles. The CLI rejected an unknown geist ID and a
mixed selection with an external suggestion peer. The [upstream extension
examples](https://github.com/adewale/geist_fabrik/tree/ca5ffd26b09b4ad006852ac87ab82192a3d041ae/examples)
use broader code, grammar, metadata and function APIs. No third-party author
supplied a real-world Blood plugin for this study. Arbitrary plugin support
would require an explicit discovery and registration design, compatible
schemas and contract tests for each supported capability. External programs
must be trusted. [RF/1](plugins.md) does not sandbox them.

### Adding a compiled role

Before extending the allowlist, define the role ID, minimum RF version,
request fields, reply schema, maximum serialized size and which eligible
records can leave the host. Reject a version or role mismatch before sending
note data. Include a successful independent peer, an intentional abstention
and a peer returning a different attempt ID. Test duplicate replies,
timeouts, restart, admission after failure, the two sides of each limit and
interaction with an excluded path. Only allow a mixed session once its
sampling and failure semantics are covered by a differential test.
