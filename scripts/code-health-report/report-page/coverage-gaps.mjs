// Below this share of lines covered, a file gets a finding listing where its gaps are.
export const LINE_COVERAGE_FLOOR = 80

// A file's coverage gaps as findings: each function no test runs, and, under the floor, the
// share of lines covered with every uncovered run, so a test can be aimed at them.
export class CoverageGaps {
  static toFindings(coverage) {
    if (!coverage || coverage.state !== undefined) return []
    return [
      ...CoverageGaps.listLowLineCoverage(coverage),
      ...(coverage.untestedFunctions ?? []).map(({ line, name }) => ({
        line,
        title: name,
        message: 'No test runs it.',
        group: 'untested function',
      })),
    ]
  }

  static listLowLineCoverage({ lines, uncoveredLines = [] }) {
    if (lines.pct >= LINE_COVERAGE_FLOOR) return []
    const runs = uncoveredLines.map(([first, last]) =>
      first === last ? first : `${first}-${last}`,
    )
    const uncovered = runs.length ? ` Uncovered: lines ${runs.join(', ')}.` : ''
    return [
      {
        line: uncoveredLines[0]?.[0] ?? null,
        title: null,
        message: `${lines.pct}% of lines covered (${lines.covered} of ${lines.total}).${uncovered}`,
        group: 'low line coverage',
      },
    ]
  }
}
