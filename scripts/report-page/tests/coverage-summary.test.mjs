import { describe, expect, it } from 'vitest'
import { CoverageSummary } from '../coverage-summary.mjs'

const at = (line) => ({ start: { line, column: 0 }, end: { line, column: 1 } })
const metric = (covered, total, pct) => ({ covered, total, pct })
const aFunction = (name, line) => ({ name, decl: at(line), loc: at(line) })

describe('CoverageSummary', () => {
  describe('build', () => {
    it('counts all four metrics from s, b, f and statementMap', () => {
      const fileCoverage = {
        s: { 0: 1, 1: 0, 2: 1, 3: 0 },
        statementMap: { 0: at(1), 1: at(2), 2: at(3), 3: at(4) },
        b: { 0: [1, 0], 1: [0, 0] },
        f: { 0: 1, 1: 1, 2: 0 },
        fnMap: { 0: aFunction('run', 1), 1: aFunction('stop', 2), 2: aFunction('reset', 4) },
      }

      expect(CoverageSummary.build(fileCoverage)).toEqual({
        statements: metric(2, 4, 50),
        branches: metric(1, 4, 25),
        functions: metric(2, 3, 66.66),
        lines: metric(2, 4, 50),
        untestedFunctions: [{ line: 4, name: 'reset' }],
        uncoveredLines: [
          [2, 2],
          [4, 4],
        ],
      })
    })

    it('covers a line with one statement run and one not', () => {
      const fileCoverage = {
        s: { 0: 0, 1: 3 },
        statementMap: { 0: at(1), 1: at(1) },
        b: {},
        f: {},
      }

      expect(CoverageSummary.build(fileCoverage).lines).toEqual(metric(1, 1, 100))
    })

    it('counts two statements starting on one line as one line', () => {
      const fileCoverage = {
        s: { 0: 1, 1: 1, 2: 0 },
        statementMap: { 0: at(1), 1: at(1), 2: at(2) },
        b: {},
        f: {},
      }

      expect(CoverageSummary.build(fileCoverage).lines).toEqual(metric(1, 2, 50))
    })

    it('reports branches 100 for a file with no branches', () => {
      const fileCoverage = { s: {}, statementMap: {}, b: {}, f: {} }

      expect(CoverageSummary.build(fileCoverage).branches).toEqual(metric(0, 0, 100))
    })
  })

  describe('findUntestedFunctions', () => {
    it('names an anonymous function by its line alone', () => {
      const fileCoverage = { f: { 0: 0 }, fnMap: { 0: aFunction('(anonymous_0)', 7) } }

      expect(CoverageSummary.findUntestedFunctions(fileCoverage)).toEqual([{ line: 7, name: null }])
    })
  })

  describe('findUncoveredLines', () => {
    it('joins uncovered statements with no covered line between them into one run', () => {
      const fileCoverage = {
        s: { 0: 0, 1: 0, 2: 1, 3: 0 },
        statementMap: { 0: at(3), 1: at(6), 2: at(8), 3: at(9) },
      }

      expect(CoverageSummary.findUncoveredLines(fileCoverage)).toEqual([
        [3, 6],
        [9, 9],
      ])
    })
  })

  describe('combine', () => {
    it("sums each metric's counts before dividing", () => {
      const one = {
        statements: metric(1, 1, 100),
        branches: metric(0, 0, 100),
        functions: metric(1, 2, 50),
        lines: metric(1, 1, 100),
      }
      const two = {
        statements: metric(0, 3, 0),
        branches: metric(1, 4, 25),
        functions: metric(0, 1, 0),
        lines: metric(1, 3, 33.33),
      }

      expect(CoverageSummary.combine([one, two])).toEqual({
        statements: metric(1, 4, 25),
        branches: metric(1, 4, 25),
        functions: metric(1, 3, 33.33),
        lines: metric(2, 4, 50),
      })
    })
  })
})
