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

### D1.5: Which tsconfig and completeness does type-aware mode take? [resolved 2026-12-14, build]

tsconfig.type-aware.json at best effort. Settled in the build by step 3's rule: a union-variant finding cleared, so the mode stays.

With tsconfig.json as the design wrote it, the companion resolved nothing: TypeScript 7 removes `moduleResolution: node` and loads no @types by default, so every query stopped on a blocking diagnostic. tsconfig.type-aware.json extends tsconfig.json with bundler resolution and the node types. tsc 5.9.3 and 7.0.2 both pass it, and tsc and the editor keep reading tsconfig.json unchanged.

`"require": "complete"` fails its gate on every run, with the companion working. health's coupling query is partial for want of a package API entry point, and dead-code abstains on 19 members reached by dynamic access. Sub-spec 6's gate would never pass, so the key takes fallow's default, best effort. A missing companion then shows in the report as the 32 members it clears returning, not as a failed step.

| Option                   | Cost                                                                   |
| ------------------------ | ---------------------------------------------------------------------- |
| tsconfig.type-aware.json | One root file that only fallow reads                                   |
| Change tsconfig.json     | The repo's compiler and editor change resolution for an analysis tool  |
| Drop the mode            | 32 member findings stay and take D5's suppressions in sub-specs 2 to 4 |

### D1.6: Does fallow's large-function check reach tests? [open: built as recommended, for the user to confirm]

Not their describe blocks. fallow 3.57.0 lists no large function at all while scripts/ is analysed; ignorePatterns removes it, and the check then reports 226, 218 of them describe callbacks. The ESLint report skips those for the reason it states, so a health thresholdOverride lifts maxUnitSize for the TESTS globs. The six source functions it reports stay: each is already over ESLint's 20-line limit, so the fix that clears one clears both. Owners: search-section.ts is sub-spec 4's; SessionPanel, panel-reducer and the three hooks are sub-spec 3's.

### Assumptions

Checked in the build, 2026-12-14, with fallow-type-aware 3.57.0 installed:

- It installs through bun on macOS. The ubuntu-latest runner is unchecked until the next report job; if it fails there, the mode goes.
- Type-aware mode clears 32 of the 51 unused class members, every union variant in 2-report-config.md's table among them.
- It also clears all 28 unused types: an exported type named in an exported signature counts as public API. Unexporting one would raise a private-type-leak finding instead, which the report does not rank.
- health's findings are identical with and without the mode.
- A type-aware run of dead-code or health takes about a second, well inside the two-minute step timeout.
- bun nests typescript 7.0.2 under node_modules/fallow-type-aware; the root keeps 5.9.3, so typecheck is unchanged.
