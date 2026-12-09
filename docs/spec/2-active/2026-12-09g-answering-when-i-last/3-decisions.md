---
created: 2026-12-09
updated: 2026-12-09
---

# Answering When I Last Did Something: Decisions

## Requirements

### Decisions

### D5: How does the model know when to exclude a folder? [resolved 2026-12-09]

The model decides from the vault instructions and the loaded skills, with no Tyto setting. The user chose it: a search about the journal skips the folders the vault's AGENTS.md describes as about the vault. The prompt rule is generic and names no folder.

The exclusion is only as good as the model's choice of what to leave out. Leaving out the journal by mistake reports a real entry as absent.

| Option                                           | Cost                                                                                       |
| ------------------------------------------------ | ------------------------------------------------------------------------------------------ |
| Prompt rule from the vault instructions          | Works where the vault instructions describe a folder as about the vault; guesses elsewhere |
| Grep result counts hits per top folder           | The model sees which folder is noise, but excludes it only on the next call                |
| A setting naming the folders, plus a prompt rule | The user states the folders once; the model still decides per question                     |

The recommendation was the setting. Where a vault's instructions describe no folder as about the vault, the model excludes nothing and the grep reads as today.

### D2: Where do undated notes go in a note_name_date sort? [resolved 2026-12-09]

After every dated note, in both directions. The user chose it.

| Option                                  | Cost                                                                     |
| --------------------------------------- | ------------------------------------------------------------------------ |
| After every dated note, both directions | Undated notes never crowd out entries; a reference answer sits lower     |
| Treated as oldest                       | Ascending order puts them first, where they crowd out the oldest entries |

Recommend after every dated note in both directions.

### D3: Is a folder exclusion needed as well? [resolved 2026-12-09]

Yes, as a grep_notes argument the model sends, exclude_path_pattern, to cut false positives. The user chose it. When the model sends it is D5.

A note_name_date sort puts undated notes, the meta folder among them, below the journal. A default grep orders by modified (D1), where a recently edited spec ranks first. An exclusion would take meta hits out of every order, and out of the total and the cap.

| Option                                             | Cost                                                                         |
| -------------------------------------------------- | ---------------------------------------------------------------------------- |
| None; rely on the prompt asking for note_name_date | Meta hits still count in "showing the first N of M", and lead a default grep |
| A setting listing folders to skip                  | A new setting, and a question about notes in a skipped folder finds nothing  |

The recommendation was none.

### D4: Do tags come back with every grep, replacing the list_tags-first rule? [resolved 2026-12-09]

Tags with every grep, and the list_tags-first rule dropped. Taken by default.

| Option                                     | Cost                                                                               |
| ------------------------------------------ | ---------------------------------------------------------------------------------- |
| Tags with every grep; drop the rule        | 1 to 11 more lines per result; the model may not grep again for a tag it was shown |
| Tags with every grep; keep the rule        | A step per topic question stays spent on a listing the grep now repeats            |
| No tags in grep; filter list_tags by topic | The model must guess the filter word, as it did with hikes in the motivating run   |

Recommend tags with every grep and drop the rule. The tag lines are the listing, filtered by the words the model already chose.

### D1: What does a grep with no sort order by? [resolved 2026-12-09]

Modified, newest first. The user chose it.

The sort field exists today and the model rarely sends it. In the run that motivated this spec it sent none in six greps.

| Option                                  | Cost                                                                                          |
| --------------------------------------- | --------------------------------------------------------------------------------------------- |
| Default to modified, newest first       | Every grep's order changes; recently edited meta and reference notes rank above older entries |
| Default to note_name_date, newest first | Every grep's order changes; no reliance on the model asking for the date order                |
| Keep path as the default; prompt for it | Nothing else changes; a "last" answer still depends on a cheap model remembering to send sort |

The recommendation was note_name_date. With modified as the default, the prompt rule asking for note_name_date on a "last" question is the fix rather than a backup, and D3 matters more: a default grep no longer puts the meta folder last.

### Assumptions

