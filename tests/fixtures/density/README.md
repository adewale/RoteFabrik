# Link density boundary vault

This nine-file synthetic tree has four notes with one unresolved link, three dense notes linking repeatedly to the same hub, the hub itself, and one orphan. All inputs are UTF-8, LF terminated. Three of the four sparse notes must be sampled as a group. The remaining two slots are sampled without replacement. The dense rate of 6.25 tests decimal ties to even.

The ordered [prediction target](expected.json) transcribes the complete raw output of [GeistFabrik ca5ffd2](https://github.com/adewale/geist_fabrik/tree/ca5ffd26b09b4ad006852ac87ab82192a3d041ae) on a fresh **copy** of input. The reference commands were `gf init COPY` and `gf invoke COPY --date 2024-01-31 --no-filter --geist link_density_analyser`. Each heading supplies the geist ID, and the ordered wikilinks on its notes line supply the references. All other text is verbatim including newlines. The same run on Mara January produced no raw suggestions from this geist. See the [upstream licence](../GEISTFABRIK-LICENSE).

Run `tools/check-density` from the repository root. It executes the compiled Blood plugin against both immutable inputs with no database writes. Test the transactional host and persisted index separately using `tools/check-preview`.
