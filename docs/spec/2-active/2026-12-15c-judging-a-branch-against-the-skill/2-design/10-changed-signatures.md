---
created: 2026-12-15
updated: 2026-12-16
---

# Changed Signatures

Each on a class or constant the library's build created, under scripts/code-health-report. Each class shows only the members this change touches, with a trailing comment saying new or what changed. New classes are in [09-interfaces.md](09-interfaces.md).

## Runner

```javascript
// runner/report-config.mjs
export const STEP_SWITCHES // gains 'judge'
export const DEFAULT_SETTINGS // gains JUDGE_DEFAULTS
const CHECKS // gains JUDGE_CHECKS

// judge/judge-settings.mjs (new)
export const JUDGE_DEFAULTS // judgeModel: 'claude-opus-5-5', judgeMaxFiles: 30, judgeSkipRules: []
export const JUDGE_CHECKS // each judge setting's check, by name
class JudgeSettings {
  static checkModel(value) {} // each check returns its problems, string[], as checkMaxFiles and checkSkipRules do
}

// runner/step-outcomes.mjs
class StepOutcomes {
  static switchedOff(reason = 'switched off in report.config.mjs') {} // gains reason, which becomes the outcome's note
}

// runner/tool-paths.mjs
class ToolPaths {
  static resolve(root, packageUrl) {} // its result gains claude, a path or null
  static findOnPath(name, pathVariable) {} // new: the first executable of that name in the PATH's folders, or null
}

// runner/setup-facts.mjs
class SetupFacts {
  static read(root, packageDir, tools, env) {} // gains env; versions gains claude (string | null, from claude --version) and the facts gain rubric ({ dir, hasSkill } | null) and claudeHasSafeMode
  static readClaudeHasSafeMode(claude) {} // new: whether claude --help lists --safe-mode; null without claude or when --help fails
}

// runner/tool-checks.mjs
class ToolChecks {
  static checkClaude(tool, steps, tools, facts) {} // new: a claude without --safe-mode fails when the judge runs, else reads off
}

// runner/report-doctor.mjs
class ReportDoctor {
  static examine({ settings, tools, facts, root, baseRevision }) {} // gains baseRevision: none turns the judge switch's check off; the switch map gains judge: claude
  static renderDiagnosis({ checks, raw, settings, problems, baseRevision }) {} // gains baseRevision: none lists judge as off, running only with --base
}
```

A step is a plain object, built by ReportSteps (Report) and the bin, so it has no class. Its shape gains disabledReason?, which the bin's runStep function passes to StepOutcomes.switchedOff (Report). The judge step is the only one to set it, per [06-compliance.md](06-compliance.md).

## Report Page

```javascript
// report-page/categories.mjs
export const CATEGORIES // gains the compliance entry

// report-page/scope-files.mjs
class ScopeFiles {
  static isInScope(path, config) {} // the library's, gains the sourceRoot check
  static list(root, config, onlyPaths = null) {} // gains onlyPaths
}

// report-page/file-findings.mjs
class FileFindings {
  static fromJudge(findingsJson) {} // new
}

// report-page/report-inputs.mjs
class ReportInputs {
  static read({ outcomes, windows, out, root, config, changeSet }) {} // gains changeSet, null without --base; returns compliance and changeSet
}

// report-page/page-data.mjs
class PageData {
  static build(inputs, changes, root, dates) {} // unchanged signature; its data gains changeSet and judge
  static collectSources(inputs, changes, root) {} // unchanged signature; gains ComplianceCells.collectSources's two sources
}

// report-page/compliance/compliance-cells.mjs (new)
class ComplianceCells {
  static collectSources(compliance) {} // { compliance, unjudged }, each null when the judge did not run
  static buildUnjudgedCell(file, unjudged) {} // a notInScope cell noting why judge.skipped names the file, or {}
}

// report-page/priorities-markdown.mjs
class PrioritiesMarkdown {
  static describeChangeSet(data) {} // new: [] without a change set
}

// report-page/compliance/compliance-markdown.mjs (new)
class ComplianceMarkdown {
  static describe(data) {} // priorities.md's compliance section; [] when the judge is off
}

// report-page/report-page-writer.mjs
class ReportPageWriter {
  static write({ outcomes, dates, windows, out, root, config, changeSet }) {} // gains changeSet, passed to ReportInputs.read; async as the library leaves it
}

// report-page/page/status-line.mjs (new)
class StatusLine {
  static create(data) {} // the library's Toolbar.createStatus, moved out of Toolbar, with the change set and judge clauses
}

// report-page/page/details-pane.mjs
class DetailsPane {
  static createCategory(category, node, files, view) {} // unchanged signature; shows a notInScope cell's note when it has one
  static getNotInScopeNote(category, node, files, view) {} // new: a folder takes its files' note when every one has one
}
```
