---
created: 2026-12-05
updated: 2026-12-05
---

# Knowing The Turn Budget: Decisions

## Requirements

### Decisions

#### D1: Where does the budget statement live? [decided]

| Option                                     | Cost                                                                                     |
| ------------------------------------------ | ---------------------------------------------------------------------------------------- |
| The search section only                    | A turn without search never learns the allowance, though any long turn can run out       |
| ModelsRole (Model), in every prompt        | Every turn learns it, but only as a fixed number. The release 3 fixture is re-recorded   |
| Beside the date, rebuilt for every request | Every turn learns it, as a live count. The system prompt, and the fixture, are untouched |

Decided: beside the date. DateMessage (Model) is already sent after the history on every request of every turn, so a budget line there reaches a turn that edits, runs commands or loads skills as well as one that searches. Every exhausted turn seen so far was searching, but a turn of several edits or a skill and its notes spends the same allowance.

Because the message is rebuilt for every request, it states what is left rather than the allowance alone: the calls remaining of 20, and the batch cost. That folds in the running-low requirement: once the count crosses WARN_AT_REMAINING, the same line tells the model to answer from what it has, so no second message kind is needed.

The message now changes on every turn step. It sits after the history, so the requests before it stay as they were. The transcript cites it by version, so the design says how a changing date message is recorded without a new version per step.

#### D2: How far does the stopping rule reach? [decided]

"What did I find challenging" can have several answers. Answering from the first grep that matched risks missing a challenge described in other words. Reading on to be sure is what spent run 1.

| Option                                                                                 | Cost                                                                   |
| -------------------------------------------------------------------------------------- | ---------------------------------------------------------------------- |
| Grep the whole span for the word, near forms and synonyms, in one call; answer from it | Misses a challenge described in none of those words                    |
| As above, then read only the notes the grep did not cover, while allowance lasts       | Run 5's shape. Completeness depends on the budget statement working    |
| Read the span note by note, budget-aware                                               | Today's rule plus the budget. Fails any span larger than the allowance |

Decided: the first, widened to synonyms. NoteGrep (Search) compiles the pattern as a case-insensitive regex, so one grep_notes call takes an alternation such as `challeng|hard|difficult|struggl|tough`: the user's word, its stems and the words a note would use instead. That closes most of the gap a single word leaves, at the cost of one call.

The tags that bear on the question go into the same alternation (D3).

The model answers from what that grep found and does not read the span to confirm it. The reply names the span and the words it searched for, so a challenge described some other way is a follow-up question rather than a wrong answer. The live retest checks the wording holds.

#### D3: When does the model consult the tags? [decided]

A tag carries a topic in a word the user may never say: a challenge tagged #health/injury holds neither "challenge" nor "hard". A grep built from the user's words alone misses those notes.

| Option                                       | Cost                                                                          |
| -------------------------------------------- | ----------------------------------------------------------------------------- |
| Only for a judgement question over a span    | Every other topic search still misses a note reachable only by its tag        |
| Before every topic grep, once per turn       | One call per searching turn, or half where it shares a step with another call |
| Never; the model guesses tags from the words | An invented tag splits the vocabulary, which the search section already bars  |

Decided: before every grep for a topic, the model lists the vault's tags with list_tags, once per turn, and adds the tags that bear on the question to the grep's alternation. In a tag hierarchy a parent covers its children, so a relevant branch goes in as its prefix, such as `#health/`, rather than leaf by leaf.

A grep for a date, a path or a heading is not a topic grep and skips the listing. A turn that already listed the tags reuses that listing for its later greps, since the tags do not change within a turn.

### Assumptions

- mistral-medium-latest acts on a stated budget. If it does not, the stopping rule carries challenges-last-month alone, and the retest shows which change did the work.
- The running-low threshold for the model is the panel's, three calls left. If three proves too late for the model to answer, the threshold splits in two, which is a constant rather than a redesign.
- reflections-summary is the only case leaning on the judgement-question rule. If another case does, narrowing the rule could regress it, so the retest runs the whole questions-about-my-notes group.
- The allowance is the user's maxTurnSteps setting, 20 unless changed, and the evals pin it at 20. The message reads the number from the turn's IterationCounter, so a user who raised it is told their own number.

## Design

### Decisions

#### D4: Is a tag added to the grep with its #? [resolved 2026-12-05]

Without it. The design session: NoteGrep (Search) reads the whole note, and a tag in a note's properties carries no #, so `#health/` misses it where `health/` does not. D3's example reads `#health/`; the prompt text in 5-design-prompt-text.md says `health/`.

| Option        | Cost                                                                            |
| ------------- | ------------------------------------------------------------------------------- |
| With the #    | Misses every tag held in properties rather than inline                          |
| Without the # | Also matches the bare word, such as health in prose. A wider match is the point |

#### D5: Is the budget message a versioned transcript part? [resolved 2026-12-05]

No. The design session: a part is versioned by distinct text, so a count changing every turn step would add a version, and an appendix diff, per step. The step records the TurnBudget value instead and writes one line from it.

| Option                        | Cost                                                                         |
| ----------------------------- | ---------------------------------------------------------------------------- |
| A fourth PartName             | Up to one version per turn step in the appendix                              |
| The value on RecordedTurnStep | The line names the state, not the verbatim text; the unit tests pin the text |
| Derived from the step charges | The transcript reimplements the counter and its threshold                    |

#### D6: Which notes carry the tag-only seed case? [resolved 2026-12-05]

New #health/physio lines, overlaid through the case's given.notes. The design session: every #health/massage note in the sample vault says massage in its own text, so none is reachable only by its tag. An overlay keeps the shared vault, and every case resting on it, unchanged.

#### D7: Does a reflection tag join the grep for a judgement question? [resolved 2026-12-05]

Yes, but grepped alone, never in a word's alternation. Ilya, during the build: a question about challenges or highlights bears on a tag such as #reflection where the listing has one. NoteGrep (Search) shows ten hits with excerpts, and a reflection tag marks nearly every daily note, so in the same alternation as challeng it would crowd out the word's own matches.

| Option                                  | Cost                                                                                |
| --------------------------------------- | ----------------------------------------------------------------------------------- |
| Name #reflection as a rule              | Wrong for every vault without that tag, and teaches to the sample vault             |
| An example, added to the word's pattern | A month of reflection hits fills the ten-hit cap before the word's matches          |
| An example, grepped alone               | One more call where a word grep missed; highlights reads the lines without globbing |

### Assumptions

- list_tags returns the fifty most-used tags. A vault with more may cut a relevant branch from the unfiltered listing. If the live check shows it, the step lists the branch the first listing hints at with a filter, which is a prompt edit.
- Each Week-46 grep hit's excerpt is the reflection line, so reflections-summary can be answered from a grep of reflect. If the excerpt is cut short of the reflection text, the model reads the notes instead, which passes as today.