- A note whose name extends the daily format, such as a topic note 09-28-pottery-day-1, is undated today and stays so. A "last" question whose only answer sits in a topic note finds it among the undated hits, after the dated ones, and may fall past the cap. If an eval shows that happening, dating topic notes becomes its own spec.
- An exclusion skips only folders a vault describes as about itself. If the model excludes a folder holding entries, such as the archive, a real entry reads as absent. The prompt rule to grep again without the exclusion before reporting a topic absent limits that to one extra step.
- A note in a vault-describing folder whose file name holds an ISO date is dated, and sorts among the entries under note_name_date. Exclusion (D3) is what keeps it out; if a vault names many such notes and leaves them unexcluded, they still crowd the cap.
- A grep's expression is safe to run over the tag names as well as the notes. Both are strings, and the tally is already in the metadata cache, so the extra pass reads no note. If a pathological pattern proves slow over a large vocabulary, the tag lines get their own cap on tags scanned.

## Design

### Decisions

### D6: Does a judgement question still list the vault's tags first? [resolved 2026-12-09]

Keep one list_tags call for such a question. The user chose it.

The list_tags-first rule is dropped, since every grep_notes result now ends with the tags its pattern matches. A judgement question has no word to grep for, so the model only learns the vault's reflection tag from list_tags, the call that returns every tag.

Scenario: the user asks "how did last week go", and reads the answer.

- Keep one listing: the model sees #reflection, greps last week for it, and answers from the lines the user wrote as reflections.
- No listing: the model's word greps never show #reflection, so it reads every note in the week and answers from those.

| Option                                      | Cost                                                                          |
| ------------------------------------------- | ----------------------------------------------------------------------------- |
| Keep one list_tags call for such a question | One step on a judgement question, as today; topic questions still save theirs |
| No listing at all                           | More steps on a long span, and reflections buried among the log lines         |

The wording is in [design/4-result-text.md](design/4-result-text.md).

### D7: Is the eval case's decoy note dated in its file name? [resolved 2026-12-09]

Dated in its name, 0 - Meta/Specs/2026-11-18 walk tags.md. The user chose it.

The new eval case asks "Where was my last walk in Mornington", and plants a decoy: a spec under the vault's automation folder, 0 - Meta, naming both walks. A note_name_date sort, newest daily note first, also dates any note with a YYYY-MM-DD date in its file name.

Scenario: the model greps for mornington sorted by note_name_date, without exclude_path_pattern, the new argument that leaves a folder out. The developer reads the eval run.

- Dated: the spec tops the result above the real walk, as in the run that motivated this spec. A pass shows the exclusion, or the rule to read past notes about the vault, took.
- Undated: the spec sorts below every journal entry, so the case passes on the date sort alone and checks nothing about the exclusion.

| Option            | Cost                                                         |
| ----------------- | ------------------------------------------------------------ |
| Dated in its name | Harder to pass the acceptance bar of 5 runs out of 5         |
| Undated           | Easier to pass; the exclusion ships with no eval covering it |

The decoy is in [design/5-eval-case.md](design/5-eval-case.md).

### Assumptions

- Dating every admitted path costs one DailyNoteFormat.dateOf per note per grep, as an open-ended span grep already does. If a large vault makes a grep visibly slower, dating moves to the hits alone after the scan, and the span keeps dating first.
- The model copies a path out of a paths_only row without its (YYYY-MM-DD) suffix, as it already drops an excerpt row's (N matches). If transcripts show a suffixed path refused by read_note, the date moves to a prefix.
- SearchReport's read-nothing diagnosis reads the scope's last segment (search-report.ts:47-51), so with an exclusion it reads the exclusion's. A folder-shaped exclusion still gets the folder hint; a folder-shaped path_pattern alongside a /** exclusion loses it. If that pairing shows up in transcripts, the diagnosis takes path_pattern on its own.
- Changing the grep default to modified changes the order of every span grep with no sort. Span answers read every hit, so order matters only past the 30-hit cap; if an eval shows a span losing an early day to the cap, a span's default goes back to path.
