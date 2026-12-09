---
created: 2026-12-10
updated: 2026-12-10
---

# Forgetting Earlier Turns: Design Prompt

Hands the design to a fresh session. Spent once the design lands; kept for the record.

```text
Design the spec in docs/spec/2-active/2026-12-09f-forgetting-earlier-turns. This is design only: write no production code and change nothing under src/ or evals/.

Read 1-index.md, 2-requirements.md, 3-decisions.md, then 4-acceptance-criteria.md. D1 to D9 are resolved; implement them, do not reopen them. D5 (the full history as sent, in the transcript) and D9 (a fixed prompt statement, re-recording the release 3 fixture) went against the recommendation, deliberately.

The change: eval cases gain several utterances run live in one session, and the follow-up cases land first. Then a projection from the stored history to what each request sends drops refusals, clips the turn before last and reduces older turns, one level at a time, each judged by an eval run. The stored history stays whole and gains optional marks: refusal, turn start and ending.

Load the sdd skill and run its Write Design workflow, which ends with the stage review and the build handover. Load code-generation before naming anything. Repo conventions: CLAUDE.md and docs/developer/architecture/1-overview.md. The plugin has no logging, so drop design-format.md's Logging section.

Verify before trusting, read 2026-12-10:
- StoredMessages.of (src/session/models/session-snapshot.ts) writes four fields, so a refusal mark is lost on save today; ChatMessage.isRefusal exists only in memory.
- SessionRepository.currentTurnNumber counts every user message, a correction from ModelService.correctAnswer included. Out of scope to fix, but the projection must not inherit it.
- An empty reply ends as TurnEndingKind.Failed in TurnEndingService, and stores nothing; so do exhausted and stuck.
- ModelService passes chatHistory.length to TranscriptRepository.recordCall, and the transcript is not saved.
- The user's utterance is appended in EditEngine before the turn runs, so its ending is unknown when it is stored.

The decision with teeth is the shape of the marks and where the ending mark lives. The turn-start mark, the refusal mark and the ending mark decide how the projection finds turn boundaries, and ChatMessage is immutable and SessionRepository append-only. The design should say which message carries each mark, how the ending reaches it without rewriting a stored message, and how a history with marks on only its later turns is projected.

Secondary: the multi-utterance case syntax, which should fit conversation-parser.ts's existing shape, and the D9 prompt statement, whose wording is a behaviour change judged by its own eval run.

Plan unit tests against src/session/tests/session-snapshot.test.ts and session-repository.test.ts, src/engine/tests/conversation-turn-runner-endings.test.ts and conversation-turn-runner-answer-correction.test.ts, src/model/prompt/tests/prompt-factory.test.ts and system-prompt.test.ts, and the tests under src/testUtils/evals/case and src/testUtils/evals/run.

Run bun run test and bun run typecheck rather than bun run verify: verify reformats the whole repo.

Where the spec is wrong against the code, say so and fix the spec, rather than designing around it.
```
