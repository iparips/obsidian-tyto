---
created: 2026-12-15
updated: 2026-12-15
---

# Changed Signatures

Each on a class the library's build creates or moves, under scripts/code-health-report. New classes are in [09-interfaces.md](09-interfaces.md).

```javascript
// runner/report-config.mjs: STEP_SWITCHES gains 'judge'; DEFAULT_SETTINGS gains
//   judgeModel: 'claude-opus-5-5', judgeMaxFiles: 30, judgeSkipRules: []
// runner/step-outcomes.mjs: the note becomes a parameter.
static ofSwitchedOff(note = 'switched off in report.config.mjs') {}
// runner/tool-paths.mjs: resolve's result gains claude, a path or null.
static findOnPath(name, pathVariable) {}  // (new) the first executable of that name in the PATH's folders, or null
// runner/setup-facts.mjs: read takes env; its facts gain claudeVersion (string | null) and rubric ({ dir, hasSkill } | null).
static read(root, packageDir, tools, env) {}
// runner/report-doctor.mjs: no base revision turns the judge switch's check off; the switch map gains judge: claude.
static examine({ settings, tools, facts, root, baseRevision }) {}
// runner/report-steps.mjs: the step shape gains disabledReason?, which runStep passes to ofSwitchedOff.
// report-page/scope-files.mjs (new method, and a parameter on list)
static isInScope(path, config) {}
static list(root, config, onlyPaths = null) {}
// report-page/categories.mjs: CATEGORIES gains the conformance entry.
// report-page/file-findings.mjs (new method)
static fromJudge(findingsJson) {}
// report-page/report-inputs.mjs: read takes changeSet, null without --base; returns conformance and changeSet.
static read({ outcomes, windows, out, root, config, changeSet }) {}
// report-page/page-data.mjs: build's data gains changeSet and judge. Signature unchanged.
// report-page/priorities-markdown.mjs (new methods)
static describeChangeSet(data) {}         // [] without a change set
static describeConformance(data) {}       // [] when the judge is off
// report-page/report-page-writer.mjs: write takes changeSet and passes it to ReportInputs.read.
static write({ outcomes, dates, windows, out, root, config, changeSet }) {} // async as the library leaves it
// report-page/page/toolbar.mjs: createStatus adds the change set and judge clauses. Signature unchanged.
// report-page/page/details-pane.mjs: createCategory shows a notInScope cell's note when it has one. Signature unchanged.
// report-page/page-data.mjs: collectSources gains conformance; a scope file judge.skipped names gets a notInScope cell with its reason.
```
