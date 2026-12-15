---
created: 2026-12-14
updated: 2026-12-14
---

# Reviews: Fixing The Report Findings

## Requirements Review

2026-12-14: not ready. Ready once the user settles D8 and D9; both since resolved.

### Req-1: Concurrent sub-specs all edit wiring [fixed]

D4 said each concurrent sub-spec owns its files. src/wiring/engine-factory.ts holds the only production new TurnRunnerFactory, and session-panel-props-builder.ts constructs 13 session classes, so sub-specs 2 to 4 must edit wiring.

Fixed: D4 has each sub-spec edit wiring's construction sites for what it reshapes, sub-spec 5 owns wiring's own findings, and the assumption names wiring as a collision point.

### Req-2: "Suite passes unchanged" cannot hold [fixed]

Reshaping a constructor changes every test calling it; grep finds 20 test files constructing the classes in question.

Fixed: 1-requirements/2-requirements.md now allows call sites and setup to change, and forbids changing an assertion.

### Req-3: Sub-spec 4's file count is wrong [fixed]

D4 said 27 files; the report gives model 14, search 8, settings 5 and five single-digit packages, 33 in all.

Fixed: D4 says 33.

### Req-4: Acceptance criterion promises steps on screen [fixed]

2-vocabulary.md marks a turn step as not on screen; the panel shows progress lines.

Fixed: the criterion says progress lines.

### Req-5: Gate's relation to test code unstated [parked]

Test files carry 207 ESLint findings owned by 2026-12-14c-fixing-test-findings, which says it shares this gate. Nothing says whether sub-spec 5 waits for it.

Parked: D8.

### Req-6: Folders already over 10 files [parked]

src/engine/tools, engine/turn, session/transcript and session/views are already past the skill's 10-file limit, and scope only covered folders a split pushes over.

Parked: D9.

### Req-7: Loop rule clashes with the existing no-restricted-syntax block [fixed]

eslint.config.mjs line 78 already sets no-restricted-syntax for .tsx files, and a second block for the rule replaces the first's options.

Fixed: the eslint.config.mjs reference says to merge the loop rule into that block.

### Req-8: Stale figures [fixed]

The requirements said 79 coverage findings where the report says 90; Priority 3 lacks complexity and no-param-reassign; Priority 1 and 2 span eight packages, not seven; wiring has partial coverage; decision headings were out of order.

Fixed: each figure corrected and the decisions reordered.

## Requirements Review (round 2)

2026-12-14: not ready. This round reviewed the test-code requirements while they were a separate spec, 2026-12-14c-fixing-test-findings, before the user merged it here. Ready once the user settles D9; since resolved.

### Req-9: Dead-member check used a private method [fixed]

The criterion added an unused private method; fallow 3.57.0 does not report unused private members, shown by a scratch run.

Fixed: the criterion uses a public method and says why.

### Req-10: Per-line naming suppressions fail the main lint [fixed]

eslint.config.mjs does not run @typescript-eslint/naming-convention, so an eslint-disable comment for it fails `--max-warnings 0` as an unused directive, shown by a scratch test.

Fixed: D13 lands the comments in sub-spec 6, with the rule's promotion.

### Req-11: Test gate rested on an open decision in the source spec [fixed]

The test spec shared a gate the source spec's D8 had not settled, and its baseline assumption contradicted D2.

Fixed: the merge settles D8 as one gate for both; the stale assumption is gone.

### Req-12: anEngine's users were split across groups [fixed]

edit-engine.test.ts missed the edit-engine-\* glob, and three conversation-turn-runner tests also build through anEngine.

Fixed: the merge puts all 20 anEngine test files in sub-spec 2 (D16).

### Req-13: The test-to-source clone needs a source edit [fixed]

summary-markdown.ts clones TranscriptMetadata's private streamMedians, a source file.

Fixed: In Scope has the sub-spec owning the source side expose it first; sub-spec 5 waits on sub-spec 3 for that one file.

### Req-14: D6 misstated the rule config [fixed]

The naming rule lives in one shared RULES object, and `current` is already exempt per D7.

Fixed: D13's options name the shared rule and drop `current`.

### Req-15: D3 misdescribed how the evals config names its files [fixed]

suite.eval.ts is reached through a glob, not by path.

Fixed: D15 says so, and declares the eval files by the same glob.

### Req-16: Worktrees planned by default [rejected]

The test spec planned worktrees, which the user's rules allow only when asked.

Rejected: the user asked for parallel sessions; the root assumption has the user request a worktree when starting each one, and falls back to running in sequence.

### Req-17: Out of Scope was thin [fixed]

Tests folders past 10 files and the eval case files were unaddressed.

Fixed: Out of Scope names both, and D9 says a tests folder follows its package.

### Req-18: Stale decision text [fixed]

D1 described the report config in the present tense as it was before commit 38db90f; D7 ended on a recommendation it no longer took.

Fixed: D10 and D12 read as records.

## Requirements Review (round 3)

2026-12-14: not ready. This round reviewed the merged spec. Ready once the user settled D17, which they did the same day.

### Req-19: The fallow gate would fail on findings outside src [parked]

The report ranks src only, but bare fallow also reports scripts, root configs, version-bump.mjs's two command-injection candidates, dependency hygiene, and a duplicate export in src the report misses.

Parked: D17.

### Req-20: Scope contradicted D7 and D11 [fixed]

In Scope said no limit is raised and Out of Scope excluded limit changes, while D11 raises the test file limit and D7 adds a filter; `current` was listed as a source suppression.

Fixed: both bullets name the two config changes sub-spec 1 makes, and `current` is the filter's.

### Req-21: Folder counts ignored the repo's counting rule [fixed]

1-overview.md's Size section counts files only, exempting index.ts and tests: engine/turn 12, session/transcript 12, session/views 14, engine/tools 10. src/engine/tests holds 51, not 63.

Fixed: D9, D6, In Scope and sub-spec 2 use those counts; engine/tools is at the limit, not past it.

### Req-22: No doc lists session's layout [fixed]

7-the-panel.md has no folder table; only 4-the-turn.md lists engine's.

Fixed: In Scope and sub-spec 3 add a session folders table to 7-the-panel.md.

### Req-23: Line-count ratios do not reproduce under cloc [rejected]

cloc gives 22,366 test lines and an engine ratio of 2.2, against D11's 20,364 and 2.7.

Rejected: D11 states its own method, non-blank lines not opening with a comment marker; cloc counts differently. Both give about two to one, so the 240 limit stands.

### Req-24: builders.ts does not top the test ranking [fixed]

It ranks second; edit-engine.test.ts is first. It has the highest CRAP.

Fixed: the requirements say highest CRAP.

### Req-25: D9 sat after D16 [fixed]

Fixed: the decisions run open first, then D1 to D16 in order.
