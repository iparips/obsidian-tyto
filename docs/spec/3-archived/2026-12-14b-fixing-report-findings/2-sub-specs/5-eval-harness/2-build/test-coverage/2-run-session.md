---
created: 2026-12-15
updated: 2026-12-15
---

# Test Coverage: TurnDriver And RunSession

Legend: [y] covered directly, [n] not covered, [i] covered only through another path.

### TurnDriver.drive And driveTurns

```text
drive(evalCase)
  [y] FakeApp over a fresh vault copy; new RunSession; driveTurns; save editors; buildRecord
driveTurns(session, utterances)
  [y] a later utterance -> session.recordUtterance
  [y] failed turn -> stop
  [y] timed-out turn -> stop
  [y] every turn ran -> timedOut false
```

- turn-driver.test.ts: two utterances in one session, the record over both, no second turn after a failure, both sides of the time limit, a fresh vault per drive.

### RunSession constructor, driveTurn And buildRecord

```text
constructor
  [y] editor text over the target -> notesBefore shows it
  [y] no target -> session bound to no note
  [y] Plugin row from suiteRun's pluginVersion and commit
followOpens
  [y] markdown opened -> engine follows it
  [i] anything else -> unbinds; TargetNoteMover gives the same outcome
driveTurn
  [y] arms the limit, processes, records the result, reads what the turn appended
buildRecord
  [y] step with a provider call -> listed
  [n] step without one -> left out
```

- run-session.test.ts: editor text, no target, a non-markdown open.
- turn-driver.test.ts: the transcript's Plugin row, a markdown open retargeting, turn records.

Gaps: the step without a provider call is unreachable from a driven run (../2-review.md, Bld-3). followOpens's non-markdown arm is not pinned alone (../2-review.md, Bld-2).
