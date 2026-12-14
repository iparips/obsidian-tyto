---
created: 2026-12-14
updated: 2026-12-14
---

# New Interfaces: Data And Levels

The modules are .mjs with no types, like report.mjs. The blocks below are TypeScript declarations of their shape, for reading; none is written as a .d.ts.

## The Data Shape The Page Reads

PageData.build returns it, and the page parses it from the report-data tag.

```ts
type BandLevel = 'none' | 'moderate' | 'high'
type CategoryId =
  'complexity' | 'duplication' | 'unused' | 'security' | 'hotspots' | 'changes' | 'eslint'
type WindowName = 'week' | 'month' | 'quarter' | 'year' | 'all'

// A value with its band, or why there is none.
type Cell = { value: number; band: BandLevel } | { state: 'notRun' | 'notInScope' }
type Finding = { line: number | null; title: string; message: string; group: string }
// Counts kept beside the percentage, so the page can combine a folder's files as istanbul does.
type CoverageMetric = { covered: number; total: number; pct: number }
type Coverage = Record<'statements' | 'branches' | 'functions' | 'lines', CoverageMetric> & {
  untestedFunctions: { line: number; name: string | null }[] // null for istanbul's anonymous
  uncoveredLines: [number, number][] // runs, first and last line
}
type InputStatus = { ran: boolean; step: string; outcome: string; note: string }

type FileEntry = {
  path: string // repo-relative, src/engine/turn/model-service.ts
  isTest: boolean
  lines: number
  coverage: Coverage | { state: 'notRun' | 'notInScope' }
  coverageHref: string | null // coverage/src/engine/turn/model-service.ts.html
  crap: { max: number; label: string | null } | null
  cells: Record<'complexity' | 'duplication' | 'unused' | 'security' | 'eslint', Cell> &
    Record<'hotspots' | 'changes', Record<WindowName, Cell>>
  // Windowed like the cells, since a file's hotspot differs per window. changes is always empty.
  findings: Record<'complexity' | 'duplication' | 'unused' | 'security' | 'eslint', Finding[]> &
    Record<'hotspots' | 'changes', Record<WindowName, Finding[]>>
}

type ReportData = {
  generatedOn: string
  windows: { name: WindowName; since: string }[]
  inputs: Record<string, InputStatus> // keyed by step name, plus changes-week and so on for the git logs
  categories: Category[]
  files: FileEntry[]
}
```

## scripts/report-page, Run By The Report

categories.mjs (new): the one list of categories, levels and wording. Declaration only.

```ts
type Category = {
  id: CategoryId
  label: string // 'Complexity and coverage'
  // The inputs key naming why a cell is not run; a windowed one adds -week and so on: 'fallow-hotspots', 'changes'.
  input: string
  windowed: boolean // hotspots and changes
  folder: 'sum' | 'highest'
  moderate: number
  high: number
  legend: string // 'Ochre: highest CRAP 10. Red: any finding, or CRAP 30.'
}
export const CATEGORIES: Category[] // in the order and with the levels in 3-data.md
export const CRAP_LABELS: { from: number; label: string }[] // 30 no test coverage, 10 low
```

band.mjs (new)

```ts
export class Band {
  static ofValue(category: Category, value: number): BandLevel
  static ofComplexity(findingCount: number, crapMax: number | null): BandLevel
  // fallow's security severities: low and medium are moderate, high and critical high.
  static ofSecurity(severities: string[]): BandLevel
}
```

The modules that write this shape are in [6-modules.md](6-modules.md), and those that read it in [7-page-modules.md](7-page-modules.md).
