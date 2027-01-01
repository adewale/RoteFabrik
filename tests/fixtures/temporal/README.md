# Mara temporal reference

This is the 2024-01-31 session from the [same independent GeistFabrik run](../embeddings/README.md) as the 21 semantic inputs. It used the fictional [Mara vault](../mara-01/input) covered by the [upstream notice](../GEISTFABRIK-LICENSE). The external Node SQLite reader projected these rows from the existing database.

```sql
SELECT n.path, substr(n.created,1,10) AS created, s.embedding
FROM session_embeddings s JOIN notes n ON n.path=s.note_path
JOIN sessions ss ON s.session_id=ss.session_id
WHERE ss.date='2024-01-31' ORDER BY n.path
```

Each digest is the lowercase SHA-256 of all 1,548 bytes in the corresponding BLOB, 387 little-endian binary32 values. The fixture preserves the creation day used by the reference. Journal.md had no declaration, so the capture's filesystem supplied 2027-01-01. Its negative age is intentional. The [native test](../../../src/search/semantic_tests.blood) uses these creation days and the independent 384-component semantic BLOBs to isolate calendar composition from model-level numerical variation. [SHA256SUMS](SHA256SUMS) covers the JSON file.
