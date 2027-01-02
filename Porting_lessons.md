# Porting lessons for teams using AI agents

We ported [GeistFabrik](https://github.com/adewale/geist_fabrik/tree/ca5ffd26b09b4ad006852ac87ab82192a3d041ae), a Python application that suggests connections between notes, to Blood. In our [first full run on 10,000 notes](benchmarks/qualification/large-v2/README.md), **every suggestion matched and the port was wrong**. Two notes lost their cluster assignments. The next session could have started from different history.

Before assigning implementation work, ask one agent to answer **“What could the port get wrong while still passing this test?”** Turn each credible answer into a check. Keep the original runnable so a reviewer can reproduce the answer independently.

| If you're about to… | Start here |
| --- | --- |
| Divide the work | [Inventory the original](#1-collect-the-evidence-before-assigning-components), [freeze the reference](#2-freeze-an-independent-reference) and [assign independent roles](#3-give-the-swarm-independent-jobs) |
| Replace or extract a library | [Trace its callers](#account-for-what-each-dependency-does) and [rehearse the change](#rehearse-replacing-one-dependency) |
| Test a working port | [Exercise boundaries and sequences](#4-test-boundaries-and-sequences) and [replay real histories](#5-replay-real-histories) |
| Investigate a near match | [Trace the first changed decision](#6-track-numerical-errors-to-decisions) |
| Publish a speedup | [Compare equivalent work](#7-benchmark-equivalent-work), [test the benchmark](#8-test-the-benchmark) and [scope the claim](#9-decide-what-can-ship) |

## 1. Collect the evidence before assigning components

Ask a researcher to work from a pinned source checkout.

> Find every public entry point, test suite, benchmark, generated corpus, historical regression and migration example. Search release notes, scripts and archived results as well as test directories. For each one, record how to run it, the inputs, whether it uses real dependencies or substitutes, and exactly what it can establish. Flag tests whose inputs are missing.

Start with these searches and inspect the results. Follow any links to data outside the repository.

```sh
git rev-parse HEAD
git ls-files | grep -Ei 'fixture|bench|corpus|test|example|migrat|regression'
git grep -inE 'snapshot|stress|replay|baseline|timeout|skip|large' -- '*.md'
git log --oneline --grep='regression' -i
```

Keep a table with a row per contract. Record exclusions before measuring. A missing input leaves its row open.

| Contract | Independent evidence | Acceptance | Owner |
| --- | --- | --- | --- |
| Import a saved session | Closed source database with a recorded digest | Same ordered rows, unchanged source, idempotent retry | Storage |
| Preview after an edit | Two snapshots and the previous session | Same suggestions, evidence and subsequent replay | History |
| Failed lookup | Valid history followed by an invalid target | Stable history and the expected error category | CLI |

### Account for what each dependency does

Inventory operations, including the ones the original language gives you for free. A package count hides both the work you took on and the features you left out. For instance, the initial port kept the trained model and vocabulary and implemented CPU inference in Blood. The later [experimental Metal path](docs/encoder.md#experimental-apple-gpu-projections) offloads six dense projections per layer, not the whole pipeline. Calling either stage “replaced PyTorch” would tell a future maintainer very little. Update this inventory when scope changes; do not leave an early exclusion looking like a current limitation.

Give a reader this assignment before anyone moves a file.

> Trace one operation from a user command to its implementation. Find every other caller, including tests, build scripts and recovery paths. Which callers use different defaults? What state survives a restart? Show one input that would expose a bad replacement. Name the license or notice that must travel with the code.

Record each operation as retained, replaced, reimplemented or unsupported. Keep the [implementation map](docs/dependencies.md) beside the code. These are the kinds of answers we needed.

| Assumption | What tracing the code revealed | Check before moving it |
| --- | --- | --- |
| Replacing the storage package switches databases | The [importer](src/history/import.blood) also opens the database directly and creates its own table. The target engine rejected a trigger in the source schema. | Try the real schema early. Test a [closed-copy import](docs/import.md), an identical retry and a conflicting day. Verify the source bytes. |
| A passing recovery test covers the user command | The [disk probe](verification/lexical_probe.blood) tests resumable word-burst detection. The [generator](src/geists/burst/burst_geist.blood) calls the full search directly. | Label each result with its entry point. Show the path from the CLI before claiming a user can resume interrupted work. |
| Moving the encoder only changes imports | The [compiler wrapper](tools/cc-avx512) and [instruction checks](tools/avx512.awk) match generated symbol names. A namespace change can break the accelerated build. | Search for the old name in build scripts. Run [the layout controls](tools/test-avx512) and verify the instructions in the resulting executable. |
| A plugin SDK proves compatibility | Loading a Python module and talking to a [compiled peer](docs/plugins.md) have different contracts. | Build a peer independently of the SDK. Try a malformed reply, timeout and retry. List which extensions require a rewrite. |

### Rehearse replacing one dependency

Pick a small operation with a known answer. Give one agent the implementation, one the original fixture and one a deliberate mistake to inject. Keep the application’s policy in the caller.

Our sampler illustrates why. A generator asking for all available items still draws a random permutation. Final selection keeps the input order when everything fits. When it needs a subset, final selection starts a fresh stream. Reusing the generator’s stream could return five perfectly valid suggestions in the wrong order.

Try this example from the repository root with jq and the [pinned Blood toolchain](README.md#build). The jq check prints `true` if the [recorded session](tests/fixtures/mara-01/expected.json) selected the expected five zero-based positions from 25 results. The [sampler tests](src/session/rng_tests.blood) then check the port’s selection for that date.

```sh
set -eu
jq -e '
  .filtered as $rows
  | ($rows | length) == 25 and
    ([.selected[] as $s | $rows | index($s)] == [3, 5, 12, 14, 0])
' tests/fixtures/mara-01/expected.json
blood test --frozen --engine vm --skip-tag native src/session/rng_tests.blood
```

Swap the first two selected rows in a disposable copy. The count and membership still agree, but the position check must fail. If you extract the sampler, move the bit-stream tests with it. Keep the dated session example in the application because it also tests how a date becomes a seed.

For a stateful replacement, give the old and new implementations separate copies of the same data. Compare a fresh run, a warm repeat, one edit and a restart with data written by the old binary. A warm hit may skip the new code entirely. Verify which implementation ran and [which cache keys](docs/dependencies.md#persistent-keys) need a new version. Test rollback on a copy before letting the new writer touch user data.

## 2. Freeze an independent reference

Record the source revision, actual executable, **installed** dependency versions, lockfile, model hashes, locale, time zone, file order, timestamps, initial database, seed, thread limits and CPU quota. For a launcher, check which checkout it imports.

Ask each coding agent to read the guidance shipped with the installed toolchain and report which instructions affected the work. Our [task log](docs/project/LOG.md) records the earlier Blood 0.0.29 skill and the [workspace](workspace.blood) pins 0.0.30 for the release candidate. Recheck the guidance after an upgrade, even if the dependency names stay the same.

Our earlier Linux [reference installation](benchmarks/qualification/large/reference-packages.txt) used CPU PyTorch 2.16.0, scikit-learn 1.10.0 and NumPy 2.6.0. Its [lockfile](https://github.com/adewale/geist_fabrik/blob/ca5ffd26b09b4ad006852ac87ab82192a3d041ae/uv.lock) specified 2.9.0, 1.7.2 and 2.3.4 respectively. We kept the installed baseline for continuity. If users deploy the locked versions, run that configuration separately and label both results.

Run the original on disposable copies. Capture the exit status, per-component outcomes, ordered output, writes and the next operation. Keep raw captures outside the project if they contain personal data. Commit safe fixtures, hashes, provenance and reproduction instructions. Make the comparison fail deliberately once by mutating a known answer.

- Preserve order, duplicates, errors, timeouts and empty results. A component that failed and one that deliberately abstained can both produce an empty list.
- Compare logical state by stable keys when storage formats differ. Include counters, retained history, caches that affect answers and the next day's behaviour.
- Separate matching the reference from protecting users. If both engines lose history, write a safety regression and document any deliberate departure.
- Give every dependency replacement a small contract test. Try quoted and unquoted YAML `On`, equal similarity scores, differing directory enumeration, Unicode punctuation and a seed shared across generators. Capture these from the actual reference.

Our initial [112 matching rows](docs/comparison.md#compatibility) came from eight small comparisons. The [larger study](docs/scale.md#output-and-stored-state) matched 201 of 214 unfiltered rows. All 5,926 semantic vectors passed tolerance, yet only 71 of 99 reference groups at 4,096 notes matched on both members and label. Assert the discrete decision after each numerical tolerance check.

### Verify the fixture that each agent actually opened

Two databases on the test host contained the same session date. One held zero saved suggestions. The other held the five rows required by our migration test. A run using the first file failed correctly.

Have the coordinator record the digest, schema, session IDs, row counts and generating command in the work assignment. Ask the runner to return those values with the result. When a database can be regenerated with different physical bytes, check the ordered logical rows against the oracle. For an upgrade, create state using a real earlier binary, switch binaries in place and check both the new result and the untouched prior day. See the [cross-build and upgrade test](benchmarks/qualification/check-encoder-builds).

## 3. Give the swarm independent jobs

A small team can rotate roles. One coordinator owns shared interfaces, the [dependency graph](docs/project/ROADMAP.md) and [task log](docs/project/LOG.md). One agent captures expectations, one implements, and one tries to disprove the result. Keep reference answers outside the implementer's write scope.

Copy this assignment into each worker's context.

```text
Task ID and prerequisite commits
Pinned reference, base commit, branch and isolated worktree
Owned files, interfaces and forbidden changes
Production callers, build hooks, persistent keys and notices to preserve
Versioned toolchain and guidance to read
Smallest failing example and expected result from the reference
Commands to run, including one negative control
Return the commit, tests, failed seeds, evidence paths and remaining risks
Check in at the first green example or in 30 minutes
```

Use one writer per file. Commit the reproducer, repair and broader tests in reviewable steps. Review an immutable commit, merge one change at a time and repeat the checks on the combined tree. Reopen downstream work when a prerequisite regresses. Never let an agent remove a failing case or change a tolerance to get a green dashboard.

For a review, give the agent a falsifiable claim and the files needed to challenge it. Withhold the implementer's diagnosis until the reviewer has a reproducer. One useful assignment was to find a wrong answer that survived our existing checks.

> Starting from this commit and the retained reference data, change one fact in a disposable copy so the claimed result becomes false. Does the verifier still pass? Return the smallest mutation, expected and actual exit codes, and the command to replay it. Leave the reference and implementation untouched.

### Assign verification capabilities, not just titles

A read-only reviewer could inspect our cleanup script but could not execute Git ancestry checks or extract and hash its backups. We needed a separate verifier with command access. Record whether a conclusion comes from code inspection, supplied artifacts or independently executed checks. Give execution responsibility to someone who can actually run the acceptance commands; a static approval is not a runtime pass.

Retire worktrees as carefully as workers. A clean Git status hid ignored build outputs. Before removing merged branches and worktrees, inventory those files, preserve required artifacts outside Git and verify the backups. Check that each branch has zero unique commits and that the remote ref still has the reviewed SHA before deleting it. Preserve release tags and raw evidence. Without a pre-cleanup hash inventory, report retained-file existence and the cleanup's exclusions, not an invented before/after byte comparison.

## 4. Test boundaries and sequences

For each integer threshold **T**, test T−1, T and T+1. Then combine limits. In a vault of 404 notes, 101 notes created on the same day met the 25% selection rule but exceeded a 100-citation limit. Check that unrelated generators still return their results.

Test the original against the same expectation. Both implementations once failed that 101-note case. [The live test](tools/check-burst-pair) now requires a true count of 101 and exactly 100 ordered citations. At 102, both must abstain without a plugin failure. A shared defect can score 100% on a comparison that asks only whether the two programs agree.

For recovery, run two writes with identical rows and different file contents. Put a hand edit in the journal before the second write. Kill the writer either side of commit and recover twice. If the committed state is inferred from the suggestion rows, both outcomes look identical. The [journal tests](tools/check-journal) check which bytes survive. For deadlines, stall the host after accepting a result and check both the persistent status and the event log. See the [reproduced interleavings](docs/audits.md).

### Test exceptions at the same boundaries as crashes

Our earlier recipe missed a case. Killing a writer skips its exception handlers. An interruption that unwinds the stack can run cleanup code, including code that removes the only backup.

We reproduced this in [GeistFabrik 5466be6](https://github.com/adewale/geist_fabrik/blob/5466be6e710a17036e8c592317b383c2b4fb9643/src/geistfabrik/journal_writer.py#L591-L655). On a disposable vault, let the real install operation publish the file, then raise before the wrapper returns control to the writer. The caller has not set its replacement flag. The database rolled back, but the new Markdown remained and the recovery files disappeared. A forced rewrite lost a handwritten annotation even when the old and new suggestion rows were identical. Four interruptions before publication preserved the old state. All six injected post-publication cases reproduced the defect, including a temporary-unlink error after link creation.

Give one agent the job of failing **before** each side effect and another the job of failing **after** the effect but before the call returns. Run both a hard exit and a caught exception at each boundary. Reopen from a fresh process and check the bytes, database generation, pending record and backup. Repeat recovery. For an unknown file version, preserve the evidence and report a conflict. A generation number alone cannot tell you whether a file became visible. [RoteFabrik’s recovery rules](docs/journal.md) include the case that still needs manual intervention.

### Exercise the same component twice

[Siren’s porting guide](https://github.com/adewale/siren/blob/main/Porting_lessons.md) describes an empty diagram that passed verification. Apply its test to each feature. Make one plausible mistake on purpose. Run the command you intend to publish. If it still passes, fix the comparison before adding examples.

We had executed all 45 geists on large vaults. We had never asked the same grammar to run twice in one invocation. This four-step exercise exposed two bugs.

1. Use `tools/stage-sample density "$vault"` with a fresh path to copy [the nine notes](tests/fixtures/density/input) and set their modification time to noon UTC on January 31, 2024. Set `TZ=UTC`. Configure only `what_if` and leave the other IDs unspecified.
2. Run `invoke "$vault" --date 2024-01-31 --no-filter --geists what_if,contradictor`, reverse the list, then try `what_if,contradictor,what_if` on a fresh copy.
3. Check both the text and the ordered references. The last run should mention Fir, Gum and Dogwood in the three `what_if` prompts. Our port chose Birch, Cedar and Alder.
4. Track the lifetime of each piece of state. Preserving the grammar's random stream fixed the wording. Two notes still differed because the port resampled its note pool. Keeping the first pool for that grammar fixed the remaining mismatches.

We had treated a seed and execution order as sufficient for replay. Record which objects survive a call and which reset. In this case each call has a fresh expansion budget, each grammar keeps a random stream and a sampled pool, and the final display keeps only the last group for each ID. [The executable regression](tools/check-features) tests the resulting text.

### Test the off switch and the way back

Run a successful operation, turn it off, change its inputs, restart and turn it back on. Compare what the next process reads. A disabled `word_burst` generated nothing yet still recorded edits. With all generators disabled the port could replace a saved journal with an empty session. With a supplied model the vault still needs its vector snapshot. Check each side effect separately.

Test a failure threshold with a broken peer, a second failure during a diagnostic, an ordinary retry, a successful diagnostic and another ordinary retry. [The host test](tools/check-host) checks settlement. [The CLI test](tools/check-features) verifies that users can actually reach the recovery path.

### Treat discovery order as an input

Directory order can affect seeded output. It can also fool the reviewer. Our first 10,000-note attempt stopped because the two GNU `find` lists differed at 6,566 positions. Direct directory reads matched on all 10,000 names. The ten references in a date-based suggestion followed that raw sequence. The manifest tool had introduced a difference the application never saw.

The corrected programs now order same-day notes by full path. [A nested fixture](tools/check-nested) reverses creation order and uses basenames that would sort differently. This makes the ordering rule explicit and lets us remove filesystem-specific staging.

Record names and times before each invocation and hash content separately. Identify the enumeration API the application uses. Cross-check its order against a user-visible result. Our [audited workload](tools/scale-run) generates both copies in numeric order and checks both manifests before timing. The [independent preview verifier](benchmarks/scale/check-preview.cjs) reads the retained directories with `opendir` and checks the complete ordered citation list for the selected date against the source files.

A flat directory with 10,000 files never exercises recursion. A [six-note fixture](tools/check-nested) with two siblings, children and grandchildren exposed a real traversal bug. Our port descended into the first sibling before visiting the second. That changed the citation order. Pair each large test with a tiny example whose **shape** forces a different path.

### Test filesystem identity, not a case-folding imitation

On case-insensitive APFS, `Geist Journal` and `geist journal` identified the same directory; on case-sensitive APFS, both could exist with different inodes. Lowercasing all paths would hide distinct notes on the second volume. Our [native regression](docs/portability.md#native-apfs-folder-regression-rf-322) used actual mounted volumes, checked device/inode identity and kept the original spelling in stored note identities. The insensitive fixture had five eligible notes out of eight; the sensitive fixture had eight out of eleven, including the differently cased siblings.

Run the old and new implementations on both filesystems. The old released CLI admitted eight instead of five notes on the insensitive fixture. Check similarly named ordinary files, repeat reads and source hashes as well as exclusions. Inject a failing probe to test image-detach and scratch cleanup. Name the boundary: these checks do not establish managed-state aliases or wildcard-directory behaviour. The [actual archive qualification](docs/release-0.0.2.md) separately exercised the packaged CLI.

### Generate histories and shrink failures

Generate sequences as well as individual inputs. Try this loop.

```text
for each seed:
    generate a small input and a sequence of valid and invalid operations
    replay against isolated copies of each engine with the same clock
    after each step compare outputs, failures, durable state and a follow-up read
    if they differ, remove operations and shrink inputs while preserving the failure
    save the reduced case, seed, manifest and both outputs
```

Use property-based testing to check invariants and a separate reference to check equivalence. Try repeated imports, renames, deletions, stale writes, empty results, a missing note at a retention boundary and interrupted publication. Include unchanged controls. Test whether a failed call alters a later answer.

Keep fixed regression cases alongside property-based tests. In our [Blood test suite](docs/testing.md#reproduce-and-shrink) a seeded run skips the fixed cases. Check how many tests each command actually executed. Use a simple independent model for generated inputs, such as comparing bounded top-k selection with a stable full sort.

Give a separate reviewer this prompt.

> Find implicit state machines in this codebase. Map their states and transitions, and flag any invalid states, races, or lost updates. Compare guards and side effects with the reference. Give a minimal failing trace for each discrepancy.

Model the risky transitions in a checker such as [EveryState](docs/audits.md). Disable a guard and require a counterexample. Replay the trace against the application. A passing model only covers transitions that someone included.

## 5. Replay real histories

An agent can disturb the very run it is checking. During our 10,000-file experiment a long SQLite read overlapped two failed writes. Both returned `database is locked`. Give auditors a consistent backup taken after the writer has closed. A read-only transaction on the live copy can hold a lock. Keep compilers and other benchmarks off the measurement host while collecting paired timings.

Use three checks for a historical replay.

1. **Inputs.** Verify every snapshot, including deletions and timestamps. Our four matching manifest hashes established that the generator reproduced the upstream inputs.
2. **Procedure.** Check the reference revision, flags, policy, execution order, seed, filters and history separately. Two captures of the same files can use different maximum phrase lengths. A two-week sample cannot stand in for a 32-week run.
3. **Results.** Compare per-step outcomes and the state they leave. Both programs abstained on one 10,000-file query. Image references and formatting tags accounted for 37,616 differing frequencies. After the parser repair, all [10,141,507 path-and-term counts](benchmarks/corpora/terms/README.md) matched. Keep a small example for every difference.

Preserve **both clocks**. A replay may be viewed on Monday, cover a session dated last Friday and include an edit at midday on Friday. The reference used midnight for session membership and the observation clock for captured changes. Dropping the time created an extra seasonal prompt. Its random draw changed three later generators. When several components first disagree at the same step, find the earliest different decision before assigning four bug fixes.

Freeze the port's output **before** asking a newer reference for answers. Our [large lexical replay](benchmarks/qualification/README.md#when-reference-versions-disagree) matched only nine empty calls against an older archive. We recorded an ordered digest for each suggestion, independently reran the pinned original and matched all 64 calls and 165 suggestions. Treat an old result as evidence for the exact version that produced it. Keep the disagreement visible even after explaining it.

### Make every profile identify the installed executable

An [earlier run](benchmarks/qualification/minilm-v3/README.md#replayed-upstream-histories) passed all six histories using two programs. Four weekly profiles used a development driver built from production routines. Only the two monthly profiles exercised the CLI. Those results could help debug the implementation, but they could not qualify the candidate executable.

For the [licensed candidate](benchmarks/qualification/matrix-0bc1fe3/README.md#six-corpus-profiles), we ran all six profiles through one extracted CLI. The weekly tests use a benchmark-only command that shares one observation and random stream across generators. The monthly tests use normal previews and saved sessions. Keep these distinctions visible when reporting a perfect score.

- **Breadth.** A week with 14 comparisons covered 13 generators. One ran in two history modes.
- **Duration.** At 10,000 starting notes, the recorded answers cover 32 weeks of lexical behaviour and only two weeks of semantic behaviour.
- **Independence.** Of 1,180 comparisons, 48 read back saved sessions against the write response and the same reference selection. Those checks can detect persistence bugs. They add no new reference selections.

Extract the archive into a read-only directory, change working directories and pass an absolute executable path to every worker. Record the executable hash in every [profile summary](benchmarks/corpora/check-summary.cjs) and [reject a mixture of builds](benchmarks/corpora/check-candidate.cjs). Recheck the peers and data files afterwards. If a test needs to break a grammar, change permissions only on a disposable copy.

### Track the archive separately from the program

Adding the MIT license changed our archive digest. The two packages had the same name. Their four executables, three grammars and third-party notices matched byte for byte. We kept the timing results attached to the [measured source](benchmarks/qualification/matrix-0bc1fe3/README.md), rebuilt from the licensed revision and repeated all six profiles on a fresh extraction. Verify the outer archive hash before extracting and check the source commit against an independent pin. A valid manifest from the wrong build will pass its own checks.

Keep the build source separate from later evidence commits. For [0.0.2](docs/release-0.0.2.md), we froze source **C**, built the archive, independently reproduced its exact bytes, then committed receipts as **D** without changing the build input or artifact. `BUILD.txt` names C, and the release tag must name C too—not the newest receipt or integration commit. Review the receipts separately. Do not rebuild merely to put completed evidence into the frozen source, or silently transfer timings from a different executable that happens to report the same version.

Recheck the working directory after testing. Our [preview check](tools/check-preview) builds with `--dev` when called without a binary. A successful `tools/check` left all four ordinary executable hashes different. Rebuilding with `tools/build` restored them. The extracted candidate stayed unchanged. Pass the absolute executable path to checks that accept one and keep timing inputs outside the build directory.

Inventory installed files by their destination. Our first script counted five executables because two compiler branches both wrote `build/rf`. [Count distinct paths](benchmarks/qualification/footprint.cjs) and verify the staged tree. A build log alone cannot tell you which file won.

### Test the second process on the biggest data

A new index can fit comfortably while a query over its cached data fails. We moved lexical indexing into initialization so that edits before the first query would be observed. That change passed the small histories. On the [10,000-file Markdown corpus](benchmarks/corpora/terms/README.md), 46.6 MB of input produced 346 MB of serialized term data. Loading the entire cache on the next command exceeded a 128 MiB query result limit in the database library.

Run this sequence with an input large enough to cross the storage library's limits.

1. Initialize an empty directory of managed state. Close the process.
2. Query twice in separate processes. Require the expected empty or populated response, a successful exit and no unexplained diagnostics.
3. Compare the stored data after the last query to a detached reference. Measure disk size separately from memory use.
4. Edit a file, reload it and compare the next observation. Include paths with multiple derived records.

We reused the locked snapshot of the notes and loaded one stored payload per path. Keeping the old path order mattered. The same input in a different iteration order can change a seeded decision. [The large regression](benchmarks/corpora/terms/reopen) covers steps 1–3. [Small history tests](src/lexical/lexical_tests.blood) exercise edits and virtual sections.

### Check that your comparison preserves identity

Before grouping by a human-readable name, count distinct IDs and distinct names. If those totals differ, keep the groups separate and compare their actual members. When IDs vary across implementations, sort items by a stable key and represent each group by its first member. Compare the resulting assignment list and the display names separately.

At 10,000 notes we found 291 clusters and 290 display labels. Two groups shared one label, so comparing saved names could miss a transfer between groups. The reference saved each name without the internal cluster ID. We [reconstructed the split](docs/clusters.md#checking-a-reused-label) from reference vectors and checked the six-note and 72-note memberships separately. Label a reconstruction as such. Preserve the reference's direct observations alongside it.

### Compare definitions and survivors

Our graph for generating prompts treated one backlink as enough to enter a hub candidate pool. The statistics command calls a note a hub at ten incoming plus outgoing links. Both outputs used the word *hub*. An A → B vault and a ten-spoke star let a reviewer identify the exact disagreement. Keep separate tests for the two definitions.

Our first check of filtering agreed on all 21 rows. No row had been rejected. Save that session and ask again the next day. Novelty now reduces 21 to ten. Compare the actual ten rows, their order and the stage counts. Change one survivor without changing its ID or the totals. Then swap two successful generators that both abstained. A correct [verifier](tools/feature-pair.cjs) detects both changes.

Give a reviewer the saved transcripts, a temporary copy and one instruction.

> Keep every existing total unchanged. Change one user-visible result or one persisted value at a time. Show the smallest change the release check accepts. Add a regression and rerun it against the unmodified recordings.

## 6. Track numerical errors to decisions

### Find the first reversed comparison

At 5,001 notes both programs chose the same endpoints for all 5,000 edges of the clustering tree. The order of two edge lengths flipped. That moved one item across a partition in the reference sort and changed the order of several exact ties, altering the final membership of three groups. Higher precision alone reproduced the wrong order. The original used particular floating-point reductions.

Give the numerical investigator a small example and a separate accuracy sample. Give the reviewer every previous population. Keep the comparison primitive, cutoffs and original data fixed. One experimental reduction fixed the 5,001-note case and broke the 4,096-note case. A change that happens to put one pair on the desired side of a boundary needs an independent reason to be there. Check the original library's actual operations and compare error across the other samples.

Test each size against its own reference capture. A larger batch can change padding and reduction order even for unchanged documents. In our case, hundreds of stored reference vectors differed bitwise between two vault sizes. Never splice the smaller reference into a larger one. Recompute the candidate from scratch, and version every derived cache affected by a numerical change, including caches of labels.

### When a tolerance passes and a decision changes

Keep the failing inputs until a reviewer can trace a wrong output back to the arithmetic. In the [10,000-note case](benchmarks/qualification/large-v2/README.md), all 95 output rows per pair agreed, all vectors were within tolerance and all 9,999 tree edges had the same endpoints. Two notes still went from assigned to noise. A comparison between two distances that differed by about 39 billionths changed how a later sort handled ties.

1. Record the decision, its inputs and their ordering. Trace both executions to the first divergent comparison.
2. Compare intermediate tensors at each operation, starting with a single real input. Use the reference library as a development oracle. We found exact equality through the first 86,016 intermediate projection values, then 22,271 differences at the activation.
3. Give independent agents different hypotheses. Reserve a separate set of examples for the final reviewer. Check one operator at a time. Direct tests let us leave layer normalization alone, correct the activation and pooling arithmetic, and reproduce a separate one-query attention path.
4. Recompute smaller workloads independently. A change to the set of cache misses can alter the batch shape and move the end of a vectorized loop. Our earlier shortcut of computing the largest input once and slicing it into prefixes missed that effect.
5. Version the affected caches. Run both an upgrade from a real old binary and a fresh installation. Check both vector error and stored decisions. Publish the old failure alongside the [corrected result](benchmarks/qualification/large/README.md).

### Test the build as well as the switch

An optimization flag may change the executable before a runtime switch is evaluated. Our first whole-program AVX-512 build returned all the expected suggestions. Every vector passed tolerance. One note left its cluster at 4,096 notes. Switching the fast path off inside that executable left the vector mismatch intact. At 5,001 notes three groups differed even with the portable build. A single build flag explained only the first case.

Use [three separate runs](benchmarks/qualification/check-encoder-builds) with empty caches. Compare a portable build, an optimized build with the feature off, and the same optimized build with it on. If the last two agree and the first disagrees, investigate compiler flags and surrounding code. Limit the optimization to the intended functions and check the final user-visible decision again. Keep [failed benchmark blocks](benchmarks/qualification/global-v4) with their failure reasons. Never use an epsilon to excuse a changed decision.

Verify optimized code at two levels. Compare the optimized and portable implementations component by component. Then inspect what the compiler actually emitted. Selecting an AVX-512 target still produced 256-bit arithmetic in an early trial. Keep the portable path available, record the compiler flags and do a paired end-to-end benchmark before publishing a speed claim.

### Prove which backend executed and what it saved

A requested GPU flag and matching suggestions are not enough. Warm hits may skip the new backend entirely. Our [native Metal checks](docs/encoder.md#rf-319-native-evidence) required real shader compilation and completed GPU work, then compared components, empty-note tails, saved session vectors and backend switches. A failed switch had to preserve the working state. Keep explicit-request failure separate from a portable CPU default: a Metal request must not silently fall back. The unavailable/nil-device Mac case remained unexercised.

For the [larger candidate](docs/encoder.md#rf-320-larger-candidate-comparison), direct CPU/Metal comparisons covered ordered output, 42,288 semantic vectors, 42,288 saved-session vectors and 32,367 complete label rows. Normalize only the intentional `metal-v1/` signature prefix; do not erase path, policy, label or vector differences. Test cold work and cache transitions separately. This evidence covers that candidate and those devices, not every GPU or a later archive's performance.

## 7. Benchmark equivalent work

Run paired cases with the same machine budget, inputs, prior history and model files. Alternate engine order. Separate initialization, first invocation, a fresh process reusing the same database, incremental edits and sustained use. Include startup for a CLI. Record cache policy, wall time, CPU, peak resident memory, storage, failures and work counts. Keep all observations. Choose the repetition count before timing and publish the spread. Three pairs gave us a median and a range. If the difference is small relative to run-to-run variation, collect more pairs or report the result as inconclusive.

Report the absolute values alongside the ratios. Compute elapsed change as `100 × (port / reference − 1)` and speedup as `reference / port`. For an end-to-end number, add phases within each run before computing medians. In the [Mac study](benchmarks/qualification/macos-arm64/missing-2027-01-02/README.md#candidate-process-costs), index + first preview with Metal at 4,096 notes was 35.407 seconds, not the 35.229 obtained by adding the displayed phase medians. Use the larger phase RSS within each pair before taking a median, not a sum of memory peaks. Label unmatched or single-pair timings as diagnostic.

Acceleration can save process CPU time and lose elapsed time. The same-byte CPU/Metal candidate produced identical results, but Metal used less process CPU and had higher first-preview elapsed time at both larger sizes. Repeats reused embeddings and did not prove GPU work. These were sequential modes on a loaded desktop, not randomized reserved-host trials. Process RSS excluded GPU allocations; neither CPU time nor RSS established energy use or total backend memory. The [recorded metrics](README.md#historical-mac-cpumetal-candidate) identify the version-0.0.1 candidate explicitly; they are not timings of the published 0.0.2 archive.

| Question to ask before publishing | What happened here |
| --- | --- |
| Did both engines do the same work? | In the [early 10,000-note test](docs/scale.md#indexing-and-fresh-density-previews) the same three density suggestions concealed 10,000 persisted session vectors versus zero. |
| Is this the same corpus? | Our generated 10,000 files held 2.07 MB of Markdown. The [upstream stress corpus](https://github.com/adewale/geist_fabrik/blob/ca5ffd26/docs/WORD_BURST_PERFORMANCE.md) held 46.64 MB. |
| Does the advantage survive growth? | The original small samples favoured the port. At 1,024 notes first calls were effectively tied. A single mismatched 4,096-note pair favoured the reference. |

Vary document length, vocabulary, link density, edits, churn and history depth. Use the upstream workload first. Keep additional synthetic cases to isolate a specific threshold or bottleneck. A static directory cannot reproduce an edit history.

### Count executed work and distinct cases separately

For a multi-stage system, collect a row for each component and a total at each stage. Record an explicit outcome for every empty result. Compare the whole stream before sampling. Check the database before running extra diagnostics so the diagnostic call cannot repair evidence of a missing write.

| What we measured in the [corrected 10,000-note run](benchmarks/qualification/large/README.md) | What it establishes |
| --- | --- |
| 45 generators completed, 24 produced rows and 21 abstained | All ran. Find a positive fixture for each of the other 21 before claiming output coverage. |
| 50 raw rows, 32 after filtering, five selected | Comparing only the default view would hide 27 surviving rows and all 18 rejected rows. |
| Five selections, five repeats, 50 raw, 32 filtered and three isolated density results | 95 ordered observations per pair. Three repetitions yielded 285 matches on one workload. |
| 10,000 paths, 7,599 assigned and 2,401 unassigned | Check every path, including the ones that no longer have an assignment. Counts alone can hide a swap. |

On the [candidate build](benchmarks/qualification/matrix-0bc1fe3/README.md#what-matched), 24 of 45 generators produced output at 10,000 notes. Across all five sizes, 25 distinct generators produced output. Report both the denominator and the workload. Repeating a benchmark improves the timing evidence without necessarily exercising another branch.

### Keep the build fixed when measuring growth

Our [4,096 and 5,001 timings](benchmarks/qualification/guarded/README.md) used one build and the [10,000 timings](benchmarks/qualification/large/README.md) used another. The individual comparisons are useful. A claim about how speedup changes with size requires retiming all sizes with the same executables, flags and measurement procedure. Rerunning correctness checks alone leaves that question open.

Show the cost that got worse, too. In the [earlier Linux x86-64 AVX-512 study](benchmarks/qualification/large/README.md), the median first invocation at 10,000 notes took 201.34 seconds in GeistFabrik and 122.91 seconds in RoteFabrik, a 39.0% reduction. Repeat invocations were 11.07× faster. Peak resident memory on the first invocation fell 45.0%, while database size grew 10.7%. A new application database says nothing about whether the OS page cache is cold.

## 8. Test the benchmark

### Retime every size you put in the headline

A small run can tell you the timer works. It cannot tell you how performance scales. We retimed 128 notes after CLI changes and replayed the larger vaults for correctness. That left the performance question open. When the compiler changed during the next run, we discarded the partial series, rebuilt the port and started the matrix again. On [one consistent build](benchmarks/qualification/matrix-7e416fe/README.md), the repeat speedup ranged from 8.75× to 149.96×. The fastest ratio came from the smallest vault.

Treat a directory reorganization as a measurement change too. A filename list carried over from an earlier version counted only three of nine CLI files. Test the [source counter](benchmarks/qualification/test-footprint.cjs) against both layouts, and require archived results to reproduce on their original commits.

### Give reviewers different ways to break the benchmark

Ask for a failing test on the runner before trusting an improvement. Split the review into three independent assignments.

1. **Process reviewer.** Replace the expensive child with a deterministic command. Make it exit 0, 1 and 7, die by signal, fail to start and return an empty report. Run it through the exact shell used to collect results. [Capture the child status](benchmarks/qualification/with-status) outside the shell and test [the whole wrapper](benchmarks/qualification/test-paired) as well. We found a separate path that turned an empty failed comparison into aggregate success.
2. **Coverage reviewer.** List every component, its terminal outcome and the number of rows it produced. Compare the raw stream, each filter's input and output counts, every surviving row before sampling and the final selection. Require a reason for an empty result. A skipped generator and a healthy abstention can produce identical text. Build a separate positive fixture for every unexercised output path. [The registry checker](benchmarks/scale/registry.cjs) uses an extra diagnostic invocation on each side after saving the timed database.
3. **Evidence reviewer.** Independently recompute paired totals, medians, ratios and the verdict. Delete a digest, duplicate a block, change a count and remove a timer. Keep one deliberately slower but correct control. The [report tests](benchmarks/qualification/test-pairs.cjs) require each damaged report to fail and the slower observation to survive.

A byte-for-byte replay proves that the recorded data reproduce the calculation. It cannot establish whether the original process exited successfully or whether missing stages ran. Publish the direct exit receipt with the phase inventory. When the reference executable is a launcher, identify the code it imports and the model files actually available to it.

Our first checker rejected a damaged count in one repetition but accepted the same wrong count in every repetition. For a fixed workload, record the reference inventory independently and mutate all copies together. Include a case that swaps two generators' counts while preserving the total.

### Test receipt labels as well as totals

Our independent public-download check found a transposed summary: raw counts for Mara, density and Kepano were labeled 21/20/25 instead of the correct **25/21/20**. Both maps summed to 66; the aggregate 243 primary suggestions across three environments was still correct. Actual outputs and frozen fixtures already agreed. This was an evidence-label defect, not a binary defect.

Derive keyed counts from the independent fixtures, not a handwritten summary or the tested program. The [receipt checker](benchmarks/qualification/macos-arm64-0.0.2/check.cjs) now reads all six raw/default fixture arrays from the frozen source and checks the profile map, array count and total. A same-total transposition must fail and the restored copy must pass. Keep the original diagnostic and review the correction without changing a correctly qualified archive. Likewise, [derive published metric rows](benchmarks/qualification/macos-arm64/metrics.cjs) from samples and test plausible numeric drift as well as malformed records.

### Make the release harness fail on real failures

A clean-Mac wrapper accepted a real `test-all` run followed by injected exit status 73 because its printed results still looked successful. The [repaired harness](docs/release-0.0.2.md#harness-sensitivity-and-clean-minimum-macos-runs) checks the process status as well as the expected successful/failed counts. Keep successful-output/nonzero-exit controls, not just empty-output failures.

Ambient configuration is another input. Inherited `RF_METAL=1` and audit settings could turn a supposed CPU control into a GPU run. Set them deliberately in the parent environment, verify that the driver clears both before its ordinary calls, then remove that sanitization in a disposable control and require failure. Retain stderr per command; if a wrapper discards some diagnostics, state that limit rather than claiming every call had empty stderr.

### Try the failed and corrected records

From the repository root with Node 24, run the following commands. They read committed evidence and mutate disposable copies in memory. They do not need either application or the model.

```sh
set -eu
q=benchmarks/qualification
status=0
failed=$(node "$q/check-pairs.cjs" --large "$q/large-v2" 2>&1) || status=$?
test "$status" -eq 1
printf '%s\n' "$failed" | grep -F 'Compatibility failed on 10000 pair 1 database, 10000 pair 2 database, 10000 pair 3 database'
node "$q/check-pairs.cjs" --large
node "$q/check-large.cjs" --self-test
node "$q/test-pairs.cjs"
```

The old report must fail on all three databases. The corrected report must pass. The last two commands exercise corruption controls. To collect fresh data, follow the [full procedure](benchmarks/qualification/README.md#auditing-a-10000-note-run).

| Comparator result | Decision |
| --- | --- |
| Exit 0 with a complete matching report | Evaluate the performance goal separately. Keep slower samples. |
| Exit 1 with a complete mismatch report | Keep the failure and use its timings for diagnosis only. |
| Missing, malformed or contradictory evidence, or a process that never finished | Investigate the runner. Record the compatibility verdict as unknown. |

These exit codes belong to this comparator. Another program might use exit 1 for an unhandled exception. Require both the status and the expected report structure. A failed logout hook [changed both 0 and 7 to 1](benchmarks/qualification/guarded/README.md#why-the-original-shell-returned-1) on our host. Replaying the calculation could verify the numbers, but the original child status was lost.

### Fix the reason for a lint warning

An export with no direct production caller might be a test helper, a documented API missing a real exercise or dead code. Classify it before changing its visibility. We made random draws private and compared the entire generator state in tests. For the public lexical API we [reopened a real database in three processes](tools/check-lexical), checked that incomplete work stayed hidden, resumed it and compared the cache with an independent full search. A dummy call would have silenced the warning without testing the promise.

For negative tests, name the expected failure. A plugin that rejects a stale attempt must report that specific error. Accepting any error also accepts a broken decoder. Treat missing optional inputs as skips and require the real input for a release run.

## 9. Decide what can ship

Ask a fresh reviewer to rerun the following checks from a clean checkout. Publish separate verdicts for each supported platform and plugin contract.

- [ ] Every required input is present and verified. The runner fails when an input is removed.
- [ ] Each component has positive examples, abstentions and failure cases. The raw, filtered and selected outputs match.
- [ ] State and follow-up behaviour agree across the historical workloads. Document any intentional differences.
- [ ] Numerical bounds and downstream decisions pass. Every discovered discrepancy has a regression or a tracked owner.
- [ ] Performance goals hold on equivalent work. Raw samples, environment, exclusions and observed ranges are available.
- [ ] Native platform tests, real plugin contracts and migration checks passed for the support claims being made.
- [ ] The extracted files match the intended source and manifest. The package includes the correct notices for the code and data it distributes.

A useful release report names the exact revisions, what passed, what failed, what was skipped and why. Count tasks separately from tested behaviours. A completed implementation list cannot answer whether users can safely switch.

Our [earlier platform checks](docs/portability.md#earlier-checks-at-69c1035) exercised AArch64 under emulation; those results did not establish native ARM performance or recovery. Later [native ARM checks](docs/portability.md#native-arm-on-macos-and-linux) and [Mac archive qualification](benchmarks/qualification/macos-arm64-0.0.2/README.md) supplied separately scoped evidence. Do not leave an earlier gap labeled open after testing it, or turn later tests into universal platform coverage. An [independently built peer](benchmarks/portability/README.md) demonstrates specific extension contracts; a third-party plugin still needs its own compatibility test.

### Separate runtime requirements from verification requirements

Our [Linux candidate](docs/release-0.0.1.md) requires x86-64-v3 and glibc 2.38 or newer. The [three-way encoder check](benchmarks/qualification/check-encoder-builds) also needs AVX-512 to exercise the optional acceleration path. A machine can run the application yet be unable to verify every build mode. Record the minimum runtime, the hardware used for each check and the configuration used for each published timing.

### Discover virtual hardware instead of assuming it

Our clean macOS 15.0 and 15.6.1 guests both exposed **AppleParavirtGPU**. They were not GPU-less controls. Explicit GPU requests completed, and guest CPU/GPU vectors matched, but that did not exercise an unavailable/nil-device Mac or every physical Apple GPU. The [clean-Mac record](benchmarks/qualification/macos-arm64-0.0.2/README.md#clean-minimum-os-evidence) names the devices and untested cases. Ask the environment what hardware exists, then prove which path ran.

A clean guest without developer tools, a native machine, an emulated architecture and a browser download answer different questions. Neither transferring a local kit nor downloading with curl exercises a browser's Gatekeeper workflow. Keep those conclusions separate even when all executable bytes match.

### Verify what users can download

Before publishing, have an agent compare the actual archive with a digest kept outside it. Check the source revision, file inventory, permissions, linked libraries and notices. Include adapted code, copied tables and assets in the review. A library can disappear from the package manifest while its code or data still ships. [Our distribution review](docs/release-0.0.1.md#distribution-review) lists the notices we kept and the model files users obtain separately.

After publication, give another agent the public release URL and the approved revision and digest. Ask them to resolve the remote tag, download the asset to a clean directory, verify it against the approved digest and run the documented first command. Record publication as pending until someone verifies the remote result. A local tag and a successful build establish neither the public tag target nor the bytes users receive.

Ask the reviewer for a conclusion another team could reproduce.

```text
We compared [reference revision and installed environment] with [candidate build].
On [inputs, history, machine and flags], [matched count / total] [unit] agreed.
We measured [absolute values and changes], including [regressions].
[Failed, skipped or untested cases] limit this conclusion.
Reproduce with [commands]. Inspect [raw evidence and failing control].
```
