---
created: 2026-12-10
updated: 2026-12-10
---

# Forgetting Earlier Turns: Design

Eval cases gain several utterances run live in one session, then a projection from the stored history to what each request sends abridges the turns before the last. SessionRepository holds the history as turns with their endings, and session.json keeps every message with optional marks.

- [2-overview.md](2-overview.md) - goal, behaviour change, the sequence of one ask, and what is out of scope
- [3-turns.md](3-turns.md) - the history held as turns with their endings, the marks on disk, and how a partly marked record reads
- [4-levels.md](4-levels.md) - what each level sends, and the lines abridging adds
- [5-abridging-types.md](5-abridging-types.md) - the projection's types, where ModelService calls it, and landing it a level at a time
- [6-transcript-and-prompt.md](6-transcript-and-prompt.md) - the history as sent in the transcript (D5), and the fixed prompt statement (D9)
- [7-eval-cases.md](7-eval-cases.md) - the several-utterance case syntax, the per-turn checks, and the four follow-up cases
- [8-docs.md](8-docs.md) - replacement text for the docs the change makes stale
- [9-references.md](9-references.md) - every site the design touches, by file and line

The unit-test plan is in [../unit-tests/1-index.md](../unit-tests/1-index.md), and the build order in [../7-tasks.md](../7-tasks.md).
