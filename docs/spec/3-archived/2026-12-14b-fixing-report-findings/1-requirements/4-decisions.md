---
created: 2026-12-14
updated: 2026-12-15
---

# Decisions: Fixing The Report Findings

## Decisions

### D1: Which files are in scope? [resolved 2026-12-14]

All 105 source files, every band. The user, adding two conditions on the design: every proposed fix must leave the code easier for a person to read, and any fix that would not is flagged for the user to review rather than built. Later the same day the user sharpened the first: a fix must make readability and maintainability genuinely better, and 1-requirements/2-requirements.md states the test. The tasks are grouped so that blocks of work can run in separate sessions at the same time.

reports/priorities.md sorts the 105 source files with findings into three bands by score. Priority 1 and 2 hold 44 files today; Priority 3 holds 61, mostly one or two findings each. Test files rank separately; D12 covers them.

Nearly every ESLint rule, and every unused-code kind, has findings in Priority 3. So fixing Priority 1 and 2 alone brings no rule to zero, and no rule can then become an error (D2).

Scenario: a later feature adds a for loop to src/search/note-grep.ts, one of the Priority 2 files.

- Priority 1 and 2 only: the report gains a finding and nothing fails, because no-restricted-syntax still fires in Priority 3 files.
- Priority 1 and 2, plus sweeping the mechanical rules to zero everywhere: lint fails on the loop, because that rule was swept and promoted.
- All three bands: lint fails on any rule, but the build touches every file the report lists.

| Option                                   | Cost                                                                      |
| ---------------------------------------- | ------------------------------------------------------------------------- |
| Priority 1 only, 10 files                | Smallest diff; leaves 34 files that rank as fix next                      |
| Priority 1 and 2, 44 files               | No rule reaches zero, so nothing can be gated without a baseline          |
| Priority 1 and 2, plus mechanical sweeps | Most of the 61 Priority 3 files, mostly small edits                       |
| All 105 files                            | Largest diff; reshapes stable Priority 3 files whose findings cost little |

The mechanical rules are those fixed without reshaping a function: unused exports, types and members, the naming convention, loops (no-restricted-syntax and the max-depth they cause), no-param-reassign and max-classes-per-file.

The recommendation was Priority 1 and 2 whole, plus the mechanical sweeps across every file.

### D2: How is a fixed rule kept from creeping back? [resolved 2026-12-14]

Promote at zero, with no baseline. The user: once the findings are fixed, each rule becomes an error and fails the build. With every file in scope, every rule reaches zero, so every rule is promoted: the ESLint rules into eslint.config.mjs, and fallow's checks into verify and CI. A finding the user keeps after a readability review is suppressed in the source with its reason, so it does not hold the gate open. How coverage fails the build is left to the design.

Today the report rules live only in eslint.report.config.mjs, at warn, and the main lint never runs them. fallow runs only inside bun run report, which never fails.

Scenario: a later change adds a sixth constructor parameter to src/engine/tool-dispatcher.ts after this work fixed it.

- Report only: the next report shows the finding; verify and CI pass.
- Promote at zero: rules with no findings become errors in eslint.config.mjs, and fallow dead-code joins verify. max-params still has Priority 3 findings, so it stays report-only and the parameter passes.
- Promote at zero, ratchet the rest: every report rule becomes an error, with today's leftovers recorded in a committed baseline: ESLint's bulk suppressions file and fallow's --baseline. Lint fails because tool-dispatcher.ts has more max-params findings than its baseline allows.

| Option                        | Cost                                                                                       |
| ----------------------------- | ------------------------------------------------------------------------------------------ |
| Report only                   | Findings return unnoticed                                                                  |
| Promote at zero               | Only swept rules are guarded; the shape rules, the costly ones, stay open                  |
| Promote at zero, ratchet rest | Two committed baseline files; a fix must prune them, or the stale entry hides a regression |

The recommendation was promote at zero and ratchet the rest.

### D3: Are the two security findings suppressed or fixed? [resolved 2026-12-14]

Suppressed, each with a fallow-ignore-next-line comment saying why it is safe. The user took the recommendation.

fallow security flags two low-severity candidates for checking, not confirmed defects.

- src/model/providers/mistral-provider.ts line 105: fetch to a template URL. The origin is the API_BASE constant, and both callers pass a literal path.
- src/session/views/TytoOwl.tsx line 46: dangerouslySetInnerHTML. The HTML is the TYTO_OWL_PATHS constant in the same file, which tyto-icon.ts also registers as Obsidian's icon.

