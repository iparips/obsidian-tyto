---
created: 2026-12-10
updated: 2026-12-10
---

# Eval Case Parsing

## EvalCaseParser.parse

In src/testUtils/evals/case/tests/eval-case-parser.test.ts.

```text
when.utterances: a list of at least one string, the only spelling
then = ThenParser.parse(top, target, utterances.length)
```

```text
a complete single-utterance case
  reads a list of one and no turn expectations
several utterances
  reads them in order
utterances missing or empty
  fails as required
utterances holding something other than text
  fails naming the entry
every case under evals/cases, migrated to a list
  still parses, through seed-cases.test.ts
```

## ThenParser.parse

In src/testUtils/evals/case/tests/eval-case-parser.test.ts.

```text
allowed = THEN_KEYS + (count > 1 ? turn 1..turn count : []), so a single utterance has no turn N
count > 1 and top-level tool_calls or conversation -> fail
turns: each turn N -> {ToolCallsParser.parse(section), ConversationParser.parse(section)}
at least one of vault, tool_calls, conversation or a turn
```

```text
a several-utterance case with turn 2 checks
  reads them against turn 2
turn 3 in a two-utterance case
  fails as not a known key
a top-level conversation in a several-utterance case
  fails, naming the turn N form
turn N holding a key outside tool_calls and conversation
  fails naming it
a turn section left empty
  fails as empty
```

## ConversationParser.parse

In src/testUtils/evals/case/tests/eval-case-parser.test.ts.

```text
reply.contains
  is read as a list
reply holding another key
  fails naming it
```
