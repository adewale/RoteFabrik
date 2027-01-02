# What runs outside the primary environment

## Native ARM on macOS and Linux

Both runs used one Apple M2 Ultra and Blood 0.0.30. macOS 27.0.1 ran directly with Apple Clang 21. Linux ran in an ARM virtual machine under Docker, using Debian 13, glibc 2.41 and Clang 19.1.7. The builds are portable releases without AVX-512.

| Check | macOS ARM | Linux ARM |
| --- | --- | --- |
| `tools/qualify` | Passed. 190 VM tests, 250 native tests and 22 properties with 1,000 seeds each. Nothing skipped. | Passed with the same counts. |
| Recorded embeddings | Zero absolute error on all 21 | Passed |
| [Six corpus profiles](../benchmarks/corpora/README.md) | All 1,180 comparisons matched | Not run |
| `tools/check-scale-replay` at 128, 1,024, 4,096, 5,001 and 10,000 notes | All ordered rows matched | All ordered rows matched |
| `tools/check-feature-pair` and `tools/check-burst-pair` against GeistFabrik 5466be6 | Passed | Not run |

The [macOS archive report](../benchmarks/qualification/macos-arm64/README.md) covers the packaged build, clean macOS 15.0 and 15.6.1 virtual machines and a timing comparison. Linux ARM was not timed.

### What differs on a Mac

