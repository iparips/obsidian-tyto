import { CoverageGaps } from './coverage-gaps.mjs'
import { CoverageSummary } from './coverage-summary.mjs'
import { FileFindings } from './file-findings.mjs'

// The coverage findings the report would list, read from vitest's coverage-final.json, so a
// repo's build fails on exactly what the report shows.
export class CoverageGate {
  // Each gap as { path, line, group, title, message }, path relative to root.
  static listGaps(coverageFinal, root) {
    return Object.entries(coverageFinal).flatMap(([absolute, fileCoverage]) =>
      CoverageGaps.toFindings(CoverageSummary.build(fileCoverage)).map((gap) => ({
        path: FileFindings.toRepoPath(absolute, root),
        ...gap,
      })),
    )
  }
}
