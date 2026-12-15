import { describe, expect, it } from 'vitest'
import { ReportConfig } from '../report-config.mjs'
import { ReportSteps } from '../report-steps.mjs'

const WINDOWS = ['week', 'month', 'quarter', 'year', 'all']
const DATES = {
  week: '2026-12-08',
  month: '2026-11-15',
  quarter: '2026-09-15',
  year: '2025-12-15',
  all: '2026-08-28',
}
const TOOLS = {
  fallow: '/pkg/fallow/bin/fallow',
  fallowTypeAware: '/pkg/fallow-type-aware/fallow-type-aware.mjs',
  eslint: '/repo/eslint/bin/eslint.js',
  vitest: '/repo/vitest/vitest.mjs',
  coverageProvider: '/repo/@vitest/coverage-v8',
}

const buildSteps = ({ raw = {}, tools = {} } = {}) =>
  ReportSteps.build({
    settings: ReportConfig.applyDefaults({
      outDir: 'out',
      eslintConfig: 'eslint.report.mjs',
      ...raw,
    }),
    dates: DATES,
    windows: WINDOWS,
    tools: { ...TOOLS, ...tools },
  })
const findStep = (steps, name) => steps.find((step) => step.name === name)
const HEALTH_WITHOUT_COVERAGE = ['health', '--since', '2026-08-28']

describe('ReportSteps', () => {
  describe('build', () => {
    describe('every switch on', () => {
      it("names today's steps in today's order", () => {
        expect(buildSteps().map((step) => step.name)).toEqual([
          'coverage',
          'fallow-health',
          'fallow-hotspots-week',
          'fallow-hotspots-month',
          'fallow-hotspots-quarter',
          'fallow-hotspots-year',
          'fallow-hotspots-all',
          'fallow-dupes',
          'fallow-dead-code',
          'fallow-architecture',
          'fallow-security',
          'fallow-viz',
          'eslint',
          'eslint-html',
        ])
      })

      it('passes the coverage folder under outDir to vitest, and declares coverage-final.json as its output', () => {
        expect(findStep(buildSteps(), 'coverage')).toEqual({
          name: 'coverage',
          tool: 'vitest',
          command: '/repo/vitest/vitest.mjs',
          args: ['run', '--coverage', '--coverage.reportsDirectory=out/coverage', '--no-watch'],
          timeout: 600_000,
          output: 'out/coverage/coverage-final.json',
          disabledCondition: false,
          missing: null,
        })
      })

      it('gives fallow-health the coverage file and the need', () => {
        expect(findStep(buildSteps(), 'fallow-health')).toEqual({
          name: 'fallow-health',
          tool: 'fallow',
          command: '/pkg/fallow/bin/fallow',
          args: [
            'health',
            '--coverage',
            'out/coverage/coverage-final.json',
            '--since',
            '2026-08-28',
            '--format',
            'markdown',
            '-o',
            'out/fallow/health.md',
            '--json-file',
            'out/fallow/health.json',
            '--quiet',
          ],
          env: { FALLOW_TYPE_AWARE_BIN: '/pkg/fallow-type-aware/fallow-type-aware.mjs' },
          disabledCondition: false,
          missing: null,
          needs: ['coverage'],
        })
      })

      it('passes --config and sourceRoot to both ESLint steps', () => {
        const steps = buildSteps()

        expect(['eslint', 'eslint-html'].map((name) => findStep(steps, name).args)).toEqual([
          [
            '--config',
            'eslint.report.mjs',
            '--format',
            'json',
            '--output-file',
            'out/eslint/report.json',
            'src',
          ],
          [
            '--config',
            'eslint.report.mjs',
            '--format',
            'html',
            '--output-file',
            'out/eslint/report.html',
            'src',
          ],
        ])
      })

      it('sets FALLOW_TYPE_AWARE_BIN on every fallow step', () => {
        const fallowSteps = buildSteps().filter((step) => step.tool === 'fallow')

        expect(new Set(fallowSteps.map((step) => step.env.FALLOW_TYPE_AWARE_BIN))).toEqual(
          new Set(['/pkg/fallow-type-aware/fallow-type-aware.mjs']),
        )
      })
    })

    describe('coverage switched off', () => {
      const steps = buildSteps({ raw: { steps: { coverage: false } } })

      it('marks coverage off', () => {
        expect(findStep(steps, 'coverage').disabledCondition).toBe(true)
      })

      it('gives fallow-health neither --coverage nor a need', () => {
        const health = findStep(steps, 'fallow-health')

        expect([health.args.slice(0, 3), health.needs]).toEqual([
          HEALTH_WITHOUT_COVERAGE,
          undefined,
        ])
      })
    })

    describe('vitest missing', () => {
      const steps = buildSteps({ tools: { vitest: null } })

      it("sets coverage's missing to vitest", () => {
        expect(findStep(steps, 'coverage').missing).toBe('vitest')
      })

      it('gives fallow-health neither --coverage nor a need', () => {
        const health = findStep(steps, 'fallow-health')

        expect([health.args.slice(0, 3), health.needs]).toEqual([
          HEALTH_WITHOUT_COVERAGE,
          undefined,
        ])
      })
    })

    describe('no coverage provider', () => {
      const steps = buildSteps({ tools: { coverageProvider: null } })

      it("sets coverage's missing to the provider", () => {
        expect(findStep(steps, 'coverage').missing).toBe('a coverage provider')
      })

      it('gives fallow-health neither --coverage nor a need', () => {
        const health = findStep(steps, 'fallow-health')

        expect([health.args.slice(0, 3), health.needs]).toEqual([
          HEALTH_WITHOUT_COVERAGE,
          undefined,
        ])
      })
    })

    it('sets missing to eslint on both ESLint steps when eslint is missing', () => {
      const steps = buildSteps({ tools: { eslint: null } })

      expect(['eslint', 'eslint-html'].map((name) => findStep(steps, name).missing)).toEqual([
        'eslint',
        'eslint',
      ])
    })

    it('marks all five window steps off when fallow-hotspots is switched off', () => {
      const steps = buildSteps({ raw: { steps: { 'fallow-hotspots': false } } })

      expect(steps.filter((step) => step.disabledCondition).map((step) => step.name)).toEqual(
        WINDOWS.map((w) => `fallow-hotspots-${w}`),
      )
    })

    it('passes no --config when eslintConfig is null', () => {
      const steps = buildSteps({ raw: { eslintConfig: null } })

      expect(findStep(steps, 'eslint').args).toEqual([
        '--format',
        'json',
        '--output-file',
        'out/eslint/report.json',
        'src',
      ])
    })

    it('sets no env on the fallow steps when fallowTypeAware is null', () => {
      const steps = buildSteps({ tools: { fallowTypeAware: null } })

      expect(steps.filter((step) => 'env' in step)).toEqual([])
    })
  })
})
