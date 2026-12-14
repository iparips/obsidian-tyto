---
created: 2026-12-14
updated: 2026-12-14
---

# Reviews: Sub-spec 1, Report Setup And Shared Test Helpers

## Design Review

2026-12-14. Verdict: not ready, on eight findings. All are now fixed, one partly: the type-aware run stays unverified for the build to settle. Ready, with D1.1 to D1.4 non-blocking.

### Des-1: Decisions all open, none marked non-blocking [fixed]

D1.1 to D1.4 were open with no blocking state, and build steps 8 and 9 turn on D1.3 and D1.4.

Fixed: each is marked non-blocking. D1.1 and D1.2 change only sub-spec 6, and the build takes D1.3 and D1.4's recommendations unless the user says otherwise.

### Des-2: Type-aware mode reaches fallow health too [fixed]

With require complete and no companion, the reviewer's scratch run had fallow health exit 2 as well as dead-code: the key turns on type-aware coupling in the report's fallow-health step.

Fixed: 2-report-config.md says so, and 3-decisions.md assumes health's findings are unchanged, with the timeout assumption covering both steps.

### Des-3: Type-aware's effect on union variants is unverified [fixed]

The reviewer installed fallow-type-aware 3.57.0 in a scratch folder, and running fallow against it was refused, as it was in the design session. The package depends on typescript 7.0.2.

Fixed in part: the second TypeScript is an assumption with its consequence. The run itself stays the build's step 3, which keeps the mode only if a finding clears.

### Des-4: Docs carried no replacement text [fixed]

The Docs section described the change to docs/developer/3-code-health-report.md lines 56 and 58 without giving the text.

Fixed: 2-report-config.md gives both bullets' new text, including the Fn rule's exemptions.

### Des-5: Unit-test plan missing headings for changed methods [fixed]

FakeVault.process and folderPaths, FakeWorkspace's four renamed methods, FakeMarkdownLeaves.leafOf, recordLoad, recordSave, and twoSteps had no entry.

Fixed: 6-unit-tests.md has a heading for each, naming the tests that cover it.

### Des-6: Index linked files not yet written [fixed]

1-index.md linked 0-prompt-build.md and 9-reviews.md before either existed.

Fixed: both are written.

### Des-7: Small factual errors [fixed]

documentOf and twoSteps have 11 test files, not 12; aGlobLine leaves twoSteps near 24 lines, not 21; skill-repository.test.ts reaches two folder levels and three edit-engine tests build a SkillRepository too; each harness builder spans 18 lines.

Fixed: each figure corrected where it appeared.

### Des-8: A checkable assumption left as an assumption [fixed]

The reviewer grepped production code for all 21 fake members and found a caller for each.

Fixed: the assumption is removed; build step 7 still re-greps before adding the comments.

## Build

2026-12-14. Every task landed, one commit each, bun run verify green on each.

### Report Totals

bun run report against the commit before this sub-spec, then after its last commit.

| Count               | Before | After |
| ------------------- | ------ | ----- |
| Source files listed | 105    | 97    |
| Test files listed   | 115    | 86    |
| Source unused       | 59     | 11    |
| Test unused         | 31     | 0     |
| Source complexity   | 2      | 8     |
| Test eslint         | 207    | 153   |

The nine files hold only what task 11 expects: anEngine's CRAP, length and complexity in builders.ts, and twoSteps's length in transcript-documents.ts. The seven fakes, their tests and the obsidian mock are off the list.

### Findings Gained Outside This Sub-spec

- Six source functions gained a large-function finding, per D1.6: search-section.ts's rules, SessionPanel, reduce in panel-reducer.ts, useRecording, useRecordingLevel and useEngineEvents. Each already carries the ESLint length finding for the same function.
- None other. A first run showed session-panel-props-builder.ts and instruction-listeners.ts losing coverage; a rerun of the same tree did not. Coverage of the panel's listener props varies between full runs of one tree, 14 or 23 of 33 functions, so their coverage findings can come and go between reports.

### Where The Build Left The Design

- Type-aware mode reads tsconfig.type-aware.json at best effort, not tsconfig.json at complete: D1.5.
- The config lifts fallow's large-function limit for tests: D1.6.
- The mock split showed five members nothing calls, which were deleted with Modal: design/4-obsidian-mock.md.
- Type-aware mode clears 4 of D14's 21 fake members, and the new getFolderByPath test a fifth, so the D14 comments cover 16.

## Notes For The Parent Spec

The parent's root files are not this session's to edit. Each of these is for the user.

- D7 says the `current` filter goes in both configs. eslint.config.mjs does not run the naming rule today, so the second config gains it only when sub-spec 6 promotes the rule.
- D11's limit sits in the test block, whose files include src/testUtils. So the helpers get 240 lines too, which clears builders.ts's, fake-vault.ts's and the obsidian mock's max-lines findings. D10's reasoning held helpers to source limits; D11 as written does not.
- D5 and the design prompt assumed `--type-aware` works out of the box. It needs the fallow-type-aware companion, and without it fallow 3.57.0 silently drops unused types from dead-code's list.
- An ESLint suppression for a report-only rule cannot land before sub-spec 6. Checked on a scratch copy: a disable comment for max-classes-per-file fails the main lint as unused and needs an enable pair, and one naming tests/max-lines-per-function fails as an unknown rule. Any sub-spec planning such a suppression lands it with sub-spec 6, as D13 already does.
- Sub-spec 1 moves seven fakes into src/testUtils/obsidian. A sibling design naming src/testUtils/fake-vault.ts and the like should read the new path.
