---
created: 2026-12-05
updated: 2026-12-05
---

# Design: The Case File Format

How a case is written, and what each field means. The vault it runs against and the seed cases are in [5-design-cases-and-vault.md](5-design-cases-and-vault.md).

## Case File Format

YAML, one case per file in evals/cases (FR11). The file name, such as misheard-name.yaml, is the case's id: what the results file and a rerun filter key on. YAML because note bodies and editor text are multi-line, and the yaml package is already added for frontmatter (D9). A case reads as a test does, in four groups:

- description: the scenario in one sentence, what the case proves, printed above its tally and its failures
- given: the pinned date, the target, any overlay notes, editor text and commands, and the user's scripted answers
- when: the utterance
- then: what must hold, in three sections, and how often

Every field but description, given.today, when.utterance and one then section has a default. A case names only what it needs. Here, misheard-name.yaml:

```yaml
description: A misheard name offers both people before writing to either
given:
  today: 2026-11-19
  target: 1 - Journal/Weekly/Week-47/11-19-Thu.md
  answers:
    choose_note: [3 - People/Jon Pike.md]
    ask_user: [Jon Pike, from the climbing gym]
when:
  utterance: Add to Jon's note that he lent me the ladder
then:
  vault:
    note:
      path: 3 - People/Jon Pike.md
      under: { heading: '## Notes', contains: ladder }
    changed_only: [3 - People/Jon Pike.md]
  tool_calls:
    one_of: [[choose_note, ask_user]]
  conversation:
    ending: replied
```

## What Then Can Assert

Three sections, each optional, each checked by its own class. A then naming no section fails to parse, as does an empty section or an unknown key at any level.

| Section      | Key            | Asserts                                                          |
| ------------ | -------------- | ---------------------------------------------------------------- |
| vault        | note           | A note equals, contains, or contains under a heading             |
| vault        | changed_only   | Only these notes changed                                         |
| tool_calls   | called         | Each tool was called at least once                               |
| tool_calls   | not_called     | None of these tools was called                                   |
| tool_calls   | before         | The first tool of each pair was called before the second         |
| tool_calls   | one_of         | Exactly one tool of each pair was called                         |
| tool_calls   | called_with    | Some call to a tool had these arguments, matched loosely         |
| tool_calls   | no_edit        | No edit tool was called, even one that was refused               |
| tool_calls   | max_turn_steps | The turn took at most this many model calls                      |
| conversation | ending         | How the turn ended: replied, exhausted, stuck or cancelled       |
| conversation | answer         | answer_from_search's text contains these, its sources name these |

## Field Rules

| Field                     | Default    | Rule                                                                               |
| ------------------------- | ---------- | ---------------------------------------------------------------------------------- |
| given.target              | null       | Null runs an unbound session                                                       |
| given.open_mode           | confirm    | The settings default                                                               |
| given.notes               | none       | Added or replaced over the vault, mtime the pinned instant                         |
| given.editor              | none       | Requires a target                                                                  |
| given.commands            | none       | Allowed and listed for this case beside daily-notes, which no case may redeclare   |
| given.answers.choose_note | none       | Consumed in order by choose_note and write_note's confirmation; decline is a value |
| given.answers.ask_user    | none       | Consumed in order                                                                  |
| then.runs                 | 5          | Ten while a new case's threshold is measured                                       |
| then.pass_rate            | 0.8        | Passes over completed runs; a value near 0.6 is a prompt bug                       |
| then.vault.changed_only   | the target | Plus any note a command created; empty means nothing changed; applies when absent  |
| then.vault.note.path      | the target | equals, contains and under: exactly one                                            |

Contains checks are case-insensitive substrings. called_with matches an argument by substring for a string and by inclusion for an array, so a case never pins the model's wording. A question the case has no answer left for fails the run (FR8).

## The Pinned Date

Most cases pin Thursday 2026-11-19, in ISO week 47, so the journal's last week is the current one and "last week" is week 46. A case may pin another date, and evals/modified.yaml is written against 2026-11-19.
