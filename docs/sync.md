# Incremental vault index

Call `rotefabrik.sync.refresh(root)` with a scratch vault. The returned `Snapshot.notes` is sorted by note path. `changed`, `removed` and `unchanged` count physical Markdown files, so one edited journal can create many virtual notes. A rename counts as a removal plus an addition. `refresh_with_dates(root, false)` indexes each physical file as one note.

## How a refresh works

1. Require a real directory and reject symbolic links at the root, its ancestors and the managed directory. The host creates `_rotefabrik/` if absent. Database files and sidecars must be regular files without multiple hard links.
2. Acquire an exclusive sibling lease at `_rotefabrik/.sync.lock` and hold it through store close. Contenders receive `WouldBlock`. Read the stored source fingerprints and discover Markdown via the [parser](../src/vault/notes_files.blood). Bounded reads refuse a symlink as their final component. Fingerprints combine a content checksum, the date splitting option and an explicit parser format version.
3. Parse only changed sources. For an unchanged source, restore each typed note from its native body and cached JSON metadata. Retain a source even if splitting produced zero entries. Changes to the parser or serialized fields require a fingerprint version change.
4. Check membership and observed bytes again before publishing. Reject an invalid read or detected edit without pruning or partially replacing the index. Under an immediate transaction, compare the source map against the original base. A competing database update aborts publication. Otherwise cascade deleted projections and commit all source changes together. Close the store before returning.

## Limits

An unchanged run still reads and checksums files twice to catch same-length edits, then decodes cached metadata. The second pass detects observed drift but cannot freeze an external editor. A changing vault can require another refresh. These checks assume a trusted local directory tree and do not guarantee confinement against concurrent path substitution. Source discovery skips symlinks. Read or parsing failures abort the batch in this prototype. Reconciliation of ineligible inputs, full configuration and lexical observation history need separate tests before migration. Replacing derived rows must not become a cascade into retained historical evidence.

## Verification

Run `tools/check-sync` on the pinned toolchain with dependencies already cached. Native tests use temporary files and an in-memory filesystem. They compare incremental snapshots against the independent clean directory walk and full parse after edits, an offline interval, rename, deletion, date-policy changes and reopen. The parser is shared by both paths. The external Mara comparison runs separately through `tools/check-notes`.

Fault cases include invalid UTF-8 after a pending deletion, duplicate projected identities, stale database snapshots and redirected managed paths. Each case exercises the transition from a committed base to either a new index or a rejected refresh. Rejection must leave the previous data intact.
