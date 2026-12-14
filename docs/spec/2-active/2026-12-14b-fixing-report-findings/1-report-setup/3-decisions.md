---
created: 2026-12-14
updated: 2026-12-14
---

# Decisions: Sub-spec 1, Report Setup And Shared Test Helpers

Requirements decisions are the parent's, D1 to D17 in [../3-decisions.md](../3-decisions.md). These are the design's, numbered D1.n so none clashes with the parent's.

## Design

### Decisions

### D1.1: Is the obsidian mock split into one file per class? [resolved 2026-12-14]

Split it. The user: the module's shape is not lost, because the files stay in one package. design/3-test-helpers.md gives the layout.

src/testUtils/\_\_mocks\_\_/obsidian.ts is the module vitest loads wherever code imports obsidian. It holds eight classes, most a line or two long (Plugin is empty), beside the interfaces and functions of the same module. max-classes-per-file flags it.

Scenario: a test needs the mock's Notice to record one more field.

- Keep together: the reader opens one file that mirrors the obsidian module, finds Notice on line 58, and edits it.
- Split: obsidian.ts becomes a list of re-exports from eight class files and one for the rest; the reader follows the re-export to notice.ts.

| Option         | Cost                                                                   |
| -------------- | ---------------------------------------------------------------------- |
| Keep, suppress | One disable and enable pair around the classes, with its reason        |
| Split          | Nine new files for about 50 lines of class; the module's shape is lost |

No genuine fix: the split only moves lines, and no change gets cheaper. The suppression cannot land now: the main lint does not run the rule, so a disable comment fails it as unused, and eslint-comments requires an enable pair. It lands in sub-spec 6, with the rule's promotion, as D13's do.

Non-blocking: it changes only sub-spec 6. Recommend keeping the file whole and suppressing, in sub-spec 6.

### D1.2: Is twoSteps left over 20 lines? [resolved 2026-12-14]

Keep it whole and suppress, in sub-spec 6. The user: it is easy enough to follow.

twoSteps in src/testUtils/transcript-documents.ts returns one fixture: two glob steps as panel entries, history, recorded steps and an ending. aGlobLine takes it from 36 lines to about 24, still over the 20-line limit.

Scenario: a test about transcript steps needs a third step.

- Keep as one literal: the reader sees the whole fixture in one place and adds the step to each of its four lists.
- Split out the history: twoSteps calls twoGlobHistory once, and the reader opens both to see the fixture.

| Option           | Cost                                                          |
| ---------------- | ------------------------------------------------------------- |
| Keep, suppress   | One disable line with its reason                              |
| Split a part out | A part called once from one place, which the parent rules out |

Non-blocking: it changes only sub-spec 6. Recommend keeping it and suppressing in sub-spec 6. The rule is tests/max-lines-per-function, which the main lint does not define until then, so a comment now fails lint on an unknown rule.

### D1.3: Does FakeMarkdownLeaf take a listener in place of two callbacks? [resolved 2026-12-14]

The listener, LeafListener. The user took the recommendation.

FakeMarkdownLeaf's constructor takes five parameters, one over max-params. Two are callbacks, a load and a save, that its one caller, FakeMarkdownLeaves, always passes together.

Scenario: a test needs a leaf to report a third event, such as a close.

- Listener: LeafListener gains recordClose, FakeMarkdownLeaves implements it, and the constructor is unchanged.
- Suppress: a sixth constructor parameter, and a second arrow function at the one construction site.

| Option   | Cost                                                           |
| -------- | -------------------------------------------------------------- |
| Listener | A one-implementer interface; two private methods become public |
| Suppress | The constructor stays at five; the next event makes it six     |

Non-blocking: either answer is one commit, step 8 of the build, which takes the recommendation unless the user says otherwise. Recommend the listener: the two callbacks are one concept, what the leaf tells the tabs holding it, and a new event then touches the interface rather than the constructor.

### D1.4: Does documentOf's options type get a name? [resolved 2026-12-14]

TranscriptCase. The user took the recommendation.

documentOf in src/testUtils/transcript-documents.ts builds a transcript from what a case states. Its options are typed inline, nine lines of the function's 25, so the function is over 20.

Scenario: a reader writing a new transcript test wants to know what a case can state.

- Named interface: TranscriptCase lists the eight fields above documentOf, and documentOf takes one.
- Suppress: the reader reads the inline type inside the function's signature, as today.

| Option         | Cost                                                        |
| -------------- | ----------------------------------------------------------- |
| TranscriptCase | One exported interface; 11 test files' call sites unchanged |
| Suppress       | One disable line, landing in sub-spec 6                     |

Non-blocking, as D1.3: step 9 takes the recommendation unless the user says otherwise. Recommend TranscriptCase: the file's own comment already names the concept, a document built from what a case states, and the interface gives it the name a reader searches for.

### Assumptions

- fallow-type-aware 3.57.0 installs through bun on macOS and on the ubuntu-latest runner, as fallow does. If the CI install fails, the report job fails on its first fallow step, and the build drops the mode as below.
- Type-aware mode clears at least one union-variant finding in 2-report-config.md's table. Unverified: the design session could not download the companion. If it clears none, the build removes the package and the typeAware key, records that here, and every union variant takes D5's suppression in its owning sub-spec.
- The typeAware key reaches fallow health as well as dead-code: health turns on type-aware coupling, and with require complete and no companion both exit 2. Health's findings are assumed unchanged by it, since coupling is a section the report does not rank. If the build's report run shows health findings moving, the mode goes, as above.
- A type-aware run of dead-code and of health each fits the report's two-minute step timeout, scripts/report.mjs line 158. If not, the build raises the timeout for those two steps, the one script change this sub-spec allows.
- fallow-type-aware 3.57.0 depends on typescript 7.0.2, so a second TypeScript lands in node_modules under it. tsc and the editor keep resolving the repo's own 5.x, since the companion's copy nests. If bun hoists 7.0.2 to the top level instead, typecheck changes compiler, and the mode goes.
