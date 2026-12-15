import { STEP_SWITCHES } from './report-config.mjs'

// Every other switch runs fallow.
const SWITCH_TOOLS = { coverage: 'vitest', eslint: 'eslint', judge: 'claude' }
const TOOLS = [
  { key: 'fallow', home: 'with code-health-report', fix: 'reinstall code-health-report' },
  {
    key: 'eslint',
    home: 'in the repo',
    fix: 'add eslint to devDependencies, or switch eslint off',
  },
  {
    key: 'vitest',
    home: 'in the repo',
    fix: 'add vitest to devDependencies, or switch coverage off',
  },
  {
    key: 'claude',
    home: 'on the PATH',
    fix: 'install Claude Code with npm install -g @anthropic-ai/claude-code, or switch judge off',
  },
]
const SECTION = 'Tools'

// The doctor's Tools section: each tool resolved, with its version and path, or what it costs missing.
export class ToolChecks {
  static examine(steps, tools, facts, root) {
    return [
      ...TOOLS.map((tool) =>
        tool.key === 'claude'
          ? ToolChecks.checkClaude(tool, steps, tools, facts)
          : ToolChecks.checkTool(tool, steps, tools, facts),
      ),
      ToolChecks.checkTypeAware(tools, facts),
      ...ToolChecks.checkCoverageProvider(steps, tools, facts, root),
    ]
  }

  static getSwitchTool(name) {
    return SWITCH_TOOLS[name] ?? 'fallow'
  }

  static isRunByAnyStep(key, steps) {
    return STEP_SWITCHES.some((name) => steps[name] && ToolChecks.getSwitchTool(name) === key)
  }

  static checkTool({ key, home, fix }, steps, tools, facts) {
    if (tools[key] !== null) return ToolChecks.ok(key, key, tools, facts)
    if (!ToolChecks.isRunByAnyStep(key, steps))
      return ToolChecks.judge(key, 'off', 'not installed, and every step running it is off')
    return ToolChecks.judge(key, 'fail', `not installed ${home}`, `${fix} in report.config.mjs`)
  }

  // A claude without --safe-mode fails every judge call, so it fails here when the judge runs.
  static checkClaude(tool, steps, tools, facts) {
    if (tools.claude === null || facts.claudeHasSafeMode !== false)
      return ToolChecks.checkTool(tool, steps, tools, facts)
    const detail = `${facts.versions.claude} at ${tools.claude} has no --safe-mode, which the judge passes`
    if (!ToolChecks.isRunByAnyStep('claude', steps))
      return ToolChecks.judge('claude', 'off', `${detail}, and the judge is off`)
    return ToolChecks.judge('claude', 'fail', detail, 'upgrade Claude Code to 2.1.347 or later')
  }

  static checkTypeAware(tools, facts) {
    const subject = 'fallow-type-aware'
    if (tools.fallowTypeAware !== null)
      return ToolChecks.ok(subject, 'fallowTypeAware', tools, facts)
    const detail = 'not installed, so fallow runs without type-aware analysis'
    return ToolChecks.judge(subject, 'warn', detail, 'reinstall code-health-report')
  }

  static checkCoverageProvider(steps, tools, facts, root) {
    const subject = 'coverage provider'
    if (!steps.coverage) return []
    if (tools.coverageProvider !== null)
      return [ToolChecks.ok(subject, 'coverageProvider', tools, facts)]
    const detail = `neither @vitest/coverage-v8 nor @vitest/coverage-istanbul is installed in ${root}`
    const fix =
      'add @vitest/coverage-v8 to devDependencies, or switch coverage off in report.config.mjs'
    return [ToolChecks.judge(subject, 'fail', detail, fix)]
  }

  static ok(subject, key, tools, facts) {
    return ToolChecks.judge(subject, 'ok', `${facts.versions[key]} at ${tools[key]}`)
  }

  static judge(subject, level, detail, fix = '') {
    return { section: SECTION, subject, level, detail, fix }
  }
}
