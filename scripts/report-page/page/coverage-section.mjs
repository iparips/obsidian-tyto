import { CoverageSummary } from '../coverage-summary.mjs'
import { Dom } from './dom.mjs'
import { FolderTree } from './folder-tree.mjs'

const METRICS = ['statements', 'branches', 'functions', 'lines']
const NOT_RUN = { state: 'notRun' }
const NOT_IN_SCOPE = { state: 'notInScope' }

// The selected node's coverage, a folder's combined from its files under the report scope, with
// the highest CRAP beneath it and a link to the vitest page.
export class CoverageSection {
  static create(node, data) {
    const heading = Dom.create('h2', { text: 'Coverage' })
    const coverage = CoverageSection.getCoverage(node)
    if (coverage.state === 'notRun') return [heading, Dom.createNotRun(data.inputs.coverage)]
    if (coverage.state === 'notInScope')
      return [heading, Dom.createNote('Test files have no coverage of their own: not in scope.')]
    return [
      heading,
      CoverageSection.createTable(coverage, CoverageSection.findHighestCrap(node)),
      CoverageSection.createLink(node),
    ]
  }

  // vitest's folder page counts only the files directly in it, where the table counts the subtree.
  static createLink(node) {
    if (!FolderTree.isFolder(node))
      return Dom.create('a', { href: node.coverageHref, text: 'Open in the vitest report' })
    const href = `coverage/${node.path}/index.html`
    return Dom.create('a', { href, text: "Open this folder's own files in the vitest report" })
  }

  // Any file not run makes the folder not run; one holding only test files is not in scope.
  static getCoverage(node) {
    if (!FolderTree.isFolder(node)) return node.coverage
    const coverages = FolderTree.listFiles(node).map((file) => file.coverage)
    if (coverages.some((coverage) => coverage.state === 'notRun')) return NOT_RUN
    const counted = coverages.filter((coverage) => coverage.state === undefined)
    return counted.length ? CoverageSummary.combine(counted) : NOT_IN_SCOPE
  }

  static findHighestCrap(node) {
    const scored = FolderTree.listFiles(node).filter((file) => file.crap)
    if (scored.length === 0) return null
    const top = scored.reduce((best, file) => (file.crap.max > best.crap.max ? file : best))
    return { ...top.crap, path: FolderTree.isFolder(node) ? top.path : null }
  }

  static createTable(coverage, crap) {
    const row = (term, children) => [
      Dom.create('dt', { text: term }),
      Dom.create('dd', {}, children),
    ]
    return Dom.create('dl', {}, [
      ...METRICS.flatMap((metric) => row(metric, CoverageSection.createMetric(coverage[metric]))),
      ...row('highest CRAP', [CoverageSection.describeCrap(crap)]),
    ])
  }

  static createMetric({ pct, covered, total }) {
    const level = CoverageSection.getLevel(pct)
    const fill = Dom.create('span', { style: `width: ${pct}%` })
    return [
      Dom.create('span', { class: `bar ${level}` }, [fill]),
      `${pct}% (${covered} of ${total})`,
    ]
  }

  // The bar is green from 80%, ochre from 50%, and red below.
  static getLevel(pct) {
    if (pct >= 80) return 'good'
    return pct >= 50 ? 'moderate' : 'high'
  }

  // fallow scores only files with functions, so a file without one has no CRAP.
  static describeCrap(crap) {
    if (!crap) return 'none: no functions scored'
    const parts = [String(crap.max), crap.label, crap.path && `in ${crap.path}`]
    return parts.filter(Boolean).join(', ')
  }
}
