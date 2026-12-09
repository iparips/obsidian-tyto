---
created: 2026-12-10
updated: 2026-12-10
---

# Eval Runs And Checks

## TurnDriver.drive

In src/testUtils/evals/run/tests/turn-driver.test.ts, with the scripted provider it already uses.

```text
for each utterance: recordUtterance after the first, processUtterance, recordResult
  turn record from what that turn appended
stop after a failed or timed-out turn
```

```text
a two-utterance case
  sends both in one session, the second seeing the first in its history
  records each turn's calls, steps, result and answers apart
  records the run's calls and answers over both, and its result as the last
a first turn that fails
  runs no second turn
a single-utterance case
  records one turn equal to the run
```

## PanelRecorder.recordUtterance

In src/testUtils/evals/run/tests/panel-recorder.test.ts.

```text
a second utterance
  opens a second turn on the panel, so its answers sit in it
```

## CaseChecker.check

In src/testUtils/evals/check/tests/case-checker.test.ts.

```text
any turn failed or timed out -> errored
assertions += vault once; per turn N: checks against turns[N - 1], each inTurn(N)
turn N absent -> broken "turn N ran"
```

```text
a failed first turn
  errors the run
a passing turn 2 check
  holds, labelled turn 2
a check on a turn that never ran
  breaks, saying the turn did not run
```

## ToolCallCheck.check

In src/testUtils/evals/check/tests/tool-call-check.test.ts.

```text
check(expected, record: TurnRecord) reads record.calls and record.turnSteps
a turn's record
  is checked against that turn's calls and steps alone
a whole run's record
  is checked as today
```

## ConversationCheck.check

In src/testUtils/evals/check/tests/conversation-check.test.ts.

```text
reply.contains: the turn's result outcome value, when it succeeded
a replied turn containing the text
  holds, case-insensitively
an answered turn
  is checked against its answer text
a failed or cancelled turn
  breaks, saying the turn ended on no text
```

## CheckedAssertion.inTurn

In src/testUtils/evals/check/tests/case-checker.test.ts.

```text
an assertion moved into turn 2
  keeps its verdict and reads its section as turn 2 conversation
  keys apart from the same assertion in turn 3
```

## CaseSection, RunLog and FailureReport

In case-section.test.ts, run-log.test.ts and failure-report.test.ts beside each.

```text
a single utterance
  prints as today
several utterances
  prints each, numbered
```
