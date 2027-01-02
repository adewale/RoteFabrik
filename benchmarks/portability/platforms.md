# Linux CLI portability checks

These checks exercise file discovery, the embedded database, raw suggestions and subprocess handling across Linux ABIs. Use a trusted executable and peer. Run from the repository root with Bash, jq, awk, GNU coreutils and diff. The test runs on temporary copies. It never needs a model or a reference installation.

Using application sources from [69c1035](https://github.com/adewale/RoteFabrik/tree/69c10352bbe88e2d2ba1c075a084ee3646d4d891), we checked a native x86-64 glibc release binary, a static x86-64 musl development binary and a Linux AArch64 glibc development binary under QEMU user mode on x86-64. All three matched all 45 registry IDs in order. Initial indexing, fresh-parse validation and unchanged refreshes matched the expected counts across three copied vaults. Markdown contents stayed unchanged.

| Vault | Notes | Links | Graph edges | Linked suggestions | Standalone density suggestions |
| --- | ---: | ---: | ---: | ---: | ---: |
| Density | 9 | 16 | 3 | 3 | 3 |
| Kepano | 10 | 44 | 7 | 1 | 1 |
| Mara | 21 | 18 | 18 | 1 | 0 |

The linked run requests `link_density_analyser,claim_harvester`. It compares the complete ordered JSON array with the density expectations for [Density](../../tests/fixtures/density/README.md) and [Kepano](../../tests/fixtures/kepano/README.md), plus the claim rows in the [captured sessions](../../tests/fixtures/invocations/README.md). Mara has only a claim and the other two vaults have only density suggestions. The independent single-geist run checks the standalone [RF/1](../../docs/plugins.md) density executable, including Mara's abstention. Those four nonempty rows repeat the linked density checks. The plugin in these runs is an x86-64 host process, even when the CLI runs under QEMU.

All three builds also matched the three density suggestions on a [generated vault](../../tools/scale-vault) containing 1,024 notes. This test uses a fresh vault, no filters and the session date 2026-01-31. Requesting density first and the claim harvester second exercises linked density on the target CPU. The [three expected density rows](density-1024.txt) come from the independent, single-geist GeistFabrik [ca5ffd26](https://github.com/adewale/geist_fabrik/tree/ca5ffd26b09b4ad006852ac87ab82192a3d041ae) run on the same generated contents. The [capture parser](../scale/rows.cjs) checked the reference execution summary and extracted each heading, paragraph and citation line. The comparison preserves headings, prose, ordered note references and row order. It excludes claim rows on this larger sample. It checks all 1,024 original file hashes again after preview.

## Native smoke test

Build the release CLI and peers using the [project instructions](../../README.md#build). Keep the toolchain, dependencies and executables outside any vault.

```sh
benchmarks/portability/check "$PWD/build/rf" "$PWD/build/link_density_analyser"
```

## AArch64 GNU/Linux under QEMU

The recorded run used Blood 0.0.29, Clang 19, LLD 19 and QEMU user 10.0.13. For a new run use the pinned Blood 0.0.30 toolchain and Clang 19. The test used a Debian 13 x86-64 host with a Debian AArch64 glibc 2.41 sysroot. Obtain the following packages from a checked Debian archive. Extract them to the **same directory outside the checkout** with `dpkg-deb -x FILE "$ARM_SYSROOT"`. No binfmt registration or system-wide installation is needed.

- `libc6-arm64-cross` and `libc6-dev-arm64-cross` (2.41-11cross1)
- `linux-libc-dev-arm64-cross` (6.12.38-1cross1)
- `libgcc-14-dev-arm64-cross` and `libgcc-s1-arm64-cross` (14.2.0-19cross1)
- `lld-19` (19.1.7) and `qemu-user` (10.0.13)

The [Clang wrapper](clang) expects this directory layout. Set `HOST_CLANG` to the absolute path of Clang 19 if needed. Keep the x86-64 peer from the native build above.

```sh
export BLOOD_OFFLINE=1 BLOOD_CPU=generic
export ARM_SYSROOT=/absolute/path/to/debian-cross-root
export PATH="$ARM_SYSROOT/usr/lib/llvm-19/bin:$PATH"
export BLOOD_CC="$PWD/benchmarks/portability/clang"
out=$(mktemp -d)
cp -R grammars "$out/"
blood build --dev --target linux-arm64 --frozen rotefabrik.cli.main -o "$out/rf"
file "$out/rf"
benchmarks/portability/check "$out/rf" "$PWD/build/link_density_analyser" \
    "$ARM_SYSROOT/usr/bin/qemu-aarch64" -L "$ARM_SYSROOT/usr/aarch64-linux-gnu"
```

## Linux x86-64 with musl

Use a new shell for this build, with Blood and Clang configured as for the native build. The test used Debian `musl` and `musl-dev` 1.2.5-3.1~deb13u1. Extract both packages under `DEBIAN_ROOT` outside the checkout. Point Blood at a scratch sysroot containing the resulting headers and libraries.

```sh
export BLOOD_OFFLINE=1 BLOOD_CPU=generic
export DEBIAN_ROOT=/absolute/path/to/debian-musl-root
out=$(mktemp -d)
mkdir -p "$out/sysroot/usr"
for part in include lib; do
    ln -s "$DEBIAN_ROOT/usr/$part/x86_64-linux-musl" "$out/sysroot/$part"
    ln -s "$DEBIAN_ROOT/usr/$part/x86_64-linux-musl" "$out/sysroot/usr/$part"
done
export BLOOD_MUSL_SYSROOT="$out/sysroot"
cp -R grammars "$out/"
blood build --dev --target x86_64-unknown-linux-musl --frozen rotefabrik.cli.main -o "$out/rf"
file "$out/rf"
benchmarks/portability/check "$out/rf" "$PWD/build/link_density_analyser"
```

## Limits

See the [Blood build targets](https://github.com/anomalyco/blood/blob/v0.0.30/docs/targets.md) for other toolchain arrangements. User-mode emulation uses the Linux host kernel. This exercise establishes a narrow functional result. These emulated runs did not cover native ARM. See the later [native ARM results](../../docs/portability.md#native-arm-on-macos-and-linux). ARM timing remains unmeasured.

## Semantic smoke test

We repeated the matrix and added [semantic checks](semantic-smoke) at [5344ba5](https://github.com/adewale/RoteFabrik/tree/5344ba5). The [report](abi-report.json) records the two executable digests, host peer, fixture identities, accuracy, transcript hashes and vector hashes. The test requires Node with node:sqlite and the pinned local MiniLM files. From the project root, provide the matching executable and a new directory for each run.

```sh
export RF_MODEL=/absolute/path/to/all-MiniLM-L6-v2
benchmarks/portability/semantic-smoke "$MUSL_CLI" /tmp/rf-musl-test
benchmarks/portability/semantic-smoke "$ARM_CLI" /tmp/rf-arm-test \
    "$ARM_SYSROOT/usr/bin/qemu-aarch64" -L "$ARM_SYSROOT/usr/aarch64-linux-gnu"
```

The first call populates the cache. The test then points the model path to a nonexistent directory and repeats the same query, followed by two additional queries. It compares six scores and their order with GeistFabrik's recorded embeddings. It checks every component against the reference, using the [encoder thresholds](../../docs/encoder.md#evidence). Never compare emulator latency with native latency.
