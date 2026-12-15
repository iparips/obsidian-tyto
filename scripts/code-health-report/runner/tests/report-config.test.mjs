import { spawnSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, realpathSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { DEFAULT_SETTINGS, ReportConfig } from '../report-config.mjs'

const FIXTURES = join(import.meta.dirname, 'fixtures')

describe('ReportConfig', () => {
  let root

  beforeEach(() => {
    root = realpathSync(mkdtempSync(join(tmpdir(), 'report-config-')))
  })

  afterEach(() => {
    rmSync(root, { recursive: true, force: true })
  })

  describe('load', () => {
    it('returns null when the root has no file', async () => {
      expect(await ReportConfig.load(root)).toBeNull()
    })

    it('returns the default export of a valid file', async () => {
      expect(await ReportConfig.load(join(FIXTURES, 'valid'))).toEqual({ sourceRoot: 'lib' })
    })

    it("rejects with the file's error when it throws on import", async () => {
      await expect(ReportConfig.load(join(FIXTURES, 'throws'))).rejects.toThrow('broken config')
    })
  })

  describe('findProblems', () => {
    const git = (args) => spawnSync('git', args, { cwd: root })

    it('returns no problems for an empty object', () => {
      expect(ReportConfig.findProblems({}, root)).toEqual([])
    })

    it('returns the one problem, checking nothing further, for a default export that is not an object', () => {
      expect(ReportConfig.findProblems(['outDir'], root)).toEqual([
        'must export default an object of settings',
      ])
    })

    it('names an unknown key and lists the settings', () => {
      expect(ReportConfig.findProblems({ fooBar: 1 }, root)).toEqual([
        'unknown setting fooBar; the settings are sourceRoot, sourceFiles, excludedFiles, testFiles, outDir, eslintConfig, eslintRuleWeights, judgeModel, judgeMaxFiles, judgeSkipRules, steps',
      ])
    })

    it('names a glob setting that is not an array of strings', () => {
      expect(ReportConfig.findProblems({ testFiles: ['a', 1] }, root)).toEqual([
        'testFiles must be an array of glob strings',
      ])
    })

    describe('a folder setting', () => {
      it('rejects an absolute path', () => {
        expect(ReportConfig.findProblems({ outDir: '/tmp/reports' }, root)).toEqual([
          'outDir must be a folder below the repo root',
        ])
      })

      it('rejects a path holding ..', () => {
        expect(ReportConfig.findProblems({ outDir: 'reports/../..' }, root)).toEqual([
          'outDir must be a folder below the repo root',
        ])
      })

      it('rejects a path not written in normal form, such as a trailing slash', () => {
        expect(ReportConfig.findProblems({ sourceRoot: 'lib/' }, root)).toEqual([
          'sourceRoot must be a folder below the repo root',
        ])
      })

      it('rejects .', () => {
        expect(ReportConfig.findProblems({ sourceRoot: '.' }, root)).toEqual([
          'sourceRoot must be a folder below the repo root',
        ])
      })

      it('rejects a sourceRoot that is not a folder in root', () => {
        expect(ReportConfig.findProblems({ sourceRoot: 'lib' }, root)).toEqual([
          'sourceRoot lib is not a folder',
        ])
      })

      it('rejects an outDir holding a file git tracks', () => {
        mkdirSync(join(root, 'src'))
        writeFileSync(join(root, 'src/one.ts'), '')
        git(['init', '-q'])
        git(['add', 'src/one.ts'])

        expect(ReportConfig.findProblems({ outDir: 'src' }, root)).toEqual([
          'outDir src holds files git tracks, and the report deletes it on every run',
        ])
      })

      it('accepts an outDir git ignores', () => {
        mkdirSync(join(root, 'reports'))
        writeFileSync(join(root, 'reports/index.html'), '')
        writeFileSync(join(root, '.gitignore'), 'reports/\n')
        git(['init', '-q'])
        git(['add', '.'])

        expect(ReportConfig.findProblems({ outDir: 'reports' }, root)).toEqual([])
      })
    })

    it('names the path when eslintConfig names no file', () => {
      expect(ReportConfig.findProblems({ eslintConfig: 'eslint.report.mjs' }, root)).toEqual([
        'eslintConfig eslint.report.mjs is not a file',
      ])
    })

    it('rejects an eslintConfig that is neither a path nor null', () => {
      expect(ReportConfig.findProblems({ eslintConfig: 3 }, root)).toEqual([
        'eslintConfig must be a file path or null',
      ])
    })

    it('rejects eslintRuleWeights that is not an object', () => {
      expect(ReportConfig.findProblems({ eslintRuleWeights: [3] }, root)).toEqual([
        'eslintRuleWeights must be an object of rule id to number',
      ])
    })

    it('names the rule when eslintRuleWeights holds a negative weight', () => {
      const raw = { eslintRuleWeights: { 'max-lines': -1, 'no-console': 3 } }

      expect(ReportConfig.findProblems(raw, root)).toEqual([
        'eslintRuleWeights max-lines must be a number, 0 or more',
      ])
    })

    describe('steps', () => {
      it('rejects an unknown switch, listing the switches', () => {
        expect(ReportConfig.findProblems({ steps: { 'fallow-dupe': false } }, root)).toEqual([
          'unknown step switch fallow-dupe; the switches are coverage, fallow-health, fallow-hotspots, fallow-dupes, fallow-dead-code, fallow-architecture, fallow-security, fallow-viz, eslint, judge',
        ])
      })

      it('rejects steps that is not an object', () => {
        expect(ReportConfig.findProblems({ steps: false }, root)).toEqual([
          'steps must be an object of step switch to boolean',
        ])
      })

      it('accepts judge switched off', () => {
        expect(ReportConfig.findProblems({ steps: { judge: false } }, root)).toEqual([])
      })

      it('rejects a non-boolean value', () => {
        expect(ReportConfig.findProblems({ steps: { coverage: 'no' } }, root)).toEqual([
          'steps coverage must be true or false',
        ])
      })
    })

    it('rejects a judgeModel that is an empty string', () => {
      expect(ReportConfig.findProblems({ judgeModel: ' ' }, root)).toEqual([
        'judgeModel must be a non-empty string',
      ])
    })

    it('rejects a judgeMaxFiles of 0 or 2.5', () => {
      expect([
        ...ReportConfig.findProblems({ judgeMaxFiles: 0 }, root),
        ...ReportConfig.findProblems({ judgeMaxFiles: 2.5 }, root),
      ]).toEqual([
        'judgeMaxFiles must be a whole number, 1 or more',
        'judgeMaxFiles must be a whole number, 1 or more',
      ])
    })

    it('rejects judgeSkipRules holding a number', () => {
      expect(ReportConfig.findProblems({ judgeSkipRules: ['Naming', 3] }, root)).toEqual([
        'judgeSkipRules must be an array of strings',
      ])
    })

    it('returns every problem when there are several', () => {
      expect(ReportConfig.findProblems({ fooBar: 1, outDir: '.' }, root)).toEqual([
        expect.stringMatching(/^unknown setting fooBar/),
        'outDir must be a folder below the repo root',
      ])
    })
  })

  describe('applyDefaults', () => {
    it('returns DEFAULT_SETTINGS for an empty object', () => {
      expect(ReportConfig.applyDefaults({})).toEqual(DEFAULT_SETTINGS)
    })

    it('defaults the judge settings and switches the judge on', () => {
      const { judgeModel, judgeMaxFiles, judgeSkipRules, steps } = ReportConfig.applyDefaults({})

      expect({ judgeModel, judgeMaxFiles, judgeSkipRules, judge: steps.judge }).toEqual({
        judgeModel: 'claude-opus-5-5',
        judgeMaxFiles: 30,
        judgeSkipRules: [],
        judge: true,
      })
    })

    it('keeps every other switch on when steps names one', () => {
      const settings = ReportConfig.applyDefaults({ steps: { coverage: false } })

      expect(settings.steps).toEqual({ ...DEFAULT_SETTINGS.steps, coverage: false })
    })
  })
})
