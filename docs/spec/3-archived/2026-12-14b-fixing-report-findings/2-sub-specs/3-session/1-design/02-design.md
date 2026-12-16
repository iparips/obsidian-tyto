---
created: 2026-12-14
updated: 2026-12-14
---

# Design: Session

## Goal

Clear the findings in src/session's 37 source and 22 test files without changing behaviour. Each fix either names a concept the code already had, makes a likely change touch one place, or lets a test reach a branch it could not. A finding only a line-moving fix would clear becomes a proposed suppression in [11-decisions.md](11-decisions.md).

## Files

- [03-folders.md](03-folders.md) - the folder splits, the folders table for 7-the-panel.md, and the import lines outside session that move
- [04-panel-state.md](04-panel-state.md) - the reducer, panel state, the session channels and the dead instructions channel
- [05-transcript.md](05-transcript.md) - the transcript's record values, its turn and step sections, and the medians sub-spec 5 needs
- [06-views.md](06-views.md) - the panel components and hooks
- [07-test-helpers.md](07-test-helpers.md) - the shared panel harness and progress line builder, and how the long test files split
- [08-suppressions.md](08-suppressions.md) - every finding left to a suppression: the ESLint ones handed to sub-spec 6, the fallow and coverage ones landing here
- [09-unit-tests.md](09-unit-tests.md) - the tests each change adds, moves or splits
- [10-tasks.md](10-tasks.md) - the build order, and the fixes held for the user's review

## How Each Fix Is Judged

Every Today | New table carries a Gain line naming one of the parent's three tests:

- Find: a reader finds a behaviour faster, because a name says what a block does or a concept gets its own class.
- Change: a likely change touches fewer places.
- Test: a test reaches a branch it could not.

Mechanical fixes carry none: an export nothing imports dropped, a Fn suffix, a loop written as forEach. They follow the code-generation skill's conventions rather than the readability bar.

## The Answer On PanelReducer And SessionPanel

PanelReducer.reduce splits by action family, five unions with a reducer each, and reduce dispatches on the family. Finding one case is no faster than today: it is a grep either way, and now one hop further. What gets faster is the family: every way a turn ends sits in one switch that settles the asked entries once, where today five cases each repeat it. The gain is real but partial; the user took the split in D3.1.

SessionPanel's body loses runTurn to a useTurnRunner hook that declares its own ports, the repo's hook pattern. That is a genuine Find gain, and it brings the file under 120 lines. The 76 lines left are seven hook calls, five handlers and the markup of three regions. Splitting further passes hook results through props, which only moves lines. Under D3.8 a component is held to 60 lines, so SessionPanel is the one component left over; D3.3 proposes suppressing it, the entry-lines switch, and any of the four long hooks the build finds no real seam in.

## Out Of Scope

- src/wiring's own findings, including session-panel-props-builder.ts's: sub-spec 6. This sub-spec edits that file's import lines and the instructions channel's seven lines (D3.2).
- The clone's test side in src/testUtils/evals/page/summary-markdown.ts: sub-spec 5 deletes it once StreamMedians.describeFigures lands.
- ESLint suppression comments: sub-spec 6 writes them with the rules' promotion, per [08-suppressions.md](08-suppressions.md).
- Union variants' unused members elsewhere, the obsidian mock's own findings: sub-specs 2, 4 and 1.

## References

- [../../../1-requirements/2-requirements.md](../../../1-requirements/2-requirements.md) - In Scope, the genuine-fix bar
- [../../../1-requirements/4-decisions.md](../../../1-requirements/4-decisions.md) - D3 (the owl), D5 (union members), D7 (`current`, resolveFn), D9 (folders), D11 (240-line tests), D13 (faked API names), D17 (TurnSpendReport)
- reports/priorities.md, 2026-12-14 - source entries 6 to 97 and test entries T3 to T115 under src/session
- docs/developer/architecture/1-overview.md - Entering A Package, and the import rule in eslint.config.mjs lines 52 to 63
- docs/developer/architecture/7-the-panel.md - gains the folders table
