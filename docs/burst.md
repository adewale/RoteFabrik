# Exact weekly burst paths and word-burst questions

The detector consumes the sparse weekly counts from [lexical observations](lexical.md). `rotefabrik.burst.detect(counts, exposure, options)` returns optional states per bin, an objective relative to the baseline, a reason and maximal elevated episodes. A week with no observations has no state. Gaps can occur inside an episode, whose boundaries refer to observed weeks. Scores are likelihood gains, not p-values.

## Numerical contract

- Validate individual counts from zero to 2^53, count ≤ exposure, multipliers for rising or declining grids in (1, 10^6], nonnegative gamma ≤ 10^6 and 1–16 total states. Sum counts and form the complete Bernoulli probability grid with Blood BigInt arithmetic. Preserve the exact binary64 inputs to both configuration fields.
- Divide each baseline probability by the candidate in exact arithmetic to form two emission coefficients. The penalty for each upward level is gamma times the log of the number of observed bins. Downward moves are free.
- Each coefficient is a natural logarithm of a positive rational. Reduce the range to [1,2] and bound the atanh series with fixed-point integers. The rounding and remainder bounds are documented in [the implementation](../src/geists/burst/burst_bounds.blood). Costs retain integer weights as well as outward intervals. When intervals overlap, cancel common factors to check exact ties, then increase precision if necessary. Comparisons preserve the smaller predecessor or terminal index on ties.
- The initial bound uses 192 binary places. The implementation fails with `Error.Precision` if comparisons or score rounding are unresolved at 3072 places. Returning an arbitrary winner on ambiguity would change the episode. The reference continues increasing precision without this ceiling.
- The recurrence is iterative with at most 16 × 16 predecessor choices per observed bin. Exact calculations have a higher constant cost than an optimistic float path. No claim of a faster detector follows from passing numerical checks.

## Search and persistence

`burst.search(population, config)` applies minimum document, bin and per-episode support. Rising support comes from the elevated episode. Declining support comes from the preceding comparison period. `burst.resume(root, population, config, column_budget)` adds a single durable checkpoint in the managed bsqlite database. Zero budget can read an existing result. Incomplete results expose progress only. The offset and accumulated episodes are committed together under the sync lease. A changed population, grid or threshold produces a different key and starts a new scan. A checksum mismatch also recomputes. The caller supplies an immutable population. The result belongs to that population even if another process has since refreshed the vault.

## Presentation

Use `burst.documents` on freshly parsed notes before applying filesystem fallback timestamps. Alternatively, supply either matching document stream from `lexical.observe`. `burst.suggest` samples eligible episodes, reconstructs support from source paths, validates every evidence link, and emits parallel arrays of suggestions and interval keys. Supply saved keys for prior sessions in `Presentation.prior`. It omits overlapping prior episodes. An unreadable or ambiguous hidden support rejects the entire question, including when that support is outside the three displayed links.

An exact baseline rate is rounded to three significant digits, with more digits when unequal rates would otherwise display identically. English grammatical words count toward the statistical model. The question filter removes expressions composed solely of those words and prefers specific phrases with the same evidence.

Only present-day passages are quoted, including for observations of past additions. Like [GeistFabrik's lexical excerpt](https://github.com/adewale/geist_fabrik/blob/ca5ffd26b09b4ad006852ac87ab82192a3d041ae/src/geistfabrik/lexical_index.py#L374-L394), the renderer uses the first exact word sequence and up to six surrounding words on each side. It preserves case and punctuation between the outer word boundaries. If that passage exceeds 160 Unicode scalars, it restarts at the match, trims up to 157 scalars from that point and appends an ellipsis. The index and excerpts share [word spans and markup limits](lexical.md#unicode-and-cached-observations).

## Reproduction

Run `tools/check-burst` offline. Fixed numerical cases adapt the [pinned independent detector tests](https://github.com/adewale/geist_fabrik/blob/ca5ffd26b09b4ad006852ac87ab82192a3d041ae/tests/unit/test_word_burst.py), including a one-ulp multiplier, very large counts, exact ties, declining disappearance and missing exposure. The generated oracle enumerates every path through short series using direct negative log likelihood. Additional tests exercise cache reopening, changed evidence, threshold failures, evidence keys and rendered questions grounded in synthetic documents. These are source-derived checks. End-to-end comparisons against recorded vaults remain separate.
