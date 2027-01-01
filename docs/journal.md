# Journal publication and recovery

`rotefabrik.journal.write(root, day, markdown, suggestions_json, force)` receives final Markdown and a matching serialized suggestion list from the trusted host. It returns the installed path. Only the CLI decides whether to write. Pass a canonical calendar day such as `2025-01-02`. An existing note requires explicit overwrite. The journal helper does not render, filter or validate the application-specific JSON schema.

## Protocol for one day

All cooperating writers and recovery calls hold the same exclusive lease in `_rotefabrik/` through cleanup. A second writer fails with `Busy` before opening the database or touching a pending operation. Do not remove the sentinel file by hand.

| Transition | Durable evidence |
|---|---|
| Prepare | A pending record contains the day, next generation, intended file digest, and optional previous Markdown with its digest. The backup and intent occupy one atomically replaced file. |
| Install | New files use a no-clobber hard link. Forced replacements recheck the earlier contents and use a durable sibling rename. |
| Commit | An immediate database transaction checks the previous generation and saves the next generation, digest and suggestion payload. Identical suggestions on two writes still have different generations. |
| Clean up | Close the database, remove the pending record, sync its directory and release the lease. |
| Recover | A matching committed generation keeps the file and removes the marker. If the database still records the previous generation and the file matches the installation, restore the backup or remove the newly created file. An already restored file needs only cleanup. |

Use `rotefabrik.journal.recover(root, day)` to reconcile a pending date before inspecting it. Writes do this automatically for the same date. A failed write can have committed. Reopen and inspect history before deciding whether to retry. On ambiguous state, invalid backup, or an edit differing from both snapshots before commit, recovery refuses to overwrite and retains the marker. After commit, a subsequent hand edit remains in place even if it differs from the generated digest.

## Reproduce the audit

`tools/check-journal` builds the [probe](../verification/journal_probe.blood) and uses an isolated temporary vault. A holds the lease after committing and closing the database. A second process must fail with the specific contention error while A’s intent survives. The script releases A at a file barrier. For each crash cut, a new B process exits with status 73 immediately after preparing, installing or committing. A separate observer reads the file, pending record and database, recovers twice and checks agreement. Only synthetic labels are emitted. The script checks the end state independently and submits each trace to [EveryState](../verification/models/Journal.tla). A separate edit case must remain in conflict on repeated recovery.

The trace abstracts the two versions as A and B. The pending record represents both pending ownership and backup in the model. The probe reports control stages directly from the writer checkpoints and annotates the transition after observing the expected process exit. Trace conformance covers these schedules, not every crash point. The edit case lies outside the model. This prototype assumes a trusted local filesystem with directory sync and hard links. It does not establish power-loss safety, protect against concurrent path substitution by an uncooperative process, or provide an atomic compare-and-swap against an editor racing the final rename. A crash inside hard-link installation can leave a linked temporary sibling requiring manual reconciliation. Markdown and serialized suggestions each have a 16 MiB input ceiling.
