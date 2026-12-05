---
created: 2026-12-05
updated: 2026-12-05
---

# Unit Tests: Checks And Report

## CaseChecker

### check

```text
result kind Failed: RunErrored(its message)
assertions = one given assertion for unscripted asks + the three sections' assertions
none broken: RunPassed(assertions), otherwise RunFailed(assertions)
```

```text
a provider failure is errored, whatever the calls
an unscripted ask breaks the given assertion, its actual naming the question
every section holding passes
assertions from every section are kept, held ones included
```

## VaultCheck

### check

```text
note
  equals compares the whole note, ignoring a trailing newline
  contains is a case-insensitive substring, and every entry of a list must appear
  under finds the heading, then requires the text before the next heading of its level or above
  under with the heading absent fails, naming it
  a missing note fails, naming its path
changed_only
  with no vault section, a change to the target alone passes
  a change outside the target fails, naming the path
  a note a command created is allowed, the daily note included
  empty fails on any change
```

Every assertion below answers held or broken, with its expected and actual in words: a broken one is what the log and the issue line print.

## ToolCallCheck

### check

```text
called and not_called
  a listed tool absent fails, naming it
  a forbidden tool present fails, naming it
before: the first a must precede the first b; either absent fails; edit matches any writing tool
one_of: exactly one of the pair called; both or neither fails
called_with: some call to the tool whose args match, substring for a string, inclusion for an array
no_edit with an edit tool called fails, even when the edit was refused
max_turn_steps: more steps than the cap fails, naming both numbers
a null section passes any run
```

## ConversationCheck

### check

```text
ending: a different TurnEndingKind fails, naming both
answer
  no answer_from_search call fails
  each contains entry must appear in the answer, without regard to case
  each source must appear in the call's sources
a null section passes any run
```

## VaultDiff

### between

```text
unchanged maps have no changed paths and an empty patch
an edited note is listed and its patch shows the changed lines
an added note and a removed note are both listed
```

## CaseTally

### getIssue

```text
the assertion most failed runs broke, with the count, its expected and the first run's actual
errored runs only: the errored count and the first reason
a passing case has no issue
```

### getVerdict and getPassRate

```text
passes over completed runs meeting the pass rate is pass
below it is fail
an errored run leaves the denominator
under half the runs completed is error, whatever the passes
```

## FailureReport

### build

```text
names the case by id and test intent, its rationale, its utterance and the tally
names the issue line
each failed run lists its broken assertions, expected against actual, and the paths of its log and transcript
a result past 600 characters is cut and says how many were dropped
a passing case builds no report
```
