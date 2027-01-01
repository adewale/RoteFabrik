------------------------------- MODULE Shadow -------------------------------
\* A copied day has one imported value. One native commit shadows that
\* value without deleting the original. Either query can run first.
\* The first read pins the visible version for the entire transaction.
\* The mutant uses a fresh database view for each query.
CONSTANT OneSnapshot
VARIABLES visible, snapshot, queried, observed

Sources == {"native", "imported"}
vars == <<visible, snapshot, queried, observed>>

Init ==
    /\ visible = "imported"
    /\ snapshot = "none"
    /\ queried = {}
    /\ observed = {}

Publish ==
    /\ visible = "imported"
    /\ visible' = "native"
    /\ UNCHANGED <<snapshot, queried, observed>>

Read(source) ==
    /\ queried' = queried \cup {source}
    /\ snapshot' = IF queried = {} THEN visible ELSE snapshot
    /\ LET version == IF OneSnapshot /\ queried # {} THEN snapshot ELSE visible
       IN observed' = IF source = version THEN observed \cup {source} ELSE observed
    /\ UNCHANGED visible

ReadNative == "native" \notin queried /\ Read("native")
ReadImported == "imported" \notin queried /\ Read("imported")
Next ==
    \/ ReadNative
    \/ ReadImported
    \/ Publish
    \/ queried = Sources /\ visible = "native" /\ UNCHANGED vars

Spec == Init /\ [][Next]_vars
TypeOK == /\ visible \in Sources /\ snapshot \in Sources \cup {"none"}
          /\ queried \subseteq Sources /\ observed \subseteq queried
OneVersion == queried = Sources => observed \in {{"imported"}, {"native"}}
SnapshotAgreement == queried = Sources => observed = {snapshot}
=============================================================================