Scenario: a reviewer reads the report after this work.

- Suppress with a reason: no security finding shows; each site carries a fallow-ignore-next-line comment saying why it is safe.
- Change the code: the owl becomes JSX paths, losing the single string both the view and the icon share; fetch takes a URL built from a literal. The findings go, and so does the shared constant.

| Option               | Cost                                                                      |
| -------------------- | ------------------------------------------------------------------------- |
| Suppress with reason | A suppression a later change could outgrow, if a path stops being literal |
| Change the code      | Duplicates the owl's paths; a rewrite with no safety gained               |

Recommend suppressing both with a stated reason.

### D4: One spec, or several? [resolved 2026-12-14]

A parent with numbered sub-specs by package, run concurrently where their files allow. The user left the shape open, provided blocks can run concurrently, and then asked for the test-code spec to be merged in, with each sub-spec covering one parallelisable block and the shared files kept at the root. Each package's tests travel with its source, so no two concurrent sub-specs edit the same test. Wiring's construction sites are the exception: each sub-spec edits them for the classes it reshapes.

| Sub-spec                                                                                                      | Source files | Test files | Runs                    |
| ------------------------------------------------------------------------------------------------------------- | ------------ | ---------- | ----------------------- |
| [1 Report setup and shared test helpers](../2-sub-specs/1-report-setup/index.md)                              | 0            | 9          | First, alone            |
| [2 Engine](../2-sub-specs/2-engine/index.md)                                                                  | 31           | 30         | After 1, beside 3 to 5  |
| [3 Session](../2-sub-specs/3-session/index.md)                                                                | 37           | 22         | After 1, beside 2, 4, 5 |
| [4 Model, search, settings and the small packages](../2-sub-specs/4-model-search-and-small-packages/index.md) | 33           | 13         | After 1, beside 2, 3, 5 |
| [5 Eval harness](../2-sub-specs/5-eval-harness/index.md)                                                      | 0            | 37         | After 1, beside 2 to 4  |
| [6 Wiring, main and the gate](../2-sub-specs/6-wiring-and-gate/index.md)                                      | 4            | 4          | Last, alone             |

Counts are files with findings in reports/priorities.md on 2026-12-14. Sub-spec 1 goes first since every other sub-spec reads the report it changes and imports the fakes it fixes. Sub-spec 6 goes last since wiring's builders settle only once 2 to 4 have reshaped the classes they construct, and the gate needs every finding gone.

Priority 1 and 2 span eight of src's eleven packages, and the sweeps reach all eleven. One build session holds the spec, the architecture docs it needs and the code it changes in one context, and 44 files of reshaping may not fit.

Scenario: the build reaches src/session/views after refactoring src/engine and src/wiring.

- One spec: the same session carries the engine context into the views work, and may run out partway through.
- A parent spec with numbered sub-specs by package: a fresh session designs and builds session/ alone, reading only the session docs.
- Sub-specs by rule: one session fixes max-params everywhere, touching engine, wiring, session and search together.

| Option               | Cost                                                                                   |
| -------------------- | -------------------------------------------------------------------------------------- |
| One spec             | Simplest to track; a long build that may not finish in one session                     |
| Sub-specs by package | Three or four design and build rounds; each reads one subsystem doc                    |
| Sub-specs by rule    | A shape fix rarely clears one rule only: splitting a method moves params and lines too |

The recommendation was this folder as the parent, with sub-specs: the mechanical sweeps and gates, engine, session, then the rest.

### D5: Are unused members on union variants suppressed? [resolved 2026-12-14]

Try fallow's type-aware mode first, then suppress whatever it leaves after checking each is called through its union. The user took the recommendation.

Classes such as TargetResolved, NoNoteBound and ResolutionFailed in src/engine/note-binding/target-resolution.ts form a union, TargetResolution. Callers call hasFailed() through the union, so fallow, which does not trace types by default, reports every variant's method as unused. Most of the 28 unused class member findings have this shape; some, such as ToolCall.numberArgument and RecordingAudioGraph's methods, need checking one by one.

Scenario: the build reaches target-resolution.ts with nine unused-member findings.

- Try fallow's --type-aware mode in the report: if it sees calls through the union, the false findings vanish and the real ones stay.
- Suppress per variant: each class gains a fallow-ignore comment naming the union.
- Delete: the methods go, and the union no longer compiles.