- **Symlinked vault paths.** RoteFabrik refuses a vault reached through a symlink, including a symlinked parent, and prints the real path to use. This applies on every system. The default macOS temporary directory is below `/var`, a symlink to `/private/var`. Use `realpath "$(mktemp -d)"` for a scratch vault. Apple's `mktemp -d` ignores `TMPDIR`.
- **Names that differ only in case or Unicode form.** A link resolves only if its characters match the file name exactly. `[[alpha]]` does not find `Alpha.md`, and a composed `é` does not find a decomposed one. GeistFabrik 5466be6 gave the same graph on the same files. A case-only rename is picked up on the next refresh.
- **Folder names that differ in case.** If `Geist Journal` and `geist journal` identify the same directory, the source build keeps saved sessions out of suggestions under either spelling. The same applies to `Templates/` and literal directories in configured exclusions. On a case-sensitive volume the two directories are distinct. Symlinks do not create aliases. Note identities keep their original spelling in the index. The [0.0.1 archive](release-0.0.1.md) and GeistFabrik 5466be6 predate this fix. With those versions use the exact names `geist journal` and `Templates`. See [GeistFabrik issue 102](https://github.com/adewale/geist_fabrik/issues/102).
- **Checksums.** Apple's `sha256sum --check` accepts an empty list. An emptied `SHA256SUMS` would pass on macOS and fail on Linux.

### Native APFS folder regression (RF-322)

The RF-315 folder fix passed on an Apple M2 Ultra running macOS 27.0.1
(build 26A434), with Blood 0.0.30 (`#76630ce8`). This was a native run, not
`MemFs` or a case-folding simulation. `hdiutil` created and mounted two disposable
128 MiB disk images without administrator privileges. `diskutil info -plist`
reported `FilesystemType=apfs` and `BusProtocol=Disk Image` for both:

| Mounted `FilesystemName` | Native identity check | Current discovery, graph, citation boundary and lexical results |
| --- | --- | --- |
| `APFS` | Each configured/stored spelling had the same device and inode: `geist journal` / `Geist Journal`, `Templates` / `templates`, `Work/Private` / `work/PRIVATE` | Eight source notes retained their listed spelling; five eligible notes. Saved sessions, templates and the configured private folder were excluded. |
| `Case-sensitive APFS` | All three spelling pairs existed as separate directories with different inodes | Eleven source notes; eight eligible. The exact configured directories were excluded, while the three differently cased siblings remained ordinary notes. |

The [Blood probe](../verification/folders_probe.blood) uses the real filesystem,
reader, exclusion expansion, graph, citation boundary and persisted lexical
observation APIs. The [runner](../tools/check-folders) compares exact ordered
paths against handwritten expectations. Ordinary `Idea.md`, `projects/Plan.md`,
`Geist Journal.md`, `templates.md` and `work/Privateer.md` are positive controls:
exclusion must not swallow similarly named files. Repeated observations and a
rerun after the legacy controls must agree. Every Markdown path and SHA-256
must remain unchanged. The runner detaches its images before deleting its own
temporary directory; a detach failure retains the directory for recovery.

The same probe built against pre-RF-315 commit
`7c59d9087385ff9ed6dc86ce5957c0c0efb0f5f2` failed the insensitive contract:
`Geist Journal/Saved.md`, `templates/Example.md` and `work/PRIVATE/Secret.md`
appeared in all three visible projections. That build uses an explicit no-op
adapter for the then-absent `folder_aliases` API, reproducing the old CLI's lack
of exclusion expansion; the reader, graph, boundary and lexical code are from
the old commit. Its case-sensitive positive control passed.

Separately, the unmodified published Mac 0.0.1 executable (source `377d849`,
archive SHA-256
`a4ccababda922672d33d379b38c0f6bc9325e679d134dba5c6d662193cc01c60`)
returned **eight eligible instead of five** from `init --exclude Work/Private/
--json` on the insensitive fixture. It correctly returned eight of eleven on
the sensitive fixture. Thus the negative control includes a real old CLI build,
not just the probe's adapter. The current check is focused API evidence, not a
new full CLI or release qualification.

Run the current check with locked dependencies already fetched:

```sh
BLOOD_OFFLINE=1 BLOOD_JOBS=2 tools/check-folders
```

To repeat the before/after controls, run from the repository root with
`RF_001` set to the absolute path of the unpacked published 0.0.1 Mac executable.
The optional CLI control also needs Node.js 24 on `PATH`. No model is needed.
All old-source edits below are confined to a disposable copy:

```sh
work=$(mktemp -d)
work=$(cd "$work" && pwd -P)
mkdir "$work/before"
git archive 7c59d9087385ff9ed6dc86ce5957c0c0efb0f5f2 | tar -x -C "$work/before"
cp verification/folders_probe.blood "$work/before/verification/"
cat > "$work/before/src/vault/folder_aliases.blood" <<'BLOOD'
namespace rotefabrik.notes
// The pre-fix CLI did not expand folder exclusions.
pub fn folder_aliases(root: str, prefixes: Vec<str>) -> Vec<str>
    needs { std.sys.Fs } fails { std.sys.IoError } { [] }
BLOOD
(cd "$work/before" && BLOOD_OFFLINE=1 BLOOD_JOBS=2 blood build --frozen \
    rotefabrik.folders_probe.main -o "$work/before-probe")
BLOOD_OFFLINE=1 BLOOD_JOBS=2 blood build --frozen \
    rotefabrik.folders_probe.main -o "$work/current-probe"
tools/check-folders "$work/current-probe" "$work/before-probe" "$RF_001"
rm -rf "$work"
```

This check deliberately does not cover alternate spellings of managed-state
directories or literal directory names containing wildcard characters. Those
scanner and pattern boundaries are separate from RF-315.

### Targets not fully tested

| Target | Status |
| --- | --- |
| Windows | Not built or run. Blood 0.0.30 calls its Windows support experimental. |
| macOS 26 | Not run. The archive passed on 15.0, 15.6.1 and 27.0.1. |
| macOS on Intel | Not built or run. Blood can only cross-compile for it. |
| Linux x86-64 with musl | Platform and small semantic checks only |
| Linux ARM with musl | Not built or run |
| Linux ARM with glibc | Qualified in a virtual machine on Apple hardware. The corpus profiles and live GeistFabrik comparisons were not run. |

The recovery checks stop processes at chosen points. They do not simulate power loss on any system.

### GeistFabrik on a Mac is not the recorded reference

GeistFabrik's own embeddings on this Mac differ from the recorded x86 values by up to 2.3 × 10⁻⁷, with its locked packages and with the recorded package versions. Its Mara `cluster_mirror` also finds clusters where the recorded run found none, even when given the recorded embeddings. [Tied distances](clusters.md#numerical-contract) are sorted differently there. Keep using the recorded x86 outputs as the reference for semantic results.

`tools/check-import` needs a v15 database containing the recorded Mara session. `tools/stage-mara-history` captures one on a Mac with GeistFabrik ca5ffd26. It turns off `cluster_mirror` in its scratch vault and then requires the five recorded texts. See the [import fixture](../tests/fixtures/import/README.md).

### Scripts that do not run on macOS

| Script | Needs |
| --- | --- |
| `tools/build --guarded`, `benchmarks/qualification/check-encoder-builds` | Linux on x86-64, because they exercise AVX-512. `tools/check-candidate` skips that comparison on a Mac. |
| `benchmarks/qualification/paired` and `test-paired` | `taskset` or `/proc`. `paired` also needs GNU `realpath` and `stat`. `test-paired` passed on Linux ARM. |
| `benchmarks/qualification/replay-scale` and `collect-large` | GNU `realpath` and `mv`. `replay-scale` also needs GNU `find` and the archived directory order, because it replays releases whose output depended on that order. |

`tools/measure` and `tools/scale-run` need GNU time. On macOS, install `gnu-time` with Homebrew. `benchmarks/corpora/terms/reopen` no longer uses GNU-only options, but has not been run on macOS because its 10,000-file corpus and reference database are not in the repository.

## Follow-up at 5344ba5

The [new checks](../benchmarks/portability/abi-report.json) repeat the 45-ID registry, indexing, validation, statistics and suggestion cases below. Both the **static x86-64 musl** executable and the **AArch64 glibc executable under QEMU** passed. They used generic CPU targets and development builds. The external density peer ran on the x86-64 glibc host.

Each build also matched six ordered neighbours on three Mara notes. All 1,152 semantic components passed the pinned tolerance. The largest absolute error was 1.155 × 10⁻⁷. A second query used the stored vectors with the model path unavailable. Both builds returned identical query transcripts and stored vector bytes. The native x86-64 glibc candidate passed the same three-note check. See [reproduction steps](../benchmarks/portability/platforms.md#semantic-smoke-test).

This adds a small inference and cache check. At that point native ARM hardware, other operating systems and full recovery on both additional Linux targets were open. The section above covers macOS and glibc Linux on ARM.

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
