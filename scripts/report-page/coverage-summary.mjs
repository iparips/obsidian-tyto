const METRICS = ['statements', 'branches', 'functions', 'lines']

// A file's four coverage metrics, counted and computed as istanbul-lib-coverage does. The page
// bundles this file too, to combine a folder's files.
export class CoverageSummary {
  static build(fileCoverage) {
    return {
      statements: CoverageSummary.count(Object.values(fileCoverage.s)),
      branches: CoverageSummary.count(Object.values(fileCoverage.b).flat()),
      functions: CoverageSummary.count(Object.values(fileCoverage.f)),
      lines: CoverageSummary.count([...CoverageSummary.getLineHits(fileCoverage).values()]),
    }
  }

  // Sums each metric's counts before dividing, as istanbul's summary of a folder does.
  static combine(coverages) {
    const sum = (metric, field) => coverages.reduce((total, one) => total + one[metric][field], 0)
    return Object.fromEntries(
      METRICS.map((metric) => [
        metric,
        CoverageSummary.toMetric(sum(metric, 'covered'), sum(metric, 'total')),
      ]),
    )
  }

  // A line's hits are the most any statement starting on it ran.
  static getLineHits(fileCoverage) {
    return Object.entries(fileCoverage.s).reduce((lines, [id, hits]) => {
      const line = fileCoverage.statementMap[id].start.line
      return lines.set(line, Math.max(lines.get(line) ?? 0, hits))
    }, new Map())
  }

  static count(hits) {
    return CoverageSummary.toMetric(hits.filter((count) => count > 0).length, hits.length)
  }

  static toMetric(covered, total) {
    return { covered, total, pct: CoverageSummary.percent(covered, total) }
  }

  // 0 of 0 is 100%, and the result is floored to two decimals, as istanbul's percent is.
  static percent(covered, total) {
    if (total === 0) return 100
    return Math.floor((1000 * 100 * covered) / total / 10) / 100
  }
}