| Option             | Cost                                           |
| ------------------ | ---------------------------------------------- |
| Type-aware mode    | Slower report, and it may not cover every case |
| Suppress per class | About fifteen comments, each needing a reason  |

Recommend trying type-aware mode first and suppressing whatever it leaves, after checking each one is called through its union.

### D6: Are declaration-only and prompt-text files split or exempted? [resolved 2026-12-14]

Split, like any other file, with a new package where one is needed. The user, against the recommendation. tool-schemas.ts splits into one file per tool group, in a sub-folder or package of its own, since engine/tools is already at 10 files. search-section.ts splits into several sections, and the every-section fixture proves the prompt's bytes did not move. The release-3 fixture holds no search text, so it cannot.

The code-generation skill exempts declaration-only files, such as schemas and constants, from the 120-line limit. The report config has no such exemption.

- src/engine/tools/tool-schemas.ts: 362 lines of tool schemas, flagged for max-lines.
- src/model/prompt/system-prompt-sections/search-section.ts: one method returning 193 lines of prompt text, flagged for both length rules.

Scenario: the build reaches tool-schemas.ts.

- Exempt: a per-file override in eslint.report.config.mjs, with the skill's exemption as the reason. search-section.ts moves its text into a constant, leaving the method short and the file declaration-only.
- Split: tool-schemas.ts becomes one file per tool group, and search-section.ts several sections, with the prompt fixture proving the bytes did not move.

| Option | Cost                                                               |
| ------ | ------------------------------------------------------------------ |
| Exempt | One override block per file; the report stops flagging them        |
| Split  | More files in engine/tools, already near the 10-file package limit |

The recommendation was exempting both as declaration-only.

### D7: Does the Fn suffix apply to names another API owns? [resolved 2026-12-14]

Exempt `current` in the rule's filter, in both configs, and rename every other flagged name. The user took the recommendation.

The naming rule wants Fn on any parameter or property holding a function. Some flagged names are owned elsewhere: `current` on a Preact ref (useParkedAnswers.ts line 73), and the `resolve` a Promise executor hands over. The rest, such as `listener` and `change`, are ours.

Scenario: the build reaches src/session/views/hooks/useParkedAnswers.ts.

- Rename all: the ref type gains a currentFn field, so it no longer fits Preact's ref, and the hook breaks.
- Exempt owned names: `current` is filtered in the rule; promise executors name their parameter resolveFn, which is ours to name.

| Option           | Cost                                            |
| ---------------- | ----------------------------------------------- |
| Rename all       | Breaks the ref; needs a wrapper type            |
| Exempt `current` | One regex in the rule's filter, in both configs |

Recommend exempting `current` only, and renaming every other flagged name.

### D8: Does the gate wait for test code? [resolved 2026-12-14]

One gate for both, settled by the merge the user asked for: each package's tests are fixed in the sub-spec that fixes its source, so sub-spec 6 promotes every rule once, for source and test code together.

Sub-spec 6 makes every report rule fail the build once source is clean. Test files carry 207 ESLint findings of their own, which were then a separate spec's.

Scenario: sub-spec 6 finishes while the test spec is half done, and someone adds a for loop to a test file.

- Source now, tests later: lint fails a loop in source today. The loop in the test file passes until the test spec promotes the same rules for test code.
- One gate for both: sub-spec 6 waits for the test spec. Neither loop fails until both are done.

| Option                  | Cost                                                    |
| ----------------------- | ------------------------------------------------------- |
| Source now, tests later | Two promotions: the test block in eslint.config.mjs too |
| One gate for both       | Source stays ungated while the test spec runs           |

The recommendation was source now and tests later.

### D9: Are folders already over 10 files split? [resolved 2026-12-14]

Split them, each in the sub-spec that owns its package, with each tests folder following its package's layout. The user took the recommendation.

The code-generation skill caps a folder at 10 files. Counted as docs/developer/architecture/1-overview.md counts, files only with index.ts and tests exempt, three folders are past it today: src/engine/turn holds 12, src/session/transcript 12 and src/session/views 14. src/engine/tools holds 10, at the limit, so any file a split adds there pushes it over. Two test-code folders are past it too: src/testUtils/evals/case holds 12 and src/testUtils/evals/results 11, and sub-spec 5 splits them. The report does not measure folder size, so no finding names them.

Scenario: sub-spec 2 splits a class in src/engine/turn, adding a file.

