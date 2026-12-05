---
created: 2026-12-05
updated: 2026-12-05
---

# Unit Tests: The Judge

## JudgePrompt

### build

```text
system message: answer each numbered question yes or no through record_verdicts, from the evidence alone
user message: utterance, text judged, text before (notes only), each tool call with its result, numbered questions
```

```text
every question appears, numbered in order
a note request carries its text before the run; an answer request does not
each tool result appears whole, beside the call that produced it
record_verdicts requires a verdict and a reason per question
```

## Judge

### answer

Driven by a scripted ChatProvider.

```text
call the provider with JudgePrompt.build and RECORD_VERDICTS_TOOL
reply without record_verdicts, or missing a question: failure naming the gap
otherwise one JudgedQuestion per question, held when the verdict is yes
```

```text
verdicts map to their questions by number, whatever order they arrive in
a no verdict is not held and keeps the judge's reason
a text reply with no tool call fails
a provider failure is relayed
```

## TurnDriver with a judge

```text
a case with no judge questions makes no judge call and records an empty success
a note judge is asked about the target note after saveOpenEditors
a failed turn is never judged
a judge failure is recorded on the run
```

## Checks over verdicts

```text
CaseChecker: a failed judged errors the run, naming the judge's failure
VaultCheck: each note verdict becomes note.judge, expected yes: the question, actual the verdict and reason
ConversationCheck: each answer verdict becomes answer.judge the same way
```
