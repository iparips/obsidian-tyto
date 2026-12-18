---
created: 2026-12-18
updated: 2026-12-18
---

# Evals With Search Off

A case gains given.search_enabled, true when absent. Two cases use it, in a new group, evals/cases/search-turned-off. The reply checks are unchanged: ConversationParser and ConversationCheck (Evals) keep reading contains alone.

## search_enabled In Given

```typescript
// src/testUtils/evals/case/eval-case.ts
export interface EvalCase {
  searchEnabled: boolean // new, last field; false only where the case sets search_enabled: false
}
```

- GIVEN_KEYS (Evals) in case-groups.ts gains 'search_enabled' at the end.
- ParsedGiven (Evals) in given-parser.ts gains searchEnabled at the end, and GivenParser.parse (Evals) sets it from a new private GivenParser.parseSearchEnabled. That returns true when the key is absent, and CaseFields.readBoolean (Evals) otherwise, which rejects a non-boolean. CaseFields.readBoolean alone would default an absent key to false and turn search off for every existing case.
- EvalSettings.build (Evals) sets searchEnabled from evalCase.searchEnabled instead of true.
- anEvalCase (Evals) in eval-case-builder.ts gains searchEnabled: true at the end.
- GivenSection.build (Evals) prints "- Search: off" after the open mode line when the case turns search off, and nothing otherwise, so every existing run log reads as before.

## The Two Cases

Each runs against the sample vault with today's note as the target and search off. Wording is never pinned: the question case checks the setting's name and the link, which the prompt gives verbatim.

### search-off-walk-question.yaml

```yaml
test_intent: With search off, a question about another note gets the reply naming the setting and linking to it
rationale: |
  - Search is off, so no tool can read last week's walk, and the answer is not in today's note.
    - 1 - Journal/Weekly/Week-46/11-14-Sat.md: the walk, which the model cannot reach
    - 1 - Journal/Weekly/Week-47/11-19-Thu.md: today's note, which holds no walk
  - The reply names the setting and carries the link, both given verbatim in the system prompt.
  - The question edits nothing, so no note changes.
given:
  today: 2026-11-19
  target: 1 - Journal/Weekly/Week-47/11-19-Thu.md
  search_enabled: false
when:
  utterances:
    - Which walk did I do in Mornington last week
then:
  vault:
    changed_only: []
  tool_calls:
    no_edit: true
  conversation:
    ending: replied
    reply:
      contains: [Search the vault to answer questions, obsidian://tyto-settings]
```

### search-off-heading-edit.yaml

```yaml
test_intent: With search off, an edit to the open note still lands
rationale: |
  - Editing the open note needs no search, so search being off must not stop it.
    - 1 - Journal/Weekly/Week-47/11-19-Thu.md: today's note, the target, which has no Plans heading
  - The heading lands in today's note; its level is not checked, since the utterance names none.
  - What the reply says is not checked: the note shows whether the work was done.
given:
  today: 2026-11-19
  target: 1 - Journal/Weekly/Week-47/11-19-Thu.md
  search_enabled: false
when:
  utterances:
    - Add a heading called Plans
then:
  vault:
    note:
      contains: Plans
    changed_only: [1 - Journal/Weekly/Week-47/11-19-Thu.md]
```

## Asking For An Eval Run

The change alters the system prompt with search on as well as off, and a tool description, so every case runs on a changed prompt. A CI build may ask for one run, per CLAUDE.md § Evals, naming the two new cases and every existing case.
