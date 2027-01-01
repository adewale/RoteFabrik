---- MODULE Journal ----
\* Two forced writes to one date. Start just after A commits, with A's
\* cleanup still pending. Each version has distinct rows and file contents.
\* A lease extends mutual exclusion past the SQLite COMMIT when enabled.
CONSTANT HoldThroughCleanup
VARIABLES a, b, db, file, pending, backup
vars == <<a, b, db, file, pending, backup>>

Init == /\ a = "cleanup" /\ b = "idle"
        /\ db = "A" /\ file = "A"
        /\ pending = "A" /\ backup = "old"

\* These names are shared by all writers for this date.
CleanupA == /\ a = "cleanup"
            /\ a' = "done"
            /\ pending' = "none" /\ backup' = "none"
            /\ UNCHANGED <<b, db, file>>

\* B takes the write lock, reconciles any committed A record and stages
\* its own durable backup and intent. Uncommitted rows are invisible here.
PrepareB == /\ b = "idle"
            /\ (a = "done" \/ ~HoldThroughCleanup)
            /\ b' = "prepared"
            /\ pending' = "B" /\ backup' = file
            /\ UNCHANGED <<a, db, file>>

InstallB == /\ b = "prepared"
            /\ b' = "installed" /\ file' = "B"
            /\ UNCHANGED <<a, db, pending, backup>>

CommitB == /\ b = "installed"
           /\ b' = "committed" /\ db' = "B"
           /\ UNCHANGED <<a, file, pending, backup>>

CleanupB == /\ b = "committed"
            /\ b' = "done"
            /\ pending' = "none" /\ backup' = "none"
            /\ UNCHANGED <<a, db, file>>

CrashB == /\ b \in {"prepared", "installed", "committed"}
          /\ b' = "crashed"
          /\ UNCHANGED <<a, db, file, pending, backup>>

\* No pending record means the recovery scan has nothing to reconcile.
Recover == /\ b = "crashed"
           /\ file' = IF pending = "B" /\ db # "B" THEN backup ELSE file
           /\ b' = "recovered"
           /\ pending' = "none" /\ backup' = "none"
           /\ UNCHANGED <<a, db>>

Finished == /\ a = "done" /\ b \in {"done", "recovered"}
            /\ UNCHANGED vars

Next == CleanupA \/ PrepareB \/ InstallB \/ CommitB \/ CleanupB
        \/ CrashB \/ Recover \/ Finished
Spec == Init /\ [][Next]_vars
TypeOK == /\ a \in {"cleanup", "done"}
          /\ b \in {"idle", "prepared", "installed", "committed", "done", "crashed", "recovered"}
          /\ db \in {"A", "B"} /\ file \in {"A", "B"}
          /\ pending \in {"A", "B", "none"} /\ backup \in {"old", "A", "none"}
RecoveredAgreement == (b \in {"recovered", "done"}) => (db = file)
====
