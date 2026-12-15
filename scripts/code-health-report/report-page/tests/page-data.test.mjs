import { describe, expect, it } from 'vitest'
import { PageData } from '../page-data.mjs'
import {
  aDeadCode,
  aDupes,
  aFileCoverage,
  aHealth,
  aHealthFinding,
  aHotspot,
  aHotspots,
  aJudgeFinding,
  aJudgeFindings,
  aReportInputs,
  aSecurity,
  aSecurityFinding,
  aStatus,
  anEslintMessage,
  anEslintReport,
} from './report-fixtures.mjs'

const ROOT = '/repo'
const SOURCE = 'src/alpha/one.ts'
const TEST = 'src/alpha/tests/one.test.ts'
const DATES = { week: '2026-12-07', month: '2026-11-14' }

const anyInputs = (fields) =>
  aReportInputs(ROOT, {
    scope: [
      { path: SOURCE, lines: 10, isTest: false },
      { path: TEST, lines: 5, isTest: true },
    ],
    coverage: { [`${ROOT}/${SOURCE}`]: aFileCoverage([1, 0]) },
    health: aHealth({
      findings: [aHealthFinding({ path: SOURCE }), aHealthFinding({ path: 'scripts/x.mjs' })],
      fileScores: [{ path: SOURCE, crap_max: 12 }],
    }),
    dupes: aDupes([
      [
        [SOURCE, 1, 8],
        ['scripts/x.mjs', 1, 8],
      ],
    ]),
    deadCode: aDeadCode({ files: [SOURCE] }),
    security: aSecurity([aSecurityFinding({ path: SOURCE, severity: 'low' })]),
    eslint: anEslintReport(ROOT, { [SOURCE]: [anEslintMessage(), anEslintMessage()] }),
    hotspots: { week: aHotspots([aHotspot({ path: SOURCE, score: 41 })]), month: aHotspots() },
    ...fields,
  })
const anyChanges = (fields) => ({ week: new Map([[SOURCE, 3]]), month: new Map(), ...fields })
const build = (inputs = anyInputs(), changes = anyChanges()) =>
  PageData.build(inputs, changes, ROOT, DATES)
const fileOf = (data, path) => data.files.find((file) => file.path === path)

