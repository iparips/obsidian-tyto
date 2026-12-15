import { describe, expect, it } from 'vitest'
import { ReportConfig } from '../report-config.mjs'
import { ReportDoctor } from '../report-doctor.mjs'

const TOOLS = {
  fallow: '/pkg/fallow/bin/fallow',
  fallowTypeAware: '/pkg/fallow-type-aware/fallow-type-aware.mjs',
  eslint: '/repo/eslint/bin/eslint.js',
  vitest: '/repo/vitest/vitest.mjs',
  coverageProvider: '/repo/@vitest/coverage-v8',
  claude: '/usr/local/bin/claude',
}
const FACTS = {
  versions: {
    fallow: '3.57.0',
    fallowTypeAware: '3.57.0',
    eslint: '9.39.5',
    vitest: '4.1.12',
    coverageProvider: '4.1.12',
    claude: '2.1.347 (Claude Code)',
  },
  claudeHasSafeMode: true,
  fallowConfig: '.fallowrc.jsonc',
  gitRoot: '/repo',
  nodeVersion: 'v22.20.0',
  nodeIsBun: false,
  pageBundle: '/pkg/dist/page.js',
  rubric: { dir: '/skills/code-generation', hasSkill: true },
}

const examine = ({
  raw = {},
  settings = ReportConfig.applyDefaults(raw),
  tools = {},
  facts = {},
  baseRevision = null,
} = {}) =>
  ReportDoctor.examine({
    settings,
    tools: { ...TOOLS, ...tools },
    facts: { ...FACTS, ...facts },
    root: '/repo',
    baseRevision,
  })
const findCheck = (checks, subject) => checks.find((check) => check.subject === subject)
const check = (section, subject, level, detail, fix = '') => ({
  section,
  subject,
  level,
  detail,
  fix,
})

