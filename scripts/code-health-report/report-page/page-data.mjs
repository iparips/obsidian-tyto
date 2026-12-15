import { join } from 'node:path'
import { Band } from './band.mjs'
import { CATEGORIES, CRAP_LABELS } from './categories.mjs'
import { CoverageSummary } from './coverage-summary.mjs'
import { FileFindings } from './file-findings.mjs'

const NOT_RUN = { state: 'notRun' }
const NOT_IN_SCOPE = { state: 'notInScope' }
const FIXED = ['complexity', 'duplication', 'unused', 'security', 'eslint']
const CATEGORY = Object.fromEntries(CATEGORIES.map((category) => [category.id, category]))

// Joins every input per file in scope: a cell per category, the findings, coverage and CRAP.
export class PageData {
  static build(inputs, changes, root, dates) {
    const sources = PageData.collectSources(inputs, changes, root)
    return {
      generatedOn: new Date().toLocaleDateString('sv-SE'),
      windows: Object.entries(dates).map(([name, since]) => ({ name, since })),
      sourceRoot: inputs.sourceRoot,
      inputs: { ...inputs.statuses, ...PageData.getChangeStatuses(changes) },
      categories: CATEGORIES,
      files: inputs.scope.map((file) => PageData.buildFile(file, sources, root)),
    }
  }

  // Each source is null when its input did not run.
  static collectSources(inputs, changes, root) {
    const read = PageData.readIfRan
    const perWindow = (readFn) =>
      PageData.perWindow(Object.keys(inputs.hotspots), (w) => read(inputs.hotspots[w], readFn))
    return {
      complexity: read(inputs.health, FileFindings.fromHealth),
      crap: read(inputs.health, (health) => PageData.mapByPath(health.file_scores, 'crap_max')),
      duplication: read(inputs.dupes, FileFindings.fromDupes),
      unused: read(inputs.deadCode, FileFindings.fromDeadCode),
      security: read(inputs.security, FileFindings.fromSecurity),
      eslint: read(inputs.eslint, (report) => FileFindings.fromEslint(report, root)),
      hotspots: perWindow(FileFindings.fromHotspots),
      scores: perWindow((json) => PageData.mapByPath(json.hotspots, 'score')),
      changes,
      coverage: inputs.coverage,
    }
  }

  static readIfRan(input, readFn) {
    return input ? readFn(input) : null
  }

  // A CRAP outside coverage scope is fallow scoring a file no test run measured, so it goes (D2).
  static buildFile(file, sources, root) {
    const inScope = PageData.isInCoverageScope(file, sources.coverage, root)
    const crapMax = inScope ? (sources.crap?.get(file.path) ?? null) : null
    return {
      ...file,
      coverage: PageData.buildCoverage(file, sources.coverage, root),
      coverageHref: inScope ? `coverage/${file.path}.html` : null,
      crap: crapMax === null ? null : PageData.buildCrap(crapMax),
      cells: PageData.buildCells(file, sources, crapMax),
      findings: PageData.buildFindings(file, sources),
    }
  }

  static buildCells(file, sources, crapMax) {
    const windows = Object.keys(sources.changes)
    const countCell = (id, counts) =>
      PageData.perWindow(windows, (w) => PageData.buildCountCell(id, counts[w], file.path))
    return {
      ...Object.fromEntries(
        FIXED.map((id) => [
          id,
          PageData.buildCell(id, PageData.findFindings(sources[id], file), file, crapMax),
        ]),
      ),
      hotspots: countCell('hotspots', sources.scores),
      changes: countCell('changes', sources.changes),
    }
  }

  // The findings the details panel lists: empty where the input did not run, which its cell says.
  static buildFindings(file, sources) {
    const windows = Object.keys(sources.changes)
    return {
      ...Object.fromEntries(
        FIXED.map((id) => [id, PageData.findFindings(sources[id], file) ?? []]),
      ),
      hotspots: PageData.perWindow(
        windows,
        (w) => PageData.findFindings(sources.hotspots[w], file) ?? [],
      ),
      changes: PageData.perWindow(windows, () => []),
    }
  }

  static findFindings(byPath, file) {
    return byPath ? (byPath.get(file.path) ?? []) : null
  }

  static buildCell(id, findings, file, crapMax) {
    if (findings === null) return NOT_RUN
    return { value: findings.length, band: PageData.getBand(id, findings, crapMax) }
  }

  static getBand(id, findings, crapMax) {
    if (id === 'complexity') return Band.ofComplexity(findings.length, crapMax)
    if (id === 'security') return Band.ofSecurity(findings.map((finding) => finding.group))
    return Band.ofValue(CATEGORY[id], findings.length)
  }

  // A file absent from a window's hotspots or git log has 0 there.
  static buildCountCell(id, counts, path) {
    if (counts === null) return NOT_RUN
    const value = counts.get(path) ?? 0
    return { value, band: Band.ofValue(CATEGORY[id], value) }
  }

  // Vitest lists every file its coverage include matches, run or not, so a missing file is out of scope.
  static isInCoverageScope(file, coverage, root) {
    return coverage !== null && join(root, file.path) in coverage
  }

  static buildCoverage(file, coverage, root) {
    if (coverage === null) return NOT_RUN
    const fileCoverage = coverage[join(root, file.path)]
    if (!fileCoverage) return NOT_IN_SCOPE
    return CoverageSummary.build(fileCoverage)
  }

  static buildCrap(max) {
    return { max, label: CRAP_LABELS.find((level) => max >= level.from)?.label ?? null }
  }

  static getChangeStatuses(changes) {
    return Object.fromEntries(
      Object.entries(changes).map(([w, counts]) => {
        const step = `changes-${w}`
        const failed = { ran: false, step, outcome: 'failed', note: 'git log failed' }
        return [step, counts ? { ran: true, step, outcome: 'ran', note: '' } : failed]
      }),
    )
  }

  static perWindow(windows, buildFn) {
    return Object.fromEntries(windows.map((w) => [w, buildFn(w)]))
  }

  // fallow leaves an empty array out of its JSON.
  static mapByPath(entries = [], field) {
    return new Map(entries.map((entry) => [entry.path, entry[field]]))
  }
}
