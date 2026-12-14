---
created: 2026-12-14
updated: 2026-12-14
---

# New Interfaces: The Report's Modules

The report's modules, in build order. The page's are in [7-page-modules.md](7-page-modules.md). Shapes named here, such as Finding and Cell, are in [5-data-shape.md](5-data-shape.md).

## scripts/report-page, The Rest

```ts
// scope-files.mjs (new)
export class ScopeFiles {
  static list(root: string): { path: string; lines: number; isTest: boolean }[]
  static isTest(path: string): boolean
}
// change-counts.mjs (new): null for a window whose git log failed.
export class ChangeCounts {
  static read(dates: Record<WindowName, string>): Record<WindowName, Map<string, number> | null>
  static parse(nameOnlyLog: string): Map<string, number>
}
// coverage-summary.mjs (new)
export class CoverageSummary {
  static build(fileCoverage: IstanbulFileCoverage): Coverage
  // Sums each metric's counts before dividing; the page calls it for a folder.
  static combine(coverages: Coverage[]): Coverage
}
// file-findings.mjs (new): each returns findings keyed by repo-relative path.
export class FileFindings {
  static fromHealth(health: object): Map<string, Finding[]>
  static fromDupes(dupes: object): Map<string, Finding[]>
  static fromDeadCode(deadCode: object): Map<string, Finding[]>
  static fromSecurity(security: object): Map<string, Finding[]>
  static fromHotspots(hotspots: object): Map<string, Finding[]>
  static fromEslint(report: object[], root: string): Map<string, Finding[]>
}
// report-inputs.mjs (new): a JSON is null when its step did not run.
export class ReportInputs {
  static read(
    outcomes: Map<string, StepResult>,
    windows: WindowName[],
    out: string,
    root: string,
  ): ReportInputs
  // Plain fields: scope, health, hotspots (per window), dupes, deadCode, security, eslint, coverage, statuses.
}
// page-data.mjs (new)
export class PageData {
  static build(
    inputs: ReportInputs,
    changes: Record<WindowName, Map<string, number> | null>,
    root: string,
    dates: Record<WindowName, string>,
  ): ReportData
}
// page-html.mjs (new)
export class PageHtml {
  static build(data: ReportData): Promise<string>
  // Writes every < as \u003c, so no message closes the data tag.
  static escapeJson(json: string): string
  // Closes off </script and </style inside the inlined bundle and stylesheet.
  static escapeScript(text: string): string
}
// report-page-writer.mjs (new): the step's whole body.
export class ReportPageWriter {
  static write(run: {
    outcomes: Map<string, StepResult>
    dates: Record<WindowName, string>
    windows: WindowName[]
    out: string
    root: string // the repo root: report.mjs passes process.cwd(), since bun run starts it there
  }): Promise<void>
}
```

StepResult is report.mjs's results map entry as it is today: ran, fatal, outcome, code, seconds, note.