describe('ReportDoctor', () => {
  describe('examine', () => {
    it('returns every check ok when every tool and fact is present', () => {
      expect(examine({ baseRevision: 'origin/main' })).toEqual([
        check('Tools', 'fallow', 'ok', '3.57.0 at /pkg/fallow/bin/fallow'),
        check('Tools', 'eslint', 'ok', '9.39.5 at /repo/eslint/bin/eslint.js'),
        check('Tools', 'vitest', 'ok', '4.1.12 at /repo/vitest/vitest.mjs'),
        check('Tools', 'claude', 'ok', '2.1.347 (Claude Code) at /usr/local/bin/claude'),
        check(
          'Tools',
          'fallow-type-aware',
          'ok',
          '3.57.0 at /pkg/fallow-type-aware/fallow-type-aware.mjs',
        ),
        check('Tools', 'coverage provider', 'ok', '4.1.12 at /repo/@vitest/coverage-v8'),
        check('Environment', 'fallow config', 'ok', '.fallowrc.jsonc'),
        check('Environment', 'git', 'ok', '/repo'),
        check('Environment', 'node', 'ok', 'v22.20.0'),
        check('Environment', 'page bundle', 'ok', '/pkg/dist/page.js'),
        check('Environment', 'rubric', 'ok', '/skills/code-generation'),
      ])
    })

    describe('the judge', () => {
      const judgeChecks = (options) => {
        const checks = examine(options)
        return [findCheck(checks, 'claude'), findCheck(checks, 'rubric')].map(({ level }) => level)
      }

      it('is off, claude and rubric both, without a base revision', () => {
        expect(judgeChecks({ tools: { claude: null }, facts: { rubric: null } })).toEqual([
          'off',
          'off',
        ])
      })

      it('fails claude with the install fix when it is missing with a base revision', () => {
        const checks = examine({ baseRevision: 'origin/main', tools: { claude: null } })

        expect(findCheck(checks, 'claude')).toEqual(
          check(
            'Tools',
            'claude',
            'fail',
            'not installed on the PATH',
            'install Claude Code with npm install -g @anthropic-ai/claude-code, or switch judge off in report.config.mjs',
          ),
        )
      })

      it('fails claude with the upgrade fix when it has no --safe-mode with a base revision', () => {
        const facts = {
          versions: { ...FACTS.versions, claude: '2.1.114 (Claude Code)' },
          claudeHasSafeMode: false,
        }

        const checks = examine({ baseRevision: 'origin/main', facts })

        expect(findCheck(checks, 'claude')).toEqual(
          check(
            'Tools',
            'claude',
            'fail',
            '2.1.114 (Claude Code) at /usr/local/bin/claude has no --safe-mode, which the judge passes',
            'upgrade Claude Code to 2.1.347 or later',
          ),
        )
      })

      it('is off for a claude with no --safe-mode without a base revision', () => {
        const checks = examine({ facts: { claudeHasSafeMode: false } })

        expect(findCheck(checks, 'claude').level).toBe('off')
      })

      it('fails the rubric naming CODE_HEALTH_RUBRIC_DIR when it is not set', () => {
        const checks = examine({ baseRevision: 'origin/main', facts: { rubric: null } })

        expect(findCheck(checks, 'rubric')).toEqual(
          check(
            'Environment',
            'rubric',
            'fail',
            'CODE_HEALTH_RUBRIC_DIR is not set',
            "set CODE_HEALTH_RUBRIC_DIR to the code-generation skill's folder",
          ),
        )
      })

      it('fails the rubric naming its folder when it holds no SKILL.md', () => {
        const rubric = { dir: '/skills/empty', hasSkill: false }

        const checks = examine({ baseRevision: 'origin/main', facts: { rubric } })

        expect(findCheck(checks, 'rubric').detail).toBe(
          'CODE_HEALTH_RUBRIC_DIR /skills/empty holds no SKILL.md',
        )
      })

      it('is off, claude and rubric both, with a base revision and judge switched off', () => {
        expect(
          judgeChecks({
            baseRevision: 'origin/main',
            raw: { steps: { judge: false } },
            tools: { claude: null },
            facts: { rubric: null },
          }),
        ).toEqual(['off', 'off'])
      })
    })

    it('returns off for a tool whose only switch is off, and no fail even though it is missing', () => {
      const checks = examine({ raw: { steps: { eslint: false } }, tools: { eslint: null } })

      expect(findCheck(checks, 'eslint')).toEqual(
        check('Tools', 'eslint', 'off', 'not installed, and every step running it is off'),
      )
    })

    it('fails the eslint check, offering to add eslint to devDependencies, when it is missing with its switch on', () => {
      expect(findCheck(examine({ tools: { eslint: null } }), 'eslint')).toEqual(
        check(
          'Tools',
          'eslint',
          'fail',
          'not installed in the repo',
          'add eslint to devDependencies, or switch eslint off in report.config.mjs',
        ),
      )
    })

    describe('no coverage provider in tools', () => {
      it('fails when coverage is on', () => {
        expect(
          findCheck(examine({ tools: { coverageProvider: null } }), 'coverage provider').level,
        ).toBe('fail')
      })

      it('returns no provider check when coverage is off', () => {
        const checks = examine({
          raw: { steps: { coverage: false } },
          tools: { coverageProvider: null },
        })

        expect(findCheck(checks, 'coverage provider')).toBeUndefined()
      })
    })

    it('warns when fallow-type-aware is missing', () => {
      expect(
        findCheck(examine({ tools: { fallowTypeAware: null } }), 'fallow-type-aware').level,
      ).toBe('warn')
    })

    it('warns when there is no fallow config with a fallow step on', () => {
      expect(findCheck(examine({ facts: { fallowConfig: null } }), 'fallow config').level).toBe(
        'warn',
      )
    })

    it('is off for a missing fallow config when every fallow step is off', () => {
      const steps = Object.fromEntries(
        [
          'fallow-health',
          'fallow-hotspots',
          'fallow-dupes',
          'fallow-dead-code',
          'fallow-architecture',
          'fallow-security',
          'fallow-viz',
        ].map((name) => [name, false]),
      )

      expect(
        findCheck(examine({ raw: { steps }, facts: { fallowConfig: null } }), 'fallow config')
          .level,
      ).toBe('off')
    })

    it('fails when the root is not a git work tree', () => {
      expect(findCheck(examine({ facts: { gitRoot: null } }), 'git')).toEqual(
        check(
          'Environment',
          'git',
          'fail',
          '/repo is not inside a git work tree',
          'run from a git checkout: churn windows and change counts read its history',
        ),
      )
    })

    it('fails, offering to install Node, when node did not start', () => {
      expect(findCheck(examine({ facts: { nodeVersion: null } }), 'node')).toEqual(
        check(
          'Environment',
          'node',
          'fail',
          'node did not start',
          'install Node 22 or later: every tool runs under it',
        ),
      )
    })

    it('fails, naming bun --bun, when node is Bun', () => {
      expect(findCheck(examine({ facts: { nodeIsBun: true } }), 'node').fix).toBe(
        'drop bun --bun, which puts Bun in place of node',
      )
    })

    it('fails, naming the build script, when there is no page bundle', () => {
      expect(findCheck(examine({ facts: { pageBundle: null } }), 'page bundle')).toEqual(
        check(
          'Environment',
          'page bundle',
          'fail',
          'dist/page.js is missing',
          "run the package's build script",
        ),
      )
    })

    it('judges the tools as if every step is on when settings is null', () => {
      const checks = examine({ settings: null, tools: { eslint: null } })

      expect(findCheck(checks, 'eslint').level).toBe('fail')
    })
  })

  describe('hasFailures', () => {
    it('is false for a warn and an off only', () => {
      expect(ReportDoctor.hasFailures([{ level: 'warn' }, { level: 'off' }])).toBe(false)
    })

    it('is true for one fail', () => {
      expect(ReportDoctor.hasFailures([{ level: 'ok' }, { level: 'fail' }])).toBe(true)
    })
  })

  describe('renderSetupLines', () => {
    it('writes one line per warn and fail, each with its fix', () => {
      const checks = examine({ tools: { eslint: null, fallowTypeAware: null } })

      expect(ReportDoctor.renderSetupLines(checks)).toEqual([
        'Setup:',
        '  eslint: not installed in the repo. Fix: add eslint to devDependencies, or switch eslint off in report.config.mjs.',
        '  fallow-type-aware: not installed, so fallow runs without type-aware analysis. Fix: reinstall code-health-report.',
      ])
    })

    it('writes nothing when every check is ok or off', () => {
      const checks = examine({ raw: { steps: { eslint: false } }, tools: { eslint: null } })

      expect(ReportDoctor.renderSetupLines(checks)).toEqual([])
    })
  })

  describe('renderDiagnosis', () => {
    it('lists claude with its version and path under Tools, and the rubric under Environment', () => {
      const text = ReportDoctor.renderDiagnosis({
        checks: examine({ baseRevision: 'origin/main' }),
        raw: null,
        settings: ReportConfig.applyDefaults({}),
        problems: [],
        baseRevision: 'origin/main',
      })

      expect(text.split('\n').filter((line) => /claude:|judge:|rubric:/.test(line))).toEqual([
        '  ok    claude: 2.1.347 (Claude Code) at /usr/local/bin/claude',
        '  on   judge: runs claude, found',
        '  ok    rubric: /skills/code-generation',
      ])
    })

    it('lists judge off as running only with --base when there is no base revision', () => {
      const text = ReportDoctor.renderDiagnosis({
        checks: examine(),
        raw: null,
        settings: ReportConfig.applyDefaults({}),
        problems: [],
      })

      expect(text.split('\n').filter((line) => line.includes('judge:'))).toEqual([
        '  off  judge: runs only with --base',
      ])
    })

    it('says report.config.mjs was not found when there is no file and no problem', () => {
      const text = ReportDoctor.renderDiagnosis({
        checks: examine(),
        raw: null,
        settings: ReportConfig.applyDefaults({}),
        problems: [],
      })

      expect(text.split('\n')[1]).toBe(
        '  report.config.mjs: not found, so every setting takes its default',
      )
    })

    it('marks a setting from the file as set, and an absent one as default', () => {
      const raw = { outDir: 'out' }
      const settings = ReportConfig.applyDefaults(raw)

      const text = ReportDoctor.renderDiagnosis({
        checks: examine({ raw }),
        raw,
        settings,
        problems: [],
      })

      expect(text.split('\n').filter((line) => /^ {2}(outDir|sourceRoot):/.test(line))).toEqual([
        '  sourceRoot: "src" (default)',
        '  outDir: "out" (set)',
      ])
    })

    it('lists config problems under Config, and leaves out Steps when settings is null', () => {
      const problems = ['unknown setting fooBar; the settings are sourceRoot']
      const checks = examine({ settings: null })

      const text = ReportDoctor.renderDiagnosis({
        checks,
        raw: { fooBar: 1 },
        settings: null,
        problems,
      })

      expect(
        text.split('\n').filter((line) => /^\S/.test(line) || line.includes('problem')),
      ).toEqual([
        'Config',
        '  problem: unknown setting fooBar; the settings are sourceRoot',
        'Tools',
        'Environment',
      ])
    })

    it("shows each tool's version and path, or missing with its fix", () => {
      const checks = examine({ tools: { eslint: null } })
      const settings = ReportConfig.applyDefaults({})

      const text = ReportDoctor.renderDiagnosis({ checks, raw: null, settings, problems: [] })

      expect(
        text.split('\n').filter((line) => /^ {2}(ok|fail) +(fallow|eslint):/.test(line)),
      ).toEqual([
        '  ok    fallow: 3.57.0 at /pkg/fallow/bin/fallow',
        '  fail  eslint: not installed in the repo. Fix: add eslint to devDependencies, or switch eslint off in report.config.mjs',
      ])
    })

    it('lists every switch under Steps, on or off, with its tool and whether that resolved', () => {
      const raw = { steps: { coverage: false } }
      const checks = examine({ raw, tools: { eslint: null } })

      const text = ReportDoctor.renderDiagnosis({
        checks,
        raw,
        settings: ReportConfig.applyDefaults(raw),
        problems: [],
      })

      expect(
        text
          .split('\n')
          .filter((line) => /^ {2}(on |off) {2}(coverage|eslint|fallow-viz):/.test(line)),
      ).toEqual([
        '  off  coverage: runs vitest, found',
        '  on   fallow-viz: runs fallow, found',
        '  on   eslint: runs eslint, missing',
      ])
    })
  })
})