- Split them: engine/turn becomes sub-folders, and 4-the-turn.md lists the new layout.
- Leave them: the file joins engine/turn, now 16 files.

| Option     | Cost                                                                |
| ---------- | ------------------------------------------------------------------- |
| Split them | Four more folder moves, each rewriting imports across its package   |
| Leave them | A folder grows further past the limit with every class a split adds |

A tests folder is not split on its own: src/engine/tests holds 51 files, and it follows its package's layout whichever way this goes.

Recommend splitting them, each in the sub-spec that owns its package: the splits already add files there, and a reader finds a class faster in a smaller folder.

### D10: Do the report's ESLint rules apply to test code? [resolved 2026-12-14]

Both in, with the function-length limit skipping describe callbacks alone. The user, in commit 38db90f: every it, hook and helper is held to 20 lines, and the describe callbacks that were most of the 587 warnings are not. A fourth option, not in the table below.

Before that commit, eslint.report.config.mjs ignored src/\*\*/tests/\*\* and src/testUtils/\*\*, so the 17 ranked test files carried fallow findings only. Run with that config, the rules find 115 over-long functions in testUtils and 472 in tests/ folders, among others: 221 of 315 test files would gain findings.

The source limits fit helpers, which are code like any other. They do not fit a test file, where a describe callback is one function holding every test in it.

Scenario: someone adds a 40-line fake to src/testUtils and a 15-test describe block to a tests/ folder.

- Tests stay out: neither shows in the report.
- testUtils in, tests/ out: the fake shows for max-lines-per-function; the describe block does not.
- Both in, unchanged: both show, and the describe block's finding can only be fixed by splitting the tests across files.

| Option                   | Cost                                                                                    |
| ------------------------ | --------------------------------------------------------------------------------------- |
| Tests stay out           | Helpers grow past the limits the code they build is held to                             |
| testUtils in, tests/ out | Roughly 165 new findings across testUtils, mostly function length; scope grows to match |
| Both in, unchanged       | Several hundred findings, most of them the describe-block shape the rule misreads       |

The recommendation was testUtils in and tests/ out.

### D11: How long may a test file be? [resolved 2026-12-14]

240 lines, twice the source limit, set in the test block of eslint.report.config.mjs. The user took the recommendation.

The test block applies the source file limit, 120 lines. 61 test files exceed it; 16 exceed 240, ten exceed 300, and src/engine/tests/edit-engine-harness.test.ts runs to 947. The code-unit-tests skill sets no file limit.

The repo holds about two lines of test per line of source: 20,364 non-blank, non-comment lines in tests folders against 10,335 in source, 2.8 with src/testUtils counted. engine runs highest at 2.7. A test file covering one source file at the 120-line limit therefore lands near 240.

Scenario: the build reaches src/engine/tests/edit-engine.test.ts, 802 lines in one describe per behaviour.

- 120 lines: it becomes seven or more files, one per describe, each importing shared setup from a new helper.
- 240 lines: it splits in four, along its describe blocks.
- 300 lines: it splits in three.
- No file limit for tests: it stays whole; only its long its and helpers are fixed.

| Option             | Cost                                                                |
| ------------------ | ------------------------------------------------------------------- |
| 120, as source     | 61 files split; shared setup moves into new helpers                 |
| 240, twice source  | 16 files split; the report config gains a test-only limit           |
| 300 for tests      | Ten files split; a test file can hold twice its subject's share     |
| No limit for tests | A test file can grow without bound; a reader scrolls to find a case |

Recommend 240, twice the source limit, set in the test block of eslint.report.config.mjs. It matches the repo's own ratio, so a file past it is testing more than one source file's worth of behaviour.

### D12: Which test files are in scope? [resolved 2026-12-14]

All 115, in groups that can be fixed in parallel. The user. With the two specs merged at the user's request, each package's tests join the sub-spec that fixes its source, and the test-only work becomes sub-specs 1 and 5 (D4).

The report ranks 115 test files: 4 in Priority 1, 35 in Priority 2 and 76 in Priority 3. As in source, every ESLint rule also fires in Priority 3, so fixing the top two bands brings no rule to zero.

Scenario: a later test adds a for loop to a Priority 2 test file this work fixed.

- Priority 1 and 2 only: the report gains a finding and nothing fails.
- Priority 1 and 2, plus the mechanical sweeps: lint fails, if the gate promotes the swept rules for test code.

