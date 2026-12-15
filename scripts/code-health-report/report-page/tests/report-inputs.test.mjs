import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { DEFAULT_SETTINGS } from '../../runner/report-config.mjs'
import { ReportInputs } from '../report-inputs.mjs'
import { aChangeSet } from './report-fixtures.mjs'

const INPUT_FILES = [
  'coverage/coverage-final.json',
  'fallow/health.json',
  'fallow/dupes.json',
  'fallow/dead-code.json',
  'fallow/security.json',
  'fallow/hotspots-week.json',
  'eslint/report.json',
  'judge/findings.json',
]
const STEPS = [
  'coverage',
  'fallow-health',
  'fallow-dupes',
  'fallow-dead-code',
  'fallow-security',
  'fallow-hotspots-week',
  'eslint',
  'judge',
]
const ran = { ran: true, outcome: 'ran', note: '' }
const config = { ...DEFAULT_SETTINGS, testFiles: [] }

describe('ReportInputs', () => {
  describe('read', () => {
    let root

    beforeEach(() => {
      root = mkdtempSync(join(tmpdir(), 'report-inputs-'))
      mkdirSync(join(root, 'src'))
      INPUT_FILES.forEach((file) => {
        mkdirSync(dirname(join(root, 'reports', file)), { recursive: true })
        writeFileSync(join(root, 'reports', file), JSON.stringify({ file }))
      })
    })

    afterEach(() => {
      rmSync(root, { recursive: true, force: true })
    })

    it('reads each input whose step ran', () => {
      const outcomes = new Map(STEPS.map((step) => [step, ran]))

      const inputs = ReportInputs.read({
        outcomes,
        windows: ['week'],
        out: 'reports',
        root,
        config,
      })

      expect(inputs).toEqual({
        scope: [],
        sourceRoot: 'src',
        coverage: { file: 'coverage/coverage-final.json' },
        health: { file: 'fallow/health.json' },
        dupes: { file: 'fallow/dupes.json' },
        deadCode: { file: 'fallow/dead-code.json' },
        security: { file: 'fallow/security.json' },
        eslint: { file: 'eslint/report.json' },
        compliance: { file: 'judge/findings.json' },
        hotspots: { week: { file: 'fallow/hotspots-week.json' } },
        statuses: Object.fromEntries(STEPS.map((step) => [step, { ...ran, step }])),
        changeSet: null,
      })
    })

    it('returns null for an input whose step failed or was skipped, even when its file exists', () => {
      const outcomes = new Map([
        ...STEPS.map((step) => [step, ran]),
        ['eslint', { ran: false, outcome: 'failed', note: 'exit 2' }],
        ['fallow-health', { ran: false, outcome: 'skipped', note: 'coverage did not run' }],
      ])

      const inputs = ReportInputs.read({
        outcomes,
        windows: ['week'],
        out: 'reports',
        root,
        config,
      })

      expect([inputs.eslint, inputs.health]).toEqual([null, null])
    })

    it('returns compliance null and the off status when the judge was off', () => {
      const off = { ran: false, outcome: 'off', note: 'runs only with --base' }
      const outcomes = new Map([...STEPS.map((step) => [step, ran]), ['judge', off]])

      const inputs = ReportInputs.read({
        outcomes,
        windows: ['week'],
        out: 'reports',
        root,
        config,
      })

      expect([inputs.compliance, inputs.statuses.judge]).toEqual([
        null,
        { ran: false, step: 'judge', outcome: 'off', note: 'runs only with --base' },
      ])
    })

    it('marks the scope file a config test glob matches as a test', () => {
      mkdirSync(join(root, 'src/alpha/spec'), { recursive: true })
      writeFileSync(join(root, 'src/alpha/spec/one.spec.ts'), 'a')
      const testConfig = { ...config, testFiles: ['src/**/spec/**'] }

      const inputs = ReportInputs.read({
        outcomes: new Map(),
        windows: [],
        out: 'reports',
        root,
        config: testConfig,
      })

      expect(inputs.scope).toEqual([{ path: 'src/alpha/spec/one.spec.ts', lines: 1, isTest: true }])
    })

    it("returns the config's sourceRoot beside the scope", () => {
      mkdirSync(join(root, 'lib'))

      const inputs = ReportInputs.read({
        outcomes: new Map(),
        windows: [],
        out: 'reports',
        root,
        config: { ...config, sourceRoot: 'lib' },
      })

      expect(inputs.sourceRoot).toBe('lib')
    })

    describe('with a change set of one file, and two files under src', () => {
      beforeEach(() => {
        writeFileSync(join(root, 'src/one.ts'), 'a')
        writeFileSync(join(root, 'src/two.ts'), 'a')
      })

      const read = (changeSet) =>
        ReportInputs.read({
          outcomes: new Map(),
          windows: [],
          out: 'reports',
          root,
          config,
          changeSet,
        })

      it('scopes the one file', () => {
        expect(read(aChangeSet(['src/two.ts'])).scope).toEqual([
          { path: 'src/two.ts', lines: 1, isTest: false },
        ])
      })

      it('returns the base revision, merge base and a file count of 1', () => {
        expect(read(aChangeSet(['src/two.ts'])).changeSet).toEqual({
          baseRevision: 'origin/main',
          mergeBase: '1a2b3c4d5e6f7a8b9c0d',
          fileCount: 1,
        })
      })

      it('scopes every file without a change set', () => {
        expect(read(null).scope.map((file) => file.path)).toEqual(['src/one.ts', 'src/two.ts'])
      })
    })
  })
})
