# Lexical observations and weekly populations

`rotefabrik.lexical.observe(root, day, policy)` refreshes the source index and reads the most recently published projection under the sync lease. Pass an explicit UTC calendar day in YYYY-MM-DD form. The caller receives path-ordered `current` documents and policy-specific `additions`. Both can feed `population(documents, end_day, weeks)`. Dates in the result are signed days since 1970-01-01. Unknown creation dates are set below 0001-01-01, so undated documents cannot enter dated cohorts. Dated headings take priority over a created field and an ISO date at the start of a filename. File modification time is never a writing date.

This is an opt-in library operation. Plain sync does not record observations. The source refresh and lexical update are two transactions. A crash in between can leave an older lexical snapshot until the next observation. The second transaction writes changed extraction rows, retired paths and the capture watermark together. Each opening acquires the same cooperative lease as sync. Another refresh in the gap can change which published index the observation sees. The baseline tracks successive successful observations, so it cannot see an intervening edit that was reverted before the next observation.

## State transitions

| Input | Current terms | Captured evidence |
|---|---|---|
| First observation | Baseline | Empty |
| Subsequent source addition | Extract | All positive terms |
| Changed body | Recompute counts | Positive frequency differences only |
| Unchanged body | Reuse counts | Retain and tighten next lower bound |
| Capture paused | Continue indexing | Retain existing events |
| Index disabled | Return empty | Retain events privately for live paths |
| Resume either mode | Rebaseline | Skip changes over the pause |
| Extraction policy change | Rebaseline under new key | Restore only matching policy history |
| Clock regression | Advance body baseline | Suppress event and retain latest bound |
| Deleted source | Remove rows | Drop all histories for missing paths |

A policy key covers extraction version, 1–3 word phrase limit, quote inclusion and deduplicated sorted exclusions. Both the physical source and virtual identity are checked before lexical extraction and reporting. Templates, managed files and the Geist journal are excluded. Exclusions are case-sensitive prefixes or whole-path patterns with `*` and `?`. Character classes are rejected before sync. Policies affect lexical output only. The sync index still contains source text, and historical evidence can become visible again if its former policy is restored. Use a trusted, private vault and database.

Each event is the union of additions to one path within a Monday-based UTC week. Its lower bound is the preceding confirmed observation and its upper bound is the latest positive edit. A cutoff before that upper bound hides the whole event. The evidence digest covers ordered count revisions independently of path. The sparse collector counts a body or history once per week, including for identical content at different paths. Empty bins have zero exposure. Each term has parallel sorted bin and count vectors. Candidate order follows first path and then lexical order within that document. RF-170 can consume those sufficient statistics directly.

## Evidence and remaining differences

Run `tools/check-lexical`. The native tests use real bsqlite through Blood's in-memory filesystem and reopen the database for each observation. The weekly union case adapts [this pinned GeistFabrik test](https://github.com/adewale/geist_fabrik/blob/ca5ffd26b09b4ad006852ac87ab82192a3d041ae/tests/unit/test_word_burst_integration.py#L270-L304). In that case soil gains aurora, then nebula. The event has four positive terms and is first visible on January 8. Other tests cover state transitions and compare 100 generated sparse populations with a dense scan. These are source-derived expectations and generated comparisons. No cross-engine run is implied.

Observations have day resolution. A compact text scanner covers ordinary prose, fenced and single-backtick code, links, quotes and simple URL boundaries. CommonMark, HTML, Unicode NFKC and full casefold compatibility remain incomplete. Treat exclusions on complete paths as the privacy boundary. Body markup is not a redaction mechanism. Sparse output uses memory proportional to selected document-term pairs, without the reference implementation's batch limit or persistent term IDs. The local store uses its own versioned extraction key and BLAKE3 digests. It does not open a GeistFabrik database.
