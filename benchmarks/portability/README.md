# Standalone RF/1 test peer

From the RoteFabrik root, after [building the CLI](../../README.md#build), run the following with Blood 0.0.30, Bash, jq and GNU coreutils. No model or network connection is needed.

```sh
benchmarks/portability/check-peer
```

Alternatively pass an absolute path to a separate release build of `rf` with its adjacent `grammars/` directory. The script copies the standalone package and [its unit test](main_tests.blood) to a temporary directory, runs the native test, builds one executable with no RoteFabrik imports or shared SDK and uses scratch vaults. It checks host exit codes, JSON output, provider composition, error handling and source preservation.

This fixture implements three alternative behaviours for the existing [RF/1](../../docs/plugins.md) slots. The density projection supplies a seed and eligible note rows of at least 50 words. The example revisits a question from those labels, inspired by [GeistFabrik’s question query](https://github.com/adewale/geist_fabrik/blob/ca5ffd26b09b4ad006852ac87ab82192a3d041ae/examples/vault_functions/questions.py). The test metadata provider assigns a synthetic count to a catalogue entry. The test vault function prefers short, heavily linked notes. The peer intentionally emits invalid responses when the test sets `RF_TEST_FAULT`. Use only with synthetic inputs.

The metadata provider receives the whole eligible body array in one JSON frame. The final check fills the 4 MiB request exactly and then exceeds it by one byte. Both the built-in provider and the counts-only query work on the larger vault. Large inputs with escaped characters can exceed this bound at lower raw source sizes.

This tests independent implementations of the three existing contracts. The [upstream extension examples](https://github.com/adewale/geist_fabrik/tree/ca5ffd26b09b4ad006852ac87ab82192a3d041ae/examples) use APIs that the CLI does not load. A new geist ID, arbitrary custom metadata, custom grammar discovery and new named query functions would need additional host support.
