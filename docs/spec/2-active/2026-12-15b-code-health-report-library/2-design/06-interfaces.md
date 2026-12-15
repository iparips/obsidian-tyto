---
created: 2026-12-15
updated: 2026-12-15
---

# Interfaces

Plain .mjs, so types sit in comments. In build order. Paths are under scripts/code-health-report.

## runner/report-config.mjs (new)

```javascript
export const STEP_SWITCHES = ['coverage', 'fallow-health', 'fallow-hotspots', 'fallow-dupes',
  'fallow-dead-code', 'fallow-architecture', 'fallow-security', 'fallow-viz', 'eslint']
// Today's Tyto values, so a repo that sets nothing gets what Tyto got.
export const DEFAULT_SETTINGS = Object.freeze({ sourceRoot: 'src', sourceFiles: ['**/*.{ts,tsx}'],
  excludedFiles: ['**/*.d.ts'], testFiles: ['**/*.{test,spec}.{ts,tsx}'], outDir: 'reports',
  eslintConfig: null, eslintRuleWeights: {}, steps: { /* every switch: true */ } })

export class ReportConfig {
  // The default export, or null when there is no file, so the bin can say so. Throws what the import throws.
  static async load(root) {}                // Promise<object | null>
  static findProblems(raw, root) {}         // string[], empty when valid
  static applyDefaults(raw) {}              // settings: every key of DEFAULT_SETTINGS
}
```

## runner/tool-paths.mjs (new)

```javascript
export class ToolPaths {
  // packageUrl is the package's own import.meta.url, a parameter so tests can start elsewhere.
  static resolve(root, packageUrl) {}       // { fallow, fallowTypeAware, eslint, vitest }, each a path or null
  static findBin(packageName, fromFile) {}  // the bin's absolute path, or null when unresolved
}
```

## runner/step-outcomes.mjs (new)

classify moves here from the bin, with FINDINGS_TOOLS, and gains the output check.

```javascript
export class StepOutcomes {
  static classify(step, exit) {}            // { outcome, ran?, fatal?, code, note? }, as today
  static ofSwitchedOff() {}                 // { outcome: 'off', ran: false, fatal: false, note }
  static ofToolNotFound(step, root) {}      // { outcome: 'failed', fatal: true, note naming the tool and root }
}
```

## runner/report-steps.mjs (new)

```javascript
// A step: { name, tool, command, args, env?, needs?, timeout?, output?, off? }
export class ReportSteps {
  static build({ settings, dates, windows, tools }) {} // steps, report-page excluded
}
```

## bin/code-health-report.mjs (moved from scripts/report.mjs)

No exports. A null load prints the no-file line from [04-config.md](04-config.md) and checks {}. OUT becomes settings.outDir after loading; buildSteps, eslint, fallow and classify leave for the classes above. runStep and runProcess change as [05-runner-and-page.md](05-runner-and-page.md) says, and runProcess spawns `step.command` with `env: { ...process.env, ...step.env }`. report-page passes settings as config.

## report-page/finding-weights.mjs (new)

WEIGHTS moves here from priority-ranking.mjs. LIGHT_FINDINGS moves too, holding only the untested-function entry.

```javascript
export const WEIGHTS = { /* today's six categories */ }
export const LIGHT_FINDINGS = [ /* the untested function entry */ ]

export class FindingWeights {
  constructor(eslintRuleWeights) {}         // { [ruleId]: number }, from settings
  getWeight(finding) {}                     // config's rule weight, else LIGHT_FINDINGS, else WEIGHTS
  describe() {}                             // the score line's list of weights
}
```

## Changed Signatures In report-page (existing files)

```javascript
// scope-files.mjs: testFiles becomes the settings it reads four values from.
static list(root, config) {}
// change-counts.mjs: the pathspec in place of 'src', and git run in root rather than the cwd.
static read(dates, sourceRoot, root) {}
static readWindow(since, sourceRoot, root) {}
// report-inputs.mjs: returns sourceRoot beside scope. Signature unchanged.
// page-data.mjs: build's data gains sourceRoot. Signature unchanged.
// page-html.mjs: no longer async. bundleFile defaults to dist/page.js beside report-page.
static build(data, bundleFile = PAGE_BUNDLE) {}
// priority-ranking.mjs: weigh leaves for FindingWeights.getWeight.
static rank(files, isTest = false, weights = new FindingWeights({})) {}
static score(file, weights = new FindingWeights({})) {}
// priorities-markdown.mjs: describeWeights leaves for FindingWeights.describe.
static render(data, weights = new FindingWeights({})) {}
static describeUsage(weights) {}
// report-page-writer.mjs: builds FindingWeights from config.eslintRuleWeights for
// PrioritiesMarkdown.render, passes config.sourceRoot and root to ChangeCounts.read, and calls PageHtml.build without await.
```

## Changed Signatures In report-page/page (existing files)

```javascript
// folder-tree.mjs: every caller passes data.sourceRoot.
static build(files, scope, sourceRoot) {}
```

FolderTree.build's callers: map-pane.mjs:40, tree-pane.mjs:14, url-state.mjs:53, details-pane.mjs:18 and toolbar.mjs:85, each passing data.sourceRoot, and every test call in folder-tree, treemap-layout and details-pane tests passing 'src'. Toolbar.findNearest and UrlState.read keep their signatures.
