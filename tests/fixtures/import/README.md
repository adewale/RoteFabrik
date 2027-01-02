# Mara session history

The expected texts are the five suggestions recorded by the external GeistFabrik oracle for the synthetic [Mara vault](../mara-01) on 2024-01-31. The source was adewale/geist_fabrik at ca5ffd26b09b4ad006852ac87ab82192a3d041ae using a default write. This fixture preserves text in session block order and omits notes because the v15 session_suggestions table does not retain a structured note list.

The tested source snapshot's SHA-256 was `18ee432a9d757be4d64d879fc62e3ebae71faa5121ff7d36c6f8704e37d51c12`. The database is not distributed. Another capture may differ in timestamps and file digest while preserving the same ordered suggestions. A [capture made on a Mac](../../../docs/portability.md#geistfabrik-on-a-mac-is-not-the-recorded-reference) needs one setting changed. Set `RF_IMPORT_MARA_DB` to the absolute path of the detached file when running `tools/check-import`.

The other tests generate synthetic v15 history tables directly in Blood. They intentionally relax primary keys in the source to verify rejection of duplicate days and duplicate blocks without relying on SQLite constraints.
