------------------------------ MODULE Attempt ------------------------------
EXTENDS Naturals

\* Two attempts for one geist are already admitted at one failure (cap two).
\* A valid result resets the streak. A timeout increments it. Distinct
\* attempts can commit in either order. The store serializes each write.
\* AtomicClaim closes the deadline when the host accepts a valid result.
\* The mutant keeps the timer armed until after the success write returns.
CONSTANT AtomicClaim
VARIABLES phase, armed, failures, writes

Ids == 1..2
vars == <<phase, armed, failures, writes>>

Init ==
    /\ phase = [i \in Ids |-> "running"]
    /\ armed = Ids
    /\ failures = 1
    /\ writes = [i \in Ids |-> 0]

ClaimResult(i) ==
    /\ phase[i] = "running"
    /\ phase' = [phase EXCEPT ![i] = "claimed"]
    /\ armed' = IF AtomicClaim THEN armed \ {i} ELSE armed
    /\ UNCHANGED <<failures, writes>>

CommitSuccess(i) ==
    /\ phase[i] = "claimed"
    /\ phase' = [phase EXCEPT ![i] = "returning"]
    /\ failures' = 0
    /\ writes' = [writes EXCEPT ![i] = @ + 1]
    /\ UNCHANGED armed

Return(i) ==
    /\ phase[i] = "returning"
    /\ phase' = [phase EXCEPT ![i] = "done"]
    /\ armed' = armed \ {i}
    /\ UNCHANGED <<failures, writes>>

Timeout(i) ==
    /\ i \in armed
    /\ armed' = armed \ {i}
    /\ phase' = [phase EXCEPT ![i] = "done"]
    /\ failures' = failures + 1
    /\ writes' = [writes EXCEPT ![i] = @ + 1]

Finished == \A i \in Ids : phase[i] = "done"
Next ==
    \/ \E i \in Ids : ClaimResult(i) \/ CommitSuccess(i) \/ Return(i) \/ Timeout(i)
    \/ Finished /\ UNCHANGED vars

Spec == Init /\ [][Next]_vars
TypeOK == /\ phase \in [Ids -> {"running", "claimed", "returning", "done"}]
          /\ armed \subseteq Ids /\ failures \in 0..3 /\ writes \in [Ids -> 0..2]
OneOutcome == \A i \in Ids : writes[i] <= 1
Complete == Finished => \A i \in Ids : writes[i] = 1
=============================================================================
