import { describe, expect, it } from 'vitest'
import { FindingWeights } from '../finding-weights.mjs'
import { PriorityRanking } from '../priority-ranking.mjs'

const aFinding = (line, group = 'max-lines') => ({ line, title: group, message: 'm', group })

// A FileEntry carrying only what the ranking reads: findings, churn and whether it is a test.
const aFile = ({ path, findings = {}, commits = 0, isTest = false }) => ({
  path,
  isTest,
  cells: { changes: { quarter: { value: commits, band: 'none' } } },
  findings,
})

const rankPaths = (files) => PriorityRanking.rank(files).map((entry) => entry.file.path)

describe('PriorityRanking', () => {
  describe('rank', () => {
    it('ranks a file whose only finding is an ESLint rule weighted 3 below a file with one unweighted ESLint finding', () => {
      const files = [
        aFile({ path: 'src/a.ts', findings: { eslint: [aFinding(1, 'no-restricted-syntax')] } }),
        aFile({ path: 'src/b.ts', findings: { eslint: [aFinding(1, 'max-params')] } }),
      ]
      const weights = new FindingWeights({ 'no-restricted-syntax': 3 })

      const ranked = PriorityRanking.rank(files, false, weights)

      expect(ranked.map((entry) => [entry.file.path, entry.score])).toEqual([
        ['src/b.ts', 10],
        ['src/a.ts', 3],
      ])
    })

    it('ranks only test files when asked for them', () => {
      const files = [
        aFile({ path: 'src/a.ts', findings: { eslint: [aFinding(1)] } }),
        aFile({ path: 'src/tests/a.test.ts', isTest: true, findings: { eslint: [aFinding(1)] } }),
      ]

      expect(PriorityRanking.rank(files, true).map((entry) => entry.file.path)).toEqual([
        'src/tests/a.test.ts',
      ])
    })

    it('leaves out test files and files with no findings', () => {
      const files = [
        aFile({ path: 'src/a.ts', findings: { eslint: [aFinding(1)] } }),
        aFile({ path: 'src/tests/a.test.ts', isTest: true, findings: { eslint: [aFinding(1)] } }),
        aFile({ path: 'src/clean.ts' }),
      ]

      expect(rankPaths(files)).toEqual(['src/a.ts'])
    })

    it('ranks a heavier category above several lighter findings', () => {
      const files = [
        aFile({ path: 'src/unused.ts', findings: { unused: [aFinding(1), aFinding(2)] } }),
        aFile({ path: 'src/complex.ts', findings: { complexity: [aFinding(1)] } }),
      ]

      expect(rankPaths(files)).toEqual(['src/complex.ts', 'src/unused.ts'])
    })

    it('breaks a tie by path', () => {
      const files = [
        aFile({ path: 'src/b.ts', findings: { eslint: [aFinding(1)] } }),
        aFile({ path: 'src/a.ts', findings: { eslint: [aFinding(1)] } }),
      ]

      expect(rankPaths(files)).toEqual(['src/a.ts', 'src/b.ts'])
    })

    it('gives each file the priority its score reaches', () => {
      const files = [
        aFile({ path: 'src/risky.ts', findings: { security: [aFinding(1, 'low')] } }),
        aFile({ path: 'src/long.ts', findings: { eslint: [aFinding(1)] } }),
      ]

      const priorities = PriorityRanking.rank(files).map((entry) => [
        entry.rank,
        entry.priority.name,
      ])

      expect(priorities).toEqual([
        [1, 'Priority 1'],
        [2, 'Priority 3'],
      ])
    })
  })

  describe('score', () => {
    it('raises the cost by a tenth for each commit in the quarter', () => {
      const file = aFile({ path: 'src/a.ts', findings: { eslint: [aFinding(1)] }, commits: 5 })

      expect(PriorityRanking.score(file).score).toBe(15)
    })

    it('weighs an untested function below low line coverage', () => {
      const file = {
        ...aFile({ path: 'src/a.ts' }),
        coverage: {
          lines: { covered: 9, total: 10, pct: 90 },
          untestedFunctions: [{ line: 4, name: null }],
          uncoveredLines: [[4, 4]],
        },
      }

      expect(PriorityRanking.score(file).score).toBe(5)
    })

    it('lists findings heaviest category first, then by line', () => {
      const file = aFile({
        path: 'src/a.ts',
        findings: { eslint: [aFinding(9), aFinding(2)], security: [aFinding(5, 'low')] },
      })

      expect(PriorityRanking.score(file).findings).toEqual([
        { line: 5, title: 'low', message: 'm', group: 'low', category: 'security' },
        { line: 2, title: 'max-lines', message: 'm', group: 'max-lines', category: 'eslint' },
        { line: 9, title: 'max-lines', message: 'm', group: 'max-lines', category: 'eslint' },
      ])
    })
  })
})
