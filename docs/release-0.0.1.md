# Preparing RoteFabrik 0.0.1

**Proposed scope** — a Linux x86-64 command-line preview, built from source, with optional prebuilt binaries. No 0.0.1 release has been published. The [specification](project/SPEC.md) sets the compatibility and performance requirements. The [roadmap](project/ROADMAP.md) records what still needs hardware.

## Evidence already available

The [five-size study](../benchmarks/qualification/matrix-7e416fe/README.md) passed on `7e416fe` with Blood 0.0.30. A local test extracted the standard build into a read-only directory and ran it from a separate working directory. It passed the 45-generator diagnostic, explicit plugin tests, preview, write, replay and missing-asset checks. That executable needs x86-64-v3 and glibc 2.38. This was a test archive without release notices. Repeat the checks on the final artifact.

## Decide the scope and terms

- [ ] Choose a project license and confirm redistribution rights. [Third-party notices](README.md#attribution) apply to individual materials. They do not license the whole port. Review the [sort implementation](clusters.md), the compiled Blood runtime, SQLite, YAML and other linked code before distributing binaries.
- [ ] Set the supported CPU and libc requirements for each deliverable. Keep the guarded AVX-512 benchmark separate from claims about the default build. Record the minimum CPU features and highest required GLIBC symbol version in the release notes.
- [ ] Decide whether to ship a Linux-only preview or complete [RF-266 and RF-270](project/ROADMAP.md) first. Native ARM, additional operating systems and recovery on those hosts are open. Emulation and testing three [plugin contracts](extensions.md) give narrower evidence.

## Qualify the exact candidate

- [ ] Pin one clean commit. Record `0.0.1` in package metadata and the CLI version output, update release notes, build with Blood 0.0.30 and record the compiler, flags and SHA-256 digests. A source move can change a binary. Check hashes before reusing measurements.
- [ ] Set `RF_MODEL` and `RF_IMPORT_MARA_DB` to the [verified model](weights.md) and [closed v15 copy](../tests/fixtures/import/README.md). Run [tools/qualify](../tools/qualify), `tools/check-import`, `tools/check-features` and `tools/check-readme` locally. Verify the final release executable after any development builds.
- [ ] Check [live command parity](../benchmarks/qualification/features/README.md) against the pinned reference, then replay [all six upstream profiles](../benchmarks/corpora/README.md). Require every recorded contract to pass, including saved journals, migrations, plugin recovery, lexical history and numeric tolerances. Keep historical replays separate from fresh comparisons.
- [ ] Follow the [measurement protocol](../benchmarks/qualification/README.md) on an idle host. Run three pairs per size, including 10,000 notes. Confirm ordered outputs, generator accounting and database comparisons before using the numbers. Check every median against the [release gates](project/PLAN.md#release-checks). Publish the receipts, raw samples, memory and disk costs with the exact builds.

## Ship and verify

- [ ] For a binary release, put `rf`, `link_density_analyser`, `words_1`, `hubs_1` and `grammars/*.yaml` together with the license and notices. Do not bundle vaults, caches or MiniLM. Link to the [model setup](weights.md). Preserve executable permissions and produce archive checksums.
- [ ] Extract into a clean directory and run as an ordinary user from a different working directory. Test the [sample](../README.md#try-it), all 45 geists, an explicit plugin, journal write and replay against a disposable vault. Check that a missing grammar fails validation. Remove execute permission on a disposable copy of the density plugin and check that `rf test link_density_analyser VAULT` fails. Registry validation alone only checks for a nonempty file. Check that the source notes remain unchanged.
- [ ] Review the release notes, limitations and upgrade instructions. Publish tag `v0.0.1` on the verified commit and attach any tested artifacts and checksums. Retrieve the published files and repeat the smoke test. Link the release from the README.

For discoverability, the repository description could say “Generate daily questions and connections from an Obsidian vault, offline in Blood.” Suggested topics include `obsidian`, `markdown`, `personal-knowledge-management` and `blood-lang`. Keep setup instructions on the repository until there is a separate project homepage.
