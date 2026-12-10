---
created: 2026-12-10
updated: 2026-12-10
---

# Forgetting Earlier Turns: Build Order

Each commit leaves bun run test and bun run typecheck green on its own. Commit 2 and commits 4 to 8 each end with an eval run of the whole suite and the follow-up cases. The build stops there: Ilya pushes and runs the Evals workflow (.github/workflows/evals.yml) on GitHub, and the next commit starts only once Ilya reports every case that passed before still passes. Not bun run verify, which reformats the whole repo; any reformatting it makes is its own whitespace commit.

0. Rename TurnRepository to CurrentTurnRepository (D13): the class, its file, its test file, every field, parameter and local named after it, and the docs [design/9-references.md](design/9-references.md) lists. No behaviour changes. Done when grep -rnw 'TurnRepository\|turnRepository' src docs CLAUDE.md, and a search for a file named turn-repository, find nothing outside docs/spec/3-archived and this spec folder.
1. Several-utterance cases. EvalCase.utterances, when.utterances, turn N sections, reply.contains, TurnRecord, TurnDriver over several utterances, PanelRecorder.recordUtterance, CaseChecker per turn, CheckedAssertion.inTurn, the three printers. The ten existing cases move from when.utterance to a list of one. Docs: evals/2, 3, 5 and 6, per [design/8-docs.md](design/8-docs.md). Tests: [unit-tests/7-eval-case-parsing.md](unit-tests/7-eval-case-parsing.md) and [unit-tests/8-eval-runs-and-checks.md](unit-tests/8-eval-runs-and-checks.md). Touches src/testUtils, evals/cases and the eval docs.
2. The two follow-up cases, which-notes-swim and heading-level-two, in evals/cases/following-up, and the group in EVAL_GROUP_ORDER. The baseline run is on today's history: every follow-up case passes before anything below lands. Ilya runs it, with EVAL_CASE for one case at a time where a case needs settling. One that does not is a follow-up problem that exists already, fixed or recorded per the assumption in [3-decisions.md](3-decisions.md).
3. The history as turns. HistoryTurn and SessionHistory in src/model/history, SessionRepository's prefix and turns with startTurn, recordTurnEnding and sessionHistory, StoredMessage's three fields with ofHistory and toHistory, currentTurnNumber counting turns (D12), TurnEndingService.recordEnding, the runner, EditEngine, the snapshot factory and the restore in wiring. Nothing sent changes. Docs: architecture/7-the-panel.md and the model rows of architecture/1-overview.md. Tests: [unit-tests/2-stored-marks.md](unit-tests/2-stored-marks.md) and [unit-tests/3-recorded-endings.md](unit-tests/3-recorded-endings.md).
4. The prompt statement (D9). EarlierTurnsSection, SystemPrompt, the release 3 fixture re-recorded, and the CLAUDE.md text in design/8-docs.md. Eval run, judging the wording on its own.
5. Abridging, refusals only. HistoryTurn.withoutRefusals (later withRefusalsShortened, per D6's assumption note in 3-decisions), AbridgedHistory, HistoryAbridger with every finished turn at level one, ModelService, RecordedTurnStep.earlierTurnsSent, recordCall's new parameter, TranscriptEarlierTurns and TranscriptTurnSection. Docs: architecture/5-asking-the-model.md, with the levels yet to land left out of its new section. Eval run.
6. Clipping the turn before last. AbridgedText's clipResult and describeArgument, HistoryTurn.withLongContentClipped and level two. Eval run.
7. Reducing older turns. HistoryTurn.withOnlyUtteranceAndReply, AbridgedText's ending and sources lines, and level three. The new section of 5-asking-the-model.md gains the reduced level. Eval run, with which-notes-swim the case this level is for.
8. The size cap. TURN_SIZE_CAP and the extra level. The new section gains the cap. Eval run.

Commits 5 to 8 take their tests from [unit-tests/4-history-turn.md](unit-tests/4-history-turn.md), [unit-tests/5-history-abridger.md](unit-tests/5-history-abridger.md) and [unit-tests/6-sending-and-recording.md](unit-tests/6-sending-and-recording.md), each the cases for the levels landed so far. Commit 4 takes the SystemPrompt and PromptFactory cases from the last.

A follow-up case that newly fails after a level names that level. Read the transcript's earlier turns as sent for the failing run before changing the level, per [4-acceptance-criteria.md](4-acceptance-criteria.md).

AbridgedText lands with the level that first calls each of its methods, not in commit 5, which calls none of them (changed in the build, 2026-12-10).
