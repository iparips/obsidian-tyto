---
created: 2026-12-14
updated: 2026-12-14
---

# Decisions: Sub-spec 3, Session

Requirements decisions are the parent's, D1 to D17 in [../3-decisions.md](../3-decisions.md). These are the design's, numbered D3.n. None blocks the build's other commits: each held fix sits in its own commit, per [7-tasks.md](7-tasks.md).

## Design

### Decisions

### D3.1: Does PanelReducer.reduce split by action family? [open]

reduce is one switch over 21 actions, complexity 22. [design/3-panel-state.md](design/3-panel-state.md) splits it into five family reducers behind compiler-checked guards. Scenario: a reader asks what turnCancelled does.

- Split: they read the family list in panel-action.ts, then TurnEndings.reduce. A sixth ending added later gets the asked entries settled without writing it.
- Keep: they search one switch, as today. A sixth ending must remember AskedEntries.turnEnded, as five already do.

| Option         | Cost                                                                       |
| -------------- | -------------------------------------------------------------------------- |
| Split          | Three new classes, five guard records; one hop more to reach a single case |
| Keep, suppress | complexity and length suppressed in sub-spec 6; the five-way repeat stays  |

Recommend splitting: the endings' repeat is a real change cost, and two of the five families already have their class.

### D3.2: Is the dead instructions channel deleted? [open]

InstructionListeners is built in wiring and subscribed by useEngineEvents, but nothing calls its publish: session-progress reports instructions as a step line. Its coverage finding is its untested publish and subscribe. Scenario: a reader traces where an instructions entry comes from.

- Delete: InstructionListeners, onInstructions, the 'instructions' action and the wiring lines go; the entry kind stays for restored sessions.
- Keep and test: a test covers a publish no production code makes.

| Option        | Cost                                                                                                             |
| ------------- | ---------------------------------------------------------------------------------------------------------------- |
| Delete        | Seven wiring lines and one SessionPanel describe deleted; outside the class-reshape remit the prompt gave wiring |
| Keep and test | A tested channel nothing feeds, which a reader takes for a live path                                             |

Recommend deleting: removing code nothing reaches changes no behaviour, and the reader stops following a dead path.

### D3.3: Are the remaining long components, hooks and the entry-lines switch suppressed? [open]

After the genuine fixes, fourteen functions stay over 20 lines, listed in [design/7-suppressions.md](design/7-suppressions.md). Each is markup, a hook's closure over its refs, or a switch over a union. Scenario: a reader opens InputRow.

- Suppress: they read the phase's controls in one function.
- Split: each region becomes a component called once from one place, taking the parent's state as props.

| Option   | Cost                                                                         |
| -------- | ---------------------------------------------------------------------------- |
| Suppress | Fourteen comments in sub-spec 6, each with its reason                        |
| Split    | About fifteen components called once; props re-declare what the parent holds |

Recommend suppressing: the split is the requirements' "parts always called once, in order, from one place".

### D3.4: Are the two record constructors' parameters suppressed? [open]

RecordedTurnStep takes nine and TranscriptSource seven. Both are values whose fields are their constructors' parameters. Scenario: a field is added to RecordedTurnStep.

- Suppress: the constructor and the three with methods each gain it, four places, as today.
- Bundle: an options object, or turn and step as a pair, which no other caller builds or reads together.

| Option   | Cost                                                                      |
| -------- | ------------------------------------------------------------------------- |
| Suppress | Two comments in sub-spec 6                                                |
| Bundle   | Every test constructing a step rewritten; an object over unrelated fields |

Recommend suppressing.

### D3.5: Are TextDiff's index loops suppressed? [open]

commonLines, lengthTable and between walk two arrays by index, and the test's longestCommon mirrors the table. Scenario: a reader checks the diff against the textbook algorithm.

- Suppress: the loops read as the algorithm is written everywhere.
- Rewrite: reduce over a range, carrying both indices in an accumulator.

| Option   | Cost                                            |
| -------- | ----------------------------------------------- |
| Suppress | Four comments in sub-spec 6                     |
| Rewrite  | A well-known algorithm made harder to recognise |

Recommend suppressing.

### D3.6: Are the no-op ref initial values ignored for coverage? [open]

useRecording line 91 and useRecordingLevel line 69 initialise a ref to () => {} and assign the real function on the next line. The initial value never runs. Scenario: a reader asks why the line is uncovered.

- Ignore: a v8 ignore next comment says it is overwritten before any read.
- Restructure: a nullable ref, with every caller writing current?.().

| Option      | Cost                                      |
| ----------- | ----------------------------------------- |
| Ignore      | Two comments, landing in this build       |
| Restructure | Two hooks' call sites changed for nothing |

Recommend ignoring.

### D3.7: Are the test cases long by their literals suppressed? [open]

Ten test functions run 21 to 35 lines because of a fixture or an expected array, listed in [design/6-test-helpers.md](design/6-test-helpers.md). useRecordingLevel.test holds two fake classes the hook builds together. Scenario: a reader checks what a case expects.

- Suppress: the literal stays inside the case it explains.
- Hoist: the literal moves to a const above the describe, and the reader scrolls between them.

| Option   | Cost                                     |
| -------- | ---------------------------------------- |
| Suppress | Eleven comments in sub-spec 6            |
| Hoist    | The case and its expectation split apart |

Recommend suppressing.

### Assumptions

- Whichever of this sub-spec, sub-spec 1 and sub-spec 5 merges second resolves the import lines the moves change in their files, listed in [7-tasks.md](7-tasks.md) step 1.
- Sub-spec 5's C13 calls StreamMedians.describeFigures at transcript/models/stream-medians.ts, as its 2-source-fixes.md names it, checked 2026-12-14.
- Sub-spec 1's type-aware fallow clears StepRange's and the audio graph's members; any left get a fallow-ignore here.
- Sub-spec 1's 240-line test limit and its `current` filter (D7, D11) have landed before this build.
