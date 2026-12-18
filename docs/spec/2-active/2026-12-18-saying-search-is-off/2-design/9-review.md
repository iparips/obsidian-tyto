---
created: 2026-12-18
updated: 2026-12-18
---

# Review: Saying Search Is Off, Design

## Design Review

2026-12-18. Reviewer verdict: not ready. Eight findings fixed and one rejected; the design is ready.

### Des-1: A TurnOpener construction site was missing [fixed]

aTurnOpener in src/testUtils/engine/engine-builders.ts:143 passes `parts.harnessToolsService.hasSearchEnabled()` as a boolean, and the design named four sites, not five.

Fixed: 5-settings.md lists it, and build step 2 names five sites.

### Des-2: Build step 1 was not green [fixed]

The main.test.ts case tying the prompt's link to SETTINGS_TAB_ACTION was planned in step 1, but the link enters the prompt only in step 3.

Fixed: the case lands in step 3, in 2-design.md and unit-tests/4-link-and-tools.md.

### Des-3: Changed methods had no test heading [fixed]

SkillSection.build, HarnessToolsService.hasSearchEnabled, HarnessToolsFactory.buildHarnessTools and EngineFactory.buildTurnFactory changed with no heading, and nothing tested that the wiring hands TurnOpener a live read.

Fixed: each has a heading; an EngineFactory test turns search on after the engine is built and checks resolve_date names the daily note.

### Des-4: AGENTS.md's fixture history goes stale [fixed]

AGENTS.md:106-107 names only the earlier-turns statement as a change to the fixture.

Fixed: 7-docs.md gives its replacement sentence.

### Des-5: A line number had drifted and a reference was wrong [fixed]

harness-builder.ts:56 is `catalogue,`, the boolean is at :57; system-prompt.ts:33 and :42 already pass searchEnabled.

Fixed: both references corrected.

### Des-6: Methods named without their class [fixed]

5-settings.md and 6-evals.md named registerObsidianProtocolHandler, open, openTabById, hasSearchEnabled and readBoolean bare.

Fixed: each carries its class.

### Des-7: Private helpers had no stub [rejected]

The reviewer asked for stubs of ToolCatalogue.describeForSearch, ModelsRole.searchRules, QuestionSection.commandsOnlyRules, SkillSection.searchNoteRules and searchOffNoteRules, and GivenParser.parseSearchEnabled.

Rejected: design-format.md keeps private helpers out of New Interfaces, as the builder's to choose. The prose says what each returns, which the tests assert.

### Des-8: Text-generation breaches [fixed]

Over-long sentences and a 116-word paragraph in 2-design.md, 3-prompt-changes.md and 4-fixture.md; unpadded tables; code mentions with no system; unit-tests/2-prompt.md over the file limit after the fixes.

Fixed: sentences split, tables padded with systems in a column or heading, and the test plan split into six files.

### Des-9: index.md did not list the test plan's files [fixed]

Only unit-tests/1-index.md was linked.

Fixed: index.md links all six.