| Option                                   | Cost                                                             |
| ---------------------------------------- | ---------------------------------------------------------------- |
| Priority 1 and 2, 39 files               | No rule reaches zero, so nothing can be gated without a baseline |
| Priority 1 and 2, plus mechanical sweeps | Most of the 76 Priority 3 files, mostly small edits              |
| All 115 files                            | Splits every long test file, whatever D5 settles                 |

Mechanical means as in D1's options: unused code, naming, loops, no-param-reassign and max-classes-per-file.

The recommendation was Priority 1 and 2, plus the mechanical sweeps.

### D13: May a fake keep a name the API it fakes owns? [resolved 2026-12-14]

Taken by default: the recommendation below, with no answer from the user.

The Fn rule flags function-valued properties. A fake has to use the faked API's names: `onstop` on a fake MediaRecorder in recorder.test.ts, `close` on a fake AudioContext in useRecordingLevel.test.ts. D7 already exempts a ref's `current` in the shared rule. The rule's on-prefix filter misses `onstop`, being lowercase.

Scenario: the build reaches src/recorder/tests/recorder.test.ts.

- Rename: the fake's `onstopFn` is never called by the recorder, which sets `onstop`, and the test fails.
- Suppress per line: an eslint-disable comment naming the faked API.
- Filter by name: the shared rule's filter also skips `^on[a-z]+$` and `close`.

| Option         | Cost                                                                          |
| -------------- | ----------------------------------------------------------------------------- |
| Rename         | Breaks the fakes                                                              |
| Suppress       | A comment per site                                                            |
| Filter by name | A wider filter in the shared rule; a function of ours named close also passes |

Recommend suppressing per line, naming the faked API: the sites are few, and a filter would hide our own names too. The comments land in sub-spec 6, with the rule's promotion into eslint.config.mjs: before then the main lint, which does not run the rule, fails on an unused disable directive.

### D14: How are unused members on fakes handled? [resolved 2026-12-14]

Taken by default: the recommendation below, with no answer from the user.

21 of the 31 unused findings are members of fakes, such as FakeVault.cachedRead and FakeWorkspace.getLeaf. A fake reaches production cast to the Obsidian type it stands in for: FakeVault.asVault() returns `this as unknown as Vault`, and the other fakes do the same. Production then calls vault.cachedRead, and fallow cannot connect that call to FakeVault.

Scenario: the build reaches src/testUtils/fake-vault.ts, with five members reported unused.

- Delete them: tests that reach cachedRead through production code fail with "not a function".
- Suppress per file: each fake carries one fallow-ignore-file comment for unused class members, saying that production calls them through the Obsidian type.
- Declare the shape: the fake implements Pick of the Obsidian type over the members it fakes, so the compiler checks each one, and the suppression comment still goes in.

| Option            | Cost                                                                      |
| ----------------- | ------------------------------------------------------------------------- |
| Delete            | Breaks tests                                                              |
| Suppress per file | Hides a member that really is dead, if one is                             |
| Declare the shape | Larger edit per fake; Obsidian's types may not fit a minimal fake exactly |

Recommend suppressing per file, after checking with grep that production code calls each member. A member nothing calls is deleted.

### D15: How are the evals' entry files declared to fallow? [resolved 2026-12-14]

Taken by default: the recommendation below, with no answer from the user.

fallow reports src/testUtils/evals/suite.eval.ts and node-window.ts as unused files. vite.evals.config.mts names node-window.ts as a setup file and reaches suite.eval.ts through the glob src/testUtils/evals/\*\*/\*.eval.ts, but fallow reads only the main Vitest config.

Scenario: a later change adds a second evals setup file.

- A fallow config file listing the evals entries: the new file joins that list, or fallow reports it.
- A fallow-ignore-file comment in each: the new file reports as unused until someone adds the comment.

| Option                | Cost                                                    |
| --------------------- | ------------------------------------------------------- |
| fallow config entries | The repo's first fallow config file                     |
| Ignore comment        | A comment per file, stating something the config states |

Recommend a fallow config file declaring the entries, the eval files by that same glob so a new one needs no edit. It lands in sub-spec 1 with the other fallow settings.

### D16: Is anEngine refactored now, or after the engine refactor? [resolved 2026-12-14]

Taken by default, then settled by the merge: anEngine is reshaped in sub-spec 2, alongside the constructors it mirrors, and sub-spec 1 fixes builders.ts's clone and unused type. All 20 test files that build through anEngine sit in sub-spec 2.

