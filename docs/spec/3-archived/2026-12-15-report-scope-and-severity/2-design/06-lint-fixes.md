---
created: 2026-12-15
updated: 2026-12-15
---

# Lint Fixes

eslint.config.mjs stops exempting the harness source, per D6, and the 41 errors that exposes are fixed in the same commit, so verify never fails between them. Re-measured on 2026-12-15 with a scratch config: 41 errors in 18 files, 40 of them no-restricted-imports and one no-unnecessary-type-assertion.

## The Three Exemptions

- Line 54, the package-import rule's ignore. It is not about test code: it exists because src/testUtils has no index. It becomes literal globs, outside TEST_FILES, keeping today's exemption for the harness's tests folders and suite.eval.ts: `['src/testUtils/*.{ts,tsx}', 'src/testUtils/!(evals)/**', 'src/testUtils/evals/**/tests/**', 'src/**/*.eval.ts']`. Its comment gains one line: the harness source enters packages through their index, as any source does.
- Line 92, the test-double type rules: files becomes TEST_FILES, imported from test-files.mjs.
- Line 134, the TFile cast rule: files becomes TEST_FILES.

Lines 92 and 134 lose src/testUtils/evals and gain nothing else: their tests glob already reached every tests folder, and the harness held the only *.eval.ts. Dropping the harness tests and entry file from line 54's exemption would add 26 more errors, in 13 test files that D6 does not name.

## The 40 Imports

Each import moves to the package's index.ts, or to a models file by path, which the rule allows. Seven symbols are not yet exported by their package, so the fix adds them, through the subfolder index where the subfolder has one, per docs/developer/architecture/1-overview.md's Entering A Package.

Lines per package, 40 in all:

| Package  | Lines | Exports to add                                                    |
| -------- | ----- | ----------------------------------------------------------------- |
| model    | 11    | none                                                              |
| settings | 4     | none                                                              |
| engine   | 15    | TOOL_SCHEMAS, PositionConverter, AnswerRequest                    |
| session  | 7     | PanelReducer, Transcript                                          |
| wiring   | 3     | EngineFactory, EngineAskers                                       |

- model: TurnEndingKind on 6 lines; ChatProvider, ChatStreamListener and OfferedTools from the index, ChatMessage and ChatTurn from model/providers/models/ by path, on 5. The two lines importing both kinds split in two.
- engine: TurnResult, TurnProgressPublisher, ChoiceRequest, NoteChoiceService, UserQuestionService, EditEngine and SessionRepository are exported already. TOOL_SCHEMAS goes through engine/tools/index.ts from ./schemas/tool-schemas, PositionConverter through engine/note-editing/index.ts, AnswerRequest through engine/waiting/index.ts, and each then through engine/index.ts.
- session: SessionListeners, SessionProgress, TranscriptRepository and TranscriptSourceBuilder are exported already. PanelReducer goes through a new session/panel-reducer/index.ts, Transcript through session/transcript/index.ts, and both then through session/index.ts.
- wiring: PluginScope is exported already. EngineFactory and EngineAskers go into wiring/index.ts from ./engine-factory.

## The Type Assertion

src/testUtils/evals/case/case-fields.ts line 71 returns `list as string[]` after an every() whose predicate TypeScript already narrows on. The fix drops the assertion.

## What The Fixes Leave Alone

- turn-driver.ts and scripted-answerer.ts still construct EngineFactory and PluginScope outside src/wiring. That rule is not linted, and the architecture overview leaves testUtils undecided on it.
- Importing wiring's index loads the session and settings views, through SessionLeaf and SessionController. A scratch test on 2026-12-15 imported it under vite.evals.config.mts's node environment and node-window.ts, and it loaded, so the eval suite still starts.
- No harness file moves or splits. Sub-spec 5 of 2026-12-14b-fixing-report-findings owns that.
