---
created: 2026-12-14
updated: 2026-12-14
---

# Decisions: Sub-spec 3, Session

Requirements decisions are the parent's, D1 to D17 in [../3-decisions.md](../3-decisions.md). These are the design's, numbered D3.n. None blocks the build's other commits: each held fix sits in its own commit, per [7-tasks.md](7-tasks.md).

## Design

### Decisions

### D3.1: Does PanelReducer.reduce split by action family? [resolved 2026-12-14]

Split by family. The user took the recommendation: the endings' repeat is a real change cost, and two of the five families already have their class.

reduce is one switch over 21 actions, complexity 22. [design/3-panel-state.md](design/3-panel-state.md) splits it into five family reducers behind compiler-checked guards. Scenario: a reader asks what turnCancelled does.

- Split: they read the family list in panel-action.ts, then TurnEndings.reduce. A sixth ending added later gets the asked entries settled without writing it.
- Keep: they search one switch, as today. A sixth ending must remember AskedEntries.turnEnded, as five already do.

| Option         | Cost                                                                       |
| -------------- | -------------------------------------------------------------------------- |
| Split          | Three new classes, five guard records; one hop more to reach a single case |
| Keep, suppress | complexity and length suppressed in sub-spec 6; the five-way repeat stays  |

### D3.2: Is the dead instructions channel deleted? [resolved 2026-12-14]

Deleted. The user chose it, which also approves the seven wiring-line edits beyond the construction sites the design prompt allowed.

InstructionListeners is built in wiring and subscribed by useEngineEvents, but nothing calls its publish: session-progress reports instructions as a step line. Its coverage finding is its untested publish and subscribe. Scenario: a reader traces where an instructions entry comes from.

- Delete: InstructionListeners, onInstructions, the 'instructions' action and the wiring lines go; the entry kind stays for restored sessions.
- Keep and test: a test covers a publish no production code makes.

| Option        | Cost                                                                                                             |
| ------------- | ---------------------------------------------------------------------------------------------------------------- |
| Delete        | Seven wiring lines and one SessionPanel describe deleted; outside the class-reshape remit the prompt gave wiring |
| Keep and test | A tested channel nothing feeds, which a reader takes for a live path                                             |

### D3.3: Are SessionPanel, the four long hooks and the entry-lines switch suppressed? [resolved 2026-12-14]

Suppressed, after the build looks for a real seam in each hook. The user took the recommendation.

Under D3.8's limits, seven sites stay over, listed with their values in [design/7-suppressions.md](design/7-suppressions.md): SessionPanel at about 76 lines against 60, useEngineEvents, useParkedAnswers, useRecording and useRecordingLevel at 37 to 67 against 20, settle's one parameter write, and the entry-lines switch. Scenario: a reader opens useRecordingLevel.

- Suppress: they read the meter's refs, effects and frame loop in one closure.
- Split: the hook becomes two, such as the frame loop and the audio graph's lifecycle, each under 20 lines where the seam allows.

| Option   | Cost                                                                     |
| -------- | ------------------------------------------------------------------------ |
| Suppress | Seven comments in sub-spec 6, each with its reason                       |
| Split    | A design pass over four hooks; a seam that is not there only moves lines |

### D3.4: Are the two record constructors' parameters suppressed? [resolved 2026-12-14]

Grouped instead, the user's choice. RecordedTurnStep takes a position, its ranges, what was sent and what came back; TranscriptSource takes the session with its settings, the entries, the chat history and the record. Both reach four parameters, so nothing is suppressed. About 33 readers change their path, per [design/4-transcript.md](design/4-transcript.md).

### D3.5: Are TextDiff's index loops suppressed? [resolved 2026-12-14]

Suppressed. The user took the recommendation.

commonLines, lengthTable and between walk two arrays by index, and the test's longestCommon mirrors the table. Scenario: a reader checks the diff against the textbook algorithm.

- Suppress: the loops read as the algorithm is written everywhere.
- Rewrite: reduce over a range, carrying both indices in an accumulator.

| Option   | Cost                                            |
| -------- | ----------------------------------------------- |
| Suppress | Four comments in sub-spec 6                     |
| Rewrite  | A well-known algorithm made harder to recognise |

Recommend suppressing.

### D3.6: Are the no-op ref initial values ignored for coverage? [resolved 2026-12-14]

Ignored. The user took the recommendation.

useRecording line 91 and useRecordingLevel line 69 initialise a ref to () => {} and assign the real function on the next line. The initial value never runs. Scenario: a reader asks why the line is uncovered.

- Ignore: a v8 ignore next comment says it is overwritten before any read.
- Restructure: a nullable ref, with every caller writing current?.().

| Option      | Cost                                      |
| ----------- | ----------------------------------------- |
| Ignore      | Two comments, landing in this build       |
| Restructure | Two hooks' call sites changed for nothing |

Recommend ignoring.

### D3.7: Are the test cases long by their literals suppressed? [resolved 2026-12-14]

Neither: the user chose fake data builders, per [design/6-test-helpers.md](design/6-test-helpers.md). The Web Audio fakes move to testUtils. One case, transcript-earlier-turns', stays over by its expected output and keeps a suppression.

Ten test functions run 21 to 35 lines because of a fixture or an expected array, listed in [design/6-test-helpers.md](design/6-test-helpers.md). useRecordingLevel.test holds two fake classes the hook builds together. Scenario: a reader checks what a case expects.

- Suppress: the literal stays inside the case it explains.
- Hoist: the literal moves to a const above the describe, and the reader scrolls between them.

| Option   | Cost                                     |
| -------- | ---------------------------------------- |
| Suppress | Eleven comments in sub-spec 6            |
| Hoist    | The case and its expectation split apart |

Recommend suppressing.

### D3.8: How long may a component be? [resolved 2026-12-14]

60 lines for a function in a .tsx file, the user's choice, since markup is long but shallow; complexity stays at 10. Hooks keep 20: they are .ts files, and a new rule forbids defining a use-prefixed function in a .tsx file, so no hook can shelter under the component limit. Both are handed to sub-spec 6 for eslint.report.config.mjs, per [design/7-suppressions.md](design/7-suppressions.md).

### Assumptions

- This sub-spec merges before sub-spec 5, which takes the import-line edits in its files from the merge, as agreed with sub-spec 5's session.
- Sub-spec 5's C13 calls StreamMedians.describeFigures at transcript/models/stream-medians.ts, as its 2-source-fixes.md names it, checked 2026-12-14.
- Sub-spec 1 has landed its 240-line test limit, its `current` filter (D7, D11) and type-aware fallow, which clears StepRange's and the audio graph's members; any left get a fallow-ignore here.