anEngine in src/testUtils/builders.ts builds an engine the way EngineFactory does, passing TurnRunnerFactory its 15 constructor arguments. The engine sub-spec reshapes both, so anEngine changes again when that lands.

Scenario: this spec reshapes anEngine, then the engine sub-spec splits TurnRunnerFactory.

- Now: anEngine is rewritten twice; the second time to new constructors.
- After: anEngine is rewritten once, alongside the constructors it mirrors. The rest of this spec ships first.

| Option | Cost                                                              |
| ------ | ----------------------------------------------------------------- |
| Now    | Double work on the highest-ranked test file                       |
| After  | The Priority 1 test file stays listed until the engine work lands |

Recommend after: fix builders.ts's clone and unused type now, and reshape anEngine with the engine sub-spec.

### D17: How far does the fallow gate reach? [resolved 2026-12-14]

Gate src only. The user took the recommendation: the fallow config limits the gate to src, sub-spec 3 fixes the duplicate export, and scripts, root configs, package.json and version-bump.mjs are left to a follow-up spec.

The report ranks files under src only, but fallow, run bare as verify would run it, checks the whole repo. On 2026-12-14 its raw output held findings no sub-spec owns:

- Eleven unused files: eslint.report.config.mjs, version-bump.mjs, vite.evals.config.mts and eight under scripts/report-page/page, all loaded by a tool or a page rather than imported.
- Two medium command-injection candidates at version-bump.mjs lines 106 and 107.
- Unused devDependencies fallow and tslib, an unlisted vite and an unlisted claude binary, and LINE_COVERAGE_FLOOR unused in scripts/report-page/coverage-gaps.mjs.
- Three CRAP findings under scripts.
- A duplicate export, TurnSpendReport, in src/session/models/panel-state.ts and src/session/session-listeners.ts, inside src but missing from reports/priorities.md.

Scenario: sub-spec 6 adds fallow to verify after every listed file is clean.

- Gate src only: the fallow config limits the checks to src, verify passes, and the findings outside src stay where they are. Sub-spec 3 fixes the duplicate export.
- Gate the whole repo: verify fails until scripts, the root configs and package.json are clean, so sub-spec 6 also owns those, and version-bump.mjs's security candidates are checked and fixed or suppressed.

| Option              | Cost                                                                                                  |
| ------------------- | ----------------------------------------------------------------------------------------------------- |
| Gate src only       | Scripts and dependencies stay unguarded; the release script's findings go unexamined                  |
| Gate the whole repo | Sub-spec 6 grows by the scripts, the release script and package.json; the report still ranks only src |

Blocks sub-spec 6's design and the fallow config sub-spec 1 writes. Sub-specs 2 to 5 do not depend on it.

Recommend gating src only, with the duplicate export added to sub-spec 3, and the rest of the repo as a follow-up spec. Fixing the release script is a change to how releases run, not a refactor, and it deserves its own review.

## Assumptions

- The unit suite covers most files being changed well enough to catch a behaviour change: 37 of the 44 Priority 1 and 2 files have 90 percent line coverage or more. The report now lists coverage gaps as findings, so the seven below, src/main.ts at 0 percent among them, carry their gaps in reports/priorities.md. If a refactor lands where no test reaches, tests come first for that file.
- Splitting a class to meet max-params, rather than wrapping its parameters in one options object, is what the skill means. Its rules say a parameter used by one method marks a class to extract, and a value bundles only parameters that travel together. If that leaves a wiring constructor over 4, the design flags it for the user's readability review rather than reaching for an options bag.
- bun run report's ranking is stable enough to work from: ties break by path, so the same tree gives the same order. If a fix reorders files mid-build, the work follows the file list fixed by D1, not the live ranking.
- Concurrent sub-specs each run in their own git worktree, which the user asks for when starting each session. The repo's rule is one session per checkout, and two bun run report runs in one tree delete each other's output, so without worktrees sub-specs 2 to 5 run one after another and only the order survives.
- Concurrent sub-specs collide only at construction sites and test setup: src/wiring/engine-factory.ts and session-panel-props-builder.ts, and the src/testUtils builders, which sub-spec 1 settles before the others start. Each is a call-site edit, so the later merge resolves it by hand. If a collision reshapes logic rather than a call, the two sub-specs run in sequence instead.
- fallow's unused findings in testUtils are reliable apart from the fakes and the entry files: the six unused types are exported and used only within their own file, so dropping the export fixes them. If fallow --trace shows an outside use, the finding is a false positive and is suppressed with its reason.
