# RoteFabrik feature guide

RoteFabrik reads a folder of Markdown notes and suggests passages to revisit, questions to ask and links to explore. A *geist* is a small program or grammar that offers one way into your notes. Read the suggestions in your terminal or save a session and follow its links in Obsidian.

[Try a session](#try-a-session) · [Search and history](#search-and-history) · [Vault settings](#vault-settings) · [Author tools](#author-tools) · [Choose a geist](#choose-a-geist)

## Two examples

**A title becomes a question.** Given a note of more than 50 words titled *Innovation debt*, `question_generator` can ask “Who benefits from ‘Innovation debt’?” A team reviewing its backlog might ask who gains time today and who inherits the work.

**Two notes become a writing prompt.** `creative_collision` can bring *Responsibility Laundering* and *On regulation for big tech* together. The reader might write “If an algorithm denies me a loan, who owes me an explanation?” RoteFabrik suggests the pairing. The reader supplies the question.

These illustrate possible prompts. For a reproducible example, [try Mara’s 21 notes](../README.md#try-it). One geist asks her to reconsider what she learned from a cracked bowl. In the full session another pairs *Waiting time* with *A map can hide the route*.

## Try a session

From the project root after [building RoteFabrik](../README.md#build), try one geist on a copy of your notes. This first run needs no model.

```sh
VAULT="$HOME/Notes copy"
build/rf init "$VAULT"
build/rf invoke "$VAULT" --geist claim_harvester --no-filter
```

For a full preview, [install MiniLM](weights.md#set-up-the-model), set `RF_MODEL` and run `build/rf invoke "$VAULT"`. You can also pass `--model DIR`. MiniLM compares meaning. The geists compose the prompts. Semantic geists still need the model in raw mode.

The rest of this guide shortens `build/rf` to `rf`. Run `rf --help` or `rf -h` for usage, `rf --version` for the installed version and `rf list` for the bundled IDs. In the command tables, replace `VAULT` with a folder path and `DATE` with a date such as `2024-01-31`. Inside an Obsidian vault, `invoke`, `stats` and `validate` can find the nearest parent containing `.obsidian/`.

| For | Command | Purpose |
| --- | --- | --- |
| Vault owners | `rf init VAULT` | Build the [local index](sync.md). Repeat to pick up additions, edits and deletions. Use `--force` to reparse everything while keeping settings, or `--json` for counts. |
| Readers | `rf invoke VAULT` | Preview up to five suggestions by default. The filters check references and quality, compare against recent suggestions and reduce repetition. If more survive, RoteFabrik samples using the date as a seed. |
| Writers | `rf invoke VAULT --write` | Save a Markdown session with block IDs in `geist journal/YYYY-MM-DD.md`. Follow the links and add your own response. **Adding `--force` can overwrite your annotations.** |

Use these options with [`invoke`](preview.md).

- **Focus.** Choose one `--geist ID` or set the run order with `--geists ID,ID`. Order can affect the draws. Repeat `--exclude PREFIX` to leave paths out of the candidate pool.
- **Amount.** Pick `--count N` (1–1,000), `--full` for everything that passes the filters or `--no-filter` to skip filtering and final sampling.
- **Time.** Set `--date DATE` instead of today. This uses the current files and retained history. Add `--diff` to compare suggestions with saved text from the preceding 60 days.
- **Output.** Use `--quiet` for less chatter or `-v`, `--verbose` or `--debug` for diagnostics. Use `--json` for structured results or `--explain` for stage counts. Explain mode cannot write a journal. Neither output mode combines with `--diff`.

## Search and history

| For | Command | Purpose |
| --- | --- | --- |
| Researchers | `rf nearest VAULT --note Hub.md` | [Rank similar notes](search.md) by meaning. Use an exact relative path. JSON lists other eligible paths and scores. Accepts `--count N`, `--date DATE` and `--model DIR`. |
| Journal readers | `rf session VAULT --date DATE` | Read the suggestions saved by RoteFabrik without rerunning geists. Add `--json` for scripts. |
| Reviewers | `rf diff VAULT --from DATE --date DATE` | Compare two saved RoteFabrik sessions. JSON lists added and removed suggestions and counts exact matches. |
| Vault maintainers | `rf stats VAULT` | [Check vault health](stats.md), including words, tags, links, isolated notes, hubs, sessions, generator status and changes in meaning. Use `--history DAYS` (default 30) for activity and drift, `--date DATE` to limit session dates, `-v` or `--verbose` for detail and `--json` for scripts. |
| People migrating saved suggestions | `rf import-history VAULT --source COPIED_DB` | [Import v15 history](import.md) from a closed, standalone SQLite backup. The JSON report counts new and unchanged days. Conflicting days stop the import. Imported suggestions inform filters and statistics. They supply no vectors, Markdown journals or entries for `session` and `diff`. |

## Vault settings

Put [settings](config.md) in `_rotefabrik/config.yaml`. For instance, set an ID to `false` under `default_geists` to disable it. Unlisted IDs stay enabled.

- **Diarists** can split dated headings into individually citable notes. The index also reads frontmatter, tags, aliases and wikilinks.
- **Editors** can order geists, set the session size, exclude paths and adjust length, novelty and diversity limits. By default, novelty checks use 60 days of saved text.
- **Researchers** can adjust cluster size and choose [KeyBERT-style or TF-IDF labels](clusters.md). Choose how many dated semantic snapshots to keep. [Word bursts](burst.md) can group current text by creation date or track additions detected between refreshes. The observation date records when RoteFabrik detected a change.
- **Vault owners** should keep `_rotefabrik/` private. Previews can update `rote.db`, including text, caches and dated vectors, without saving a journal. Even excluded notes can appear in the index. Back up your notes and closed database before migration. [Journal recovery](journal.md) can flag conflicting edits for manual review.

## Author tools

- **Check a generator.** `rf validate VAULT` checks the installed generators and compares the incremental index with a fresh parse. Use `--geist ID` to narrow the check, `--strict` to fail on warnings and `-v` or `--verbose` for detail. Specify `--format text` or `--format json` for generator checks alone. **`--json` alone checks only the index.** Validation does not launch plugins.
- **Diagnose failures.** `rf test ID VAULT` shows raw suggestions. `rf test-all VAULT` reports outcomes across the registry. Both accept `--date`, `--model`, `--json`, `--verbose` and `--debug`. As with `invoke`, `--timeout SECONDS` sets a budget of 1–3,600 seconds. The default for external processes is 30 seconds. For linked code an explicit timeout can reject a late result only after the code returns. A successful test can [restore an automatically disabled plugin](host.md).
- **Build an extension.** Write linked Blood code or use the [compiled plugin protocol](sdk.md). With `--geist link_density_analyser`, use `--plugin PATH` for the standalone generator. For `hub_explorer`, `--metadata-plugin PATH` supplies word counts and `--vault-plugin PATH` selects hubs. Use trusted absolute paths. [Plugins](extensions.md) run with your permissions and the metadata provider receives eligible note bodies.
- **Verify a change.** [Local checks](testing.md) cover examples, generated cases, stored results and live sessions. [EveryState](audits.md) checks recovery and timeout models. For [corpus tests](../benchmarks/corpora/README.md), `rf temporal-snapshot VAULT DATE lexical` or `rf temporal-snapshot VAULT DATE semantic` uses fixed settings and **writes history**. Set `RF_BENCHMARK_VAULT` to that disposable vault. Semantic mode also needs `RF_MODEL`.

The [macOS archive](distribution-macos.md) needs Apple silicon and macOS 15 or newer. On Linux, [build from source](../README.md#build) for an x86-64-v3 processor. Optional `RF_AVX512=1` acceleration needs a compatible Linux build and processor. Keep the executables and grammars together. [Other systems](portability.md#targets-not-fully-tested) and arbitrary third-party plugins need separate checks.

## Choose a geist

The [registry](../tests/fixtures/invocations/ids) contains 42 Blood generators and three YAML grammars. Use any enabled ID below with `rf invoke VAULT --geist ID`. A valid run can return nothing if a note is too short, a link is missing or there is too little history.

### Reconsider something you wrote

[Text extractors](harvest.md) look for things you said, asked or saved. The question generator starts from a note title.

| Geist | What it does | Why use it | Especially useful for |
| --- | --- | --- | --- |
| `claim_harvester` | Quotes an assertion and asks what would change your mind. | Check whether a conclusion still holds. | An essayist revising an argument |
| `assumption_challenger` | Questions confident language or causal claims with few supporting links. It can contrast a more cautious passage. | Find a premise worth defending. | A policy analyst reviewing a recommendation |
| `hypothesis_harvester` | Quotes a speculation and asks for the smallest experiment that could test it. | Turn a hunch into a practical test. | A researcher planning a pilot |
| `definition_harvester` | Picks out a term you defined in prose or a Markdown definition list. | Revisit the meaning of a key term. | An author maintaining a glossary |
| `question_harvester` | Resurfaces questions already in your notes, sometimes three together. | Choose an unanswered question to pursue. | An interviewer preparing a follow-up |
| `question_generator` | Turns a note title into a question about mechanism, limits or beneficiaries. | Challenge a familiar heading. | A teacher preparing a discussion |
| `quote_harvester` | Brings back blockquotes from one note, including quote and cite callouts. | Reconsider why you saved a passage. | A reader reviewing book notes |
| `todo_harvester` | Finds uppercase `TODO`, `FIXME`, `HACK` and `XXX` markers. | Recover work left in the margins. | A developer revisiting design notes |

### Notice habits in your writing

[Voice and metadata checks](metadata.md) use clues such as English word choices, punctuation and Markdown structure.

| Geist | What it does | Why use it | Especially useful for |
| --- | --- | --- | --- |
| `uncertainty_mapper` | Flags notes with a high rate of hedging. | Locate a decision that may need more evidence. | A project lead reviewing a proposal |
| `sentence_variance` | Finds an unusual mix of short and long sentences relative to your other notes. | Hear where the rhythm changes. | A writer editing a speech |
| `self_and_other` | Compares “I” and “we” passages or highlights how rarely “we” appears. | Ask whose perspective is present. | A facilitator reviewing team reflections |
| `voice_absence` | Checks whether questions or future-tense phrases are unusually scarce. | Notice questions or plans left unstated. | A diarist looking ahead |
| `structure_diversity_checker` | Finds a dominant format in recent notes and offers a contrasting example. | Try another way to organise an idea. | A student stuck in bullet lists |
| `metadata_driven_discovery` | Pairs two notes untouched for over 90 days with unusually varied vocabulary. | Recover a passage with memorable language. | A novelist mining old field notes |

### Make a connection

[Semantic comparisons](semantic-geists.md) can uncover relationships even when two notes use different vocabulary.

| Geist | What it does | Why use it | Especially useful for |
| --- | --- | --- | --- |
| `creative_collision` | Pairs loosely related notes with no direct link. | Try a combination you would be unlikely to search for. | A designer looking for a new direction |
| `method_scrambler` | Asks you to substitute, combine, adapt or reverse ideas from two notes. | Borrow a technique from another problem. | An engineer exploring alternatives |
| `scale_shifter` | Pairs abstract language with a related concrete example. | Test a principle against a case. | A lecturer explaining a theory |
| `pattern_finder` | Finds a three-word phrase repeated in at least three mutually unlinked notes. | Spot a recurring concern in your own wording. | A reporter comparing interview notes |
| `bridge_builder` | Pairs a hub with a similar note that shares neither a direct link nor a mutual neighbour. | Decide whether to connect two parts of the vault. | A curator joining topic indexes |
| `bridge_hunter` | Proposes a route between two unlinked notes through two intermediate notes similar in meaning. | Find a way to explain how one idea leads to another. | A writer joining two chapters |
| `concept_cluster` | Shows a note with three close neighbours and asks you to name the theme. | Give a small group a useful heading. | A graduate student sorting reading notes |
| `cluster_mirror` | Shows up to three groups of related notes with labels and examples. | Compare emerging themes with your own categories. | A researcher reviewing a literature collection |
| `surprisal` | Highlights a note that stands apart from the average of its ten closest neighbours. | Inspect an exception that may matter. | An analyst investigating an unusual case |

### Decide which links deserve attention

Follow the suggested links to decide which pages need another route in or a more detailed explanation.

| Geist | What it does | Why use it | Especially useful for |
| --- | --- | --- | --- |
| `orphan_connector` | Finds a note with no incoming or outgoing links and can suggest related notes. | Recover an idea you can’t reach by following links. | A researcher integrating imported notes |
| `hidden_hub` | Finds a sparsely linked note with many close matches in meaning. | Identify a possible starting page for a topic. | A librarian organising a collection |
| `link_density_analyser` | Compares links per hundred words with vault medians and flags dense or sparse notes. | Check where navigation is overwhelming or thin. | A maintainer reviewing a handbook |
| `density_inversion` | Checks whether a note’s neighbours link heavily despite differing in meaning, or the reverse. | Test whether the links reflect a common topic. | An editor reorganising a wiki |
| `stub_expander` | Ranks short notes by the number of other notes linking to them. | Decide which placeholders deserve more detail. | A technical writer maintaining reference pages |

### Return to a moment in time

These prompts use note dates, seasons and changes in the frequency of words and phrases.

| Geist | What it does | Why use it | Especially useful for |
| --- | --- | --- | --- |
| `creation_burst` | Surfaces a day when you created at least three notes, screening out likely bulk imports. | Reconstruct what prompted a busy day. | A fieldworker reviewing a trip |
| `this_time_last_year` | Looks for an anniversary in an earlier year, then a nearby date or the same season. | Compare the present with a familiar point in the calendar. | A gardener planning the next planting |
| `task_archaeology` | Counts unchecked tasks in notes untouched for over 30 days. | Decide which commitments to revive or retire. | A project manager clearing a backlog |
| `temporal_drift` | Flags notes unchanged for over 70 days that at least two other notes link to. | Check whether a frequently cited page still holds up. | A team lead reviewing procedures |
| `recent_focus` | Pairs recent work with a similar note outside the last 60 days. | Recover an earlier attempt at the same problem. | A designer restarting a project |
| `temporal_clustering` | Finds related trios written in one season and can compare threads across seasons. | Follow a line of work through the year. | A researcher preparing an annual review |
| `seasonal_patterns` | Finds similar notes from the same month in different years or tags concentrated in one season. | Check whether an interest keeps returning. | A naturalist comparing field seasons |
| `word_burst` | Finds weeks when a word or phrase gained or lost ground and cites supporting notes. | Investigate when your language changed. | A historian tracking a term through a diary |

### Follow an idea through revisions

[Session comparisons](temporal.md) use one snapshot per surviving note path for each retained semantic session date. Raw previews without a model save no vectors.

| Geist | What it does | Why use it | Especially useful for |
| --- | --- | --- | --- |
| `concept_drift` | Shows which neighbouring idea a rewrite moved towards. | Check the direction a draft is taking. | An author revising a thesis |
| `attention_shift` | Shows which nearby notes came and went when a note’s closest matches changed substantially. | Reconsider the context around a familiar idea. | A researcher updating a reading list |
| `convergent_evolution` | Finds two unlinked notes that grew more similar across sessions. | Decide whether separate projects now overlap. | A researcher leading parallel studies |
| `divergent_evolution` | Finds linked notes that grew less similar across sessions. | Decide whether an old link still helps. | A documentation editor after a redesign |
| `cyclical_thinking` | Finds a note that moved away from its first recorded version and back at least twice. | Examine a recurring point of debate. | A designer revisiting a disputed decision |
| `vocabulary_expansion` | Measures whether the range of meanings across notes widened or narrowed and cites examples. | Check whether a collection is broadening or finding a focus. | A student narrowing a dissertation topic |

### Try a different prompt

The [three bundled grammars](../grammars/) use a [limited set of Tracery rules](extensions.md) to compose prompts from your note titles.

| Geist | What it does | Why use it | Especially useful for |
| --- | --- | --- | --- |
| `contradictor` | Picks a title and asks for an opposite view or a possible critic. | Practise answering an objection. | A debater preparing a case |
| `hub_explorer` | Questions the purpose or structure of a note with at least three backlinks and 100 words. | Decide whether a central page still belongs together. | A curator revising a topic guide |
| `what_if` | Applies a metaphor, constraint, new audience or present-day rewrite to a note. | Find a fresh way into familiar material. | A writer looking for a starting point |
