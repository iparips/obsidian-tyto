import { describe, expect, it } from 'vitest'
import { CoverageGaps } from '../coverage-gaps.mjs'

const aCoverage = ({ pct = 100, untestedFunctions = [], uncoveredLines = [] }) => ({
  lines: { covered: pct, total: 100, pct },
  untestedFunctions,
  uncoveredLines,
})

describe('CoverageGaps', () => {
  describe('toFindings', () => {
    it('finds nothing where coverage did not run or the file is not in scope', () => {
      expect(CoverageGaps.toFindings({ state: 'notRun' })).toEqual([])
    })

    it('lists each function no test runs', () => {
      const coverage = aCoverage({ untestedFunctions: [{ line: 12, name: 'reset' }] })

      expect(CoverageGaps.toFindings(coverage)).toEqual([
        { line: 12, title: 'reset', message: 'No test runs it.', group: 'untested function' },
      ])
    })

    it('lists line coverage under the floor with every uncovered run', () => {
      const coverage = aCoverage({
        pct: 60,
        uncoveredLines: [
          [4, 9],
          [20, 20],
        ],
      })

      expect(CoverageGaps.toFindings(coverage)).toEqual([
        {
          line: 4,
          title: null,
          message: '60% of lines covered (60 of 100). Uncovered: lines 4-9, 20.',
          group: 'low line coverage',
        },
      ])
    })

    it('finds nothing for line coverage at the floor', () => {
      expect(CoverageGaps.toFindings(aCoverage({ pct: 80, uncoveredLines: [[4, 4]] }))).toEqual([])
    })
  })
})