describe('PageData', () => {
  describe('build', () => {
    it("carries the inputs' sourceRoot into the page data", () => {
      expect(build(anyInputs({ sourceRoot: 'lib' })).sourceRoot).toBe('lib')
    })

    it("carries the inputs' change set into the page data", () => {
      const changeSet = { baseRevision: 'origin/main', mergeBase: '1a2b3c4', fileCount: 4 }

      expect(build(anyInputs({ changeSet })).changeSet).toEqual({
        baseRevision: 'origin/main',
        mergeBase: '1a2b3c4',
        fileCount: 4,
      })
    })

    describe('when every input ran', () => {
      it('lists the two src files and not scripts/x.mjs', () => {
        expect(build().files.map((file) => file.path)).toEqual([SOURCE, TEST])
      })

      it("counts each category's findings into its cell with its band", () => {
        expect(fileOf(build(), SOURCE).cells).toEqual({
          complexity: { value: 1, band: 'high' },
          duplication: { value: 1, band: 'moderate' },
          unused: { value: 1, band: 'moderate' },
          security: { value: 1, band: 'moderate' },
          eslint: { value: 2, band: 'moderate' },
          compliance: { value: 0, band: 'none' },
          hotspots: { week: { value: 41, band: 'high' }, month: { value: 0, band: 'none' } },
          changes: { week: { value: 3, band: 'moderate' }, month: { value: 0, band: 'none' } },
        })
      })

      it('gives a src file its coverage and the href coverage/src/alpha/one.ts.html', () => {
        const file = fileOf(build(), SOURCE)

        expect([file.coverage, file.coverageHref]).toEqual([
          {
            statements: { covered: 1, total: 2, pct: 50 },
            branches: { covered: 0, total: 0, pct: 100 },
            functions: { covered: 0, total: 0, pct: 100 },
            lines: { covered: 1, total: 2, pct: 50 },
            untestedFunctions: [],
            uncoveredLines: [[2, 2]],
          },
          'coverage/src/alpha/one.ts.html',
        ])
      })

      it('makes coverage not in scope, with no href, for a file missing from coverage-final.json', () => {
        const file = fileOf(build(), TEST)

        expect([file.coverage, file.coverageHref]).toEqual([{ state: 'notInScope' }, null])
      })

      it('gives a file missing from coverage-final.json no crap and no complexity band, whatever file_scores holds', () => {
        const health = aHealth({ fileScores: [{ path: TEST, crap_max: 12 }] })

        const file = fileOf(build(anyInputs({ health })), TEST)

        expect([file.crap, file.cells.complexity]).toEqual([null, { value: 0, band: 'none' }])
      })

      it('gives a file coverage-final.json lists its coverage and href, though the scope marks it a test', () => {
        const coverage = { [`${ROOT}/${TEST}`]: aFileCoverage([1]) }

        const file = fileOf(build(anyInputs({ coverage })), TEST)

        expect([file.coverage, file.coverageHref]).toEqual([
          {
            statements: { covered: 1, total: 1, pct: 100 },
            branches: { covered: 0, total: 0, pct: 100 },
            functions: { covered: 0, total: 0, pct: 100 },
            lines: { covered: 1, total: 1, pct: 100 },
            untestedFunctions: [],
            uncoveredLines: [],
          },
          'coverage/src/alpha/tests/one.test.ts.html',
        ])
      })

      it("scores 0 for a file absent from a window's hotspots", () => {
        expect(fileOf(build(), TEST).cells.hotspots.week).toEqual({ value: 0, band: 'none' })
      })

      it('counts 0 changes for a file the git log never names', () => {
        expect(fileOf(build(), TEST).cells.changes.week).toEqual({ value: 0, band: 'none' })
      })

      it('carries crap_max and the label for its level in crap', () => {
        expect(fileOf(build(), SOURCE).crap).toEqual({
          max: 12,
          label: 'high complexity, low test coverage',
        })
      })

      it('has no crap for a file absent from file_scores', () => {
        expect(fileOf(build(), TEST).crap).toBeNull()
      })

      it("carries each step's outcome and note in inputs", () => {
        const statuses = {
          eslint: aStatus('eslint', { outcome: 'ran with findings', note: 'n' }),
        }

        expect(build(anyInputs({ statuses })).inputs).toEqual({
          eslint: { ran: true, step: 'eslint', outcome: 'ran with findings', note: 'n' },
          'changes-week': { ran: true, step: 'changes-week', outcome: 'ran', note: '' },
          'changes-month': { ran: true, step: 'changes-month', outcome: 'ran', note: '' },
        })
      })
    })

    describe('when the judge ran', () => {
      const skipped = [{ path: TEST, reason: 'past the 30-file cap' }]
      const compliance = aJudgeFindings({
        judged: [{ path: SOURCE, findings: [aJudgeFinding({ line: 12 })] }],
        skipped,
      })
      const data = build(anyInputs({ compliance }))

      it('makes a file with one judged finding a compliance cell of 1, moderate', () => {
        expect(fileOf(data, SOURCE).cells.compliance).toEqual({ value: 1, band: 'moderate' })
      })

      it("lists the judged finding in the file's compliance findings", () => {
        expect(fileOf(data, SOURCE).findings.compliance).toEqual([
          {
            line: 12,
            title: 'confidence high',
            group: 'Naming: Methods',
            message: 'fileNames is a noun, so it reads as data.',
            overLimitRatio: null,
          },
        ])
      })

      it('makes a file the judge skipped not in scope, with its reason as the note', () => {
        expect(fileOf(data, TEST).cells.compliance).toEqual({
          state: 'notInScope',
          note: 'Not judged: past the 30-file cap.',
        })
      })

      it("carries the judge's model, rubric hash and skipped files", () => {
        expect(data.judge).toEqual({
          model: 'claude-opus-5-5',
          rubricHash: '3fa2c1d09b7e',
          skipped: [{ path: TEST, reason: 'past the 30-file cap' }],
        })
      })
    })

    describe('when the judge did not run', () => {
      const data = build(anyInputs({ compliance: null }))

      it('makes every compliance cell not run', () => {
        expect(data.files.map((file) => file.cells.compliance)).toEqual([
          { state: 'notRun' },
          { state: 'notRun' },
        ])
      })

      it('carries judge null', () => {
        expect(data.judge).toBeNull()
      })
    })

    describe('when a fallow step did not run', () => {
      const data = build(anyInputs({ dupes: null }))

      it("makes its category's cells not run in every file", () => {
        expect(data.files.map((file) => file.cells.duplication)).toEqual([
          { state: 'notRun' },
          { state: 'notRun' },
        ])
      })

      it('fills every other category as normal', () => {
        expect(fileOf(data, SOURCE).cells.unused).toEqual({ value: 1, band: 'moderate' })
      })
    })

    describe('when coverage did not run', () => {
      it('makes every coverage not run, the src href null, and complexity not run with it', () => {
        const data = build(anyInputs({ coverage: null, health: null }))

        expect(
          data.files.map((file) => [file.coverage, file.coverageHref, file.cells.complexity]),
        ).toEqual([
          [{ state: 'notRun' }, null, { state: 'notRun' }],
          [{ state: 'notRun' }, null, { state: 'notRun' }],
        ])
      })
    })

    describe("when one window's git log failed", () => {
      it("makes that window's changes cells not run and fills the others", () => {
        const data = build(anyInputs(), anyChanges({ month: null }))

        expect(fileOf(data, SOURCE).cells.changes).toEqual({
          week: { value: 3, band: 'moderate' },
          month: { state: 'notRun' },
        })
      })
    })
  })
})
