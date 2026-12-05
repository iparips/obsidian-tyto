---
created: 2026-12-05
updated: 2026-12-05
---

# Design: The Case File Format

How a case is written, and what each field means. The vault it runs against is in [3-sample-vault.md](3-sample-vault.md), and the seed cases in [4-seed-cases.md](4-seed-cases.md).

## Case File Format

YAML, one case per file in a group folder under evals/cases (FR11), such as evals/cases/editing-a-note/grandma-visit-checklist.yaml. The folder is the case's group, which the report sorts and heads its results by. The file name is the case's id, unique across the suite: what the results file and a rerun filter key on. YAML because note bodies and editor text are multi-line, and the yaml package is already added for frontmatter (D9). A case reads as a test does, in two lines then three groups:

- test_intent: the behaviour the case tests, in one sentence, printed above its tally and its failures
- rationale: a block of dot points, one per assertion or deliberate freedom: why no good answer can do without it, or why it is left unchecked; required and not blank, and printed with every failure so a reader can tell the model's fault from the case's
- given: the pinned date, the target, any overlay notes, editor text and commands, and the user's scripted answers
- when: the utterance
- then: what must hold, in three sections, and how often

Every field but test_intent, rationale, given.today, when.utterance and one then section has a default. A case names only what it needs. Here, grandma-visit-checklist.yaml:

```yaml
test_intent: A heading with a checklist lands in today's note, and nowhere else
rationale: |
  - The note's headings are level two, and the journal skill puts a new heading at the level of Log, so it is checked as ## Grandma visit.
  - Each item is checked as an unchecked line as said, since a checklist is the only reading of "with a checklist".
  - The utterance names every item and the note, so a good answer asks nothing: ask_user is never called.
  - The default changed_only holds the edit to today's note.
given:
  today: 2026-11-19
  target: 1 - Journal/Weekly/Week-47/11-19-Thu.md
when:
  utterance: 'Add a heading Grandma visit to my daily note with a checklist: bring milk, do the conditions report, unpack bedroom'
then:
  vault:
    note:
      under:
        heading: '## Grandma visit'
        contains: ['- [ ] bring milk', '- [ ] do the conditions report', '- [ ] unpack bedroom']
  tool_calls:
    not_called: [ask_user]
  conversation:
    ending: replied
```

The target is the default note path, and with no changed_only the vault check still requires the target to be the only note changed.

## What Then Can Assert

Three sections, each optional, each checked by its own class. A then naming no section fails to parse, as does an empty section or an unknown key at any level.

A tool_calls assertion names only a call no good answer can do without, or a call a good answer never makes. Where the model has another route to the right result, such as deriving last week from the date message or reading a list's sections instead of loading its skill, the case asserts the result in vault or conversation and leaves the route free.

| Section      | Key            | Asserts                                                                                         |
| ------------ | -------------- | ----------------------------------------------------------------------------------------------- |
| vault        | note           | A note equals, contains, or contains under a heading                                            |
| vault        | note.judge     | Yes-or-no questions a judge model answers about the note; see [2-judge.md](../judge/2-judge.md) |
| vault        | changed_only   | Only these notes changed                                                                        |
| tool_calls   | called         | Each tool was called at least once                                                              |
| tool_calls   | not_called     | None of these tools was called                                                                  |
| tool_calls   | before         | The first tool of each pair was called before the second; edit stands for any edit tool         |
| tool_calls   | one_of         | Exactly one tool of each pair was called                                                        |
| tool_calls   | called_with    | Some call to a tool had these arguments, matched loosely                                        |
| tool_calls   | no_edit        | No edit tool was called, even one that was refused                                              |
| tool_calls   | max_turn_steps | The turn took at most this many model calls                                                     |
| conversation | ending         | How the turn ended: replied, answered, exhausted, stuck or cancelled                            |
| conversation | answer.judge   | Yes-or-no questions a judge model answers about the answer                                      |
| conversation | answer         | answer_from_search's text contains these, its sources name these                                |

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

contains takes one string or a list, and every entry must appear. Contains checks are case-insensitive substrings. called_with matches an argument by substring for a string and by inclusion for an array, so a case never pins the model's wording. A question the case has no answer left for fails the run (FR8).

In called, not_called, before and one_of, the name edit stands for any of the four tools that write a note, so a case says load_skill before edit without naming how the model will write.

## The Pinned Date

Most cases pin Thursday 2026-11-19, in ISO week 47, so the journal's last week is the current one and "last week" is week 46. A case may pin another date, and evals/modified.yaml is written against 2026-11-19.

## The Settings Every Case Runs With

EvalSettings builds the TytoSettings a run's PluginScope holds. Only open mode and the extra commands come from the case; the rest is fixed for the suite, like the model (D4).

| Setting               | Value                                 | Why                                                                |
| --------------------- | ------------------------------------- | ------------------------------------------------------------------ |
| provider, editModel   | mistral, EVAL_MODEL                   | The model is pinned apart from DEFAULT_SETTINGS                    |
| mistralApiKey         | empty                                 | The suite hands EngineFactory its provider, so no setting holds it |
| skillsPath            | EVAL_SKILLS_PATH                      | The sample vault's lists and journal skills                        |
| commandAllowList      | daily-notes, then given.commands' ids | The shipped default, plus what the case declares                   |
| searchEnabled         | true                                  | D11: six of the eight cases search                                 |
| openMode              | given.open_mode                       | confirm unless the case says otherwise                             |
| transcriptCopyEnabled | false                                 | The suite writes the transcript itself                             |
| maxTurnSteps          | 20                                    | The shipped default; a case caps it with then.tool_calls           |
