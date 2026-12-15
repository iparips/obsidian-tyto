import { describe, expect, it } from 'vitest'
import { CoverageGate } from '../coverage-gate.mjs'

const ROOT = '/repo'
const at = (line) => ({ start: { line, column: 0 }, end: { line, column: 1 } })

// One function on line 1 and one statement in it, run as often as hits says.
const aFileCoverage = (name, hits) => ({
  s: { 0: hits },
  statementMap: { 0: at(1) },
  b: {},
  f: { 0: hits },
  fnMap: { 0: { name, decl: at(1), loc: at(1) } },
})

describe('CoverageGate', () => {
  describe('listGaps', () => {
    describe('when every file has every function run and 80 percent of lines covered', () => {
      it('lists nothing', () => {
        const coverageFinal = { [`${ROOT}/src/run.ts`]: aFileCoverage('run', 1) }

        expect(CoverageGate.listGaps(coverageFinal, ROOT)).toEqual([])
      })
    })

    describe('when one of two files has a function no test runs', () => {
      it("lists that file's gaps under its repo path", () => {
        const coverageFinal = {
          [`${ROOT}/src/run.ts`]: aFileCoverage('run', 1),
          [`${ROOT}/src/reset.ts`]: aFileCoverage('reset', 0),
        }

        expect(CoverageGate.listGaps(coverageFinal, ROOT)).toEqual([
          {
            path: 'src/reset.ts',
            line: 1,
            title: null,
            message: '0% of lines covered (0 of 1). Uncovered: lines 1.',
            group: 'low line coverage',
          },
          {
            path: 'src/reset.ts',
            line: 1,
            title: 'reset',
            message: 'No test runs it.',
            group: 'untested function',
          },
        ])
      })
    })
  })
})
