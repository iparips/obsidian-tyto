---
created: 2026-12-15
updated: 2026-12-15
---

# Design Review Notes

## Design Review

2026-12-15. Verdict: not ready. Six findings fixed, one rejected with a scratch test, and the index's 3-build/1-prompt.md written at handover, so the stage is ready.

### Des-1: No note for sub-spec 5's redesign [fixed]

The index promised one and the design prompt asked for it. Sub-spec 5's redesign prompt also cites 3-decisions.md, now 1-requirements/3-decisions.md and 2-design/10-decisions.md, and D1 to D5, now D1 to D9.

Fixed: For Sub-spec 5's Redesign, below.

### Des-2: The typed-lint assumption was checkable [fixed]

The reviewer linted an edited vite.config.mts importing a .mjs through stdin under eslint.config.mjs: exit 0, with a control that failed on a missing module.

Fixed: the assumption and its fallback are gone; 2-design/10-decisions.md records the check.

### Des-3: The new doc bullet overclaimed the guard [fixed]

2-design/07-docs.md said the guard fails for any config; it loads only vite.config.mts, eslint.report.config.mjs and report.config.mjs. D1's resolution said the same.

Fixed: both name the three files, and D1 says eslint.config.mjs imports the list unguarded.

### Des-4: Dropping CRAP outside coverage reaches beyond the panel [fixed]

priority-file-markdown.mjs line 18 and coverage-section.mjs lines 42 to 47 read file.crap, so test files lose highest CRAP in priorities.md and in a folder's Coverage section.

Fixed: 2-design/04-scope-setting.md names both; the out-of-scope bullet now says why the Coverage section changes without its code changing.

### Des-5: FileRanking could not count findings, and four plan gaps [fixed]

FileRanking needs DetailsPane.listFindings, which it cannot import. The sort read crap.max on a null crap; the details-pane setup lacked the changes category, state.window and data.inputs; page-data.test.mjs asserts no findings, so gains no overLimitRatio.

Fixed: listFindings moves to FolderTree; the sort reads crap?.max ?? 0; the setup names all three; the page-data claim is gone.

### Des-6: Wiring's index loads Preact views in the eval suite [rejected]

Exporting EngineFactory from wiring/index.ts makes turn-driver.ts load SessionLeaf and SessionController, which import the session and settings views.

Rejected: a scratch vitest run importing src/wiring/index.ts under environment node with node-window.ts as setup, as vite.evals.config.mts runs, passed. 2-design/06-lint-fixes.md records it.

### Des-7: The index lists 3-build/1-prompt.md before it exists [fixed]

Fixed: written at handover.

## For Sub-spec 5's Redesign

What 2026-12-14b-fixing-report-findings/2-sub-specs/5-eval-harness must know when it redesigns from 1-design/02-prompt-redesign.md.

- The decisions are in 1-requirements/3-decisions.md and 2-design/10-decisions.md, not 3-decisions.md, and run D1 to D9. D7 to D9 concern the report's setting and panel, not the harness.
- test-files.mjs decides what is harness source: every file under src/testUtils/evals but tests folders and *.eval.ts. A file the redesign adds directly under src/testUtils, or in another of its folders, is test code. A new folder under src/testUtils/evals is source.
- The report measures harness source with coverage, CRAP from that coverage, and the source limits of 120 lines a file and 20 a function, describe callbacks included. priorities.md gains its coverage gaps too.
- eslint.config.mjs, which verify runs, now holds harness source to the package-import rule and the test-double type rules. A file the redesign moves or splits imports other packages through their index.ts, or a models file by path. Harness tests and suite.eval.ts keep their exemption.
- This build moves 40 harness imports to package indexes and adds seven index exports: TOOL_SCHEMAS, PositionConverter and AnswerRequest from engine; PanelReducer and Transcript from session; EngineFactory and EngineAskers from wiring. Two model import lines split in two. Line numbers in sub-spec 5's findings ledger shift accordingly in the 18 files.
- case-fields.ts line 71 loses its type assertion.
- The harness still constructs EngineFactory and PluginScope outside src/wiring. Nothing lints that rule, and this spec leaves it.
