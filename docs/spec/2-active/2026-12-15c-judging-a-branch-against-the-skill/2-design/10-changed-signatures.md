---
created: 2026-12-15
updated: 2026-12-15
---

# Changed Signatures

Each on a class or constant the library's build created, under scripts/code-health-report. Each class shows only the members this change touches, with a trailing comment saying new or what changed. New classes are in [09-interfaces.md](09-interfaces.md).

## Runner

```javascript
// runner/report-config.mjs
export const STEP_SWITCHES // gains 'judge'
export const DEFAULT_SETTINGS // gains judgeModel: 'claude-opus-5-5', judgeMaxFiles: 30, judgeSkipRules: []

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
  static read(root, packageDir, tools, env) {} // gains env; versions gains claude (string | null, from claude --version) and the facts gain rubric ({ dir, hasSkill } | null)
}

// runner/report-doctor.mjs
class ReportDoctor {
  static examine({ settings, tools, facts, root, baseRevision }) {} // gains baseRevision: none turns the judge switch's check off; the switch map gains judge: claude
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
  static collectSources(inputs, changes, root) {} // unchanged signature; gains compliance, and a scope file judge.skipped names gets a notInScope cell with its reason
}

// report-page/priorities-markdown.mjs
class PrioritiesMarkdown {
  static describeChangeSet(data) {} // new: [] without a change set
  static describeCompliance(data) {} // new: [] when the judge is off
}

// report-page/report-page-writer.mjs
class ReportPageWriter {
  static write({ outcomes, dates, windows, out, root, config, changeSet }) {} // gains changeSet, passed to ReportInputs.read; async as the library leaves it
}

// report-page/page/toolbar.mjs
class Toolbar {
  static createStatus(data) {} // unchanged signature; adds the change set and judge clauses
}

// report-page/page/details-pane.mjs
class DetailsPane {
  static createCategory(category, node, files, view) {} // unchanged signature; shows a notInScope cell's note when it has one
}
```
