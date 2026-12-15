import { EnvironmentChecks } from './environment-checks.mjs'
import { DEFAULT_SETTINGS, STEP_SWITCHES } from './report-config.mjs'
import { ToolChecks } from './tool-checks.mjs'

// What a run depends on, judged into checks: a normal run prints the warn and fail ones and carries
// on, and --doctor prints them all. A check: { section, subject, level, detail, fix }, where level is
// ok, off, warn or fail, and fix is empty when ok.
export class ReportDoctor {
  // Settings are null when the config has problems; the tools are then judged as if every step is on.
  // The judge runs only with a base revision, so without one its switch is judged off.
  static examine({ settings, tools, facts, root, baseRevision = null }) {
    const configured = (settings ?? DEFAULT_SETTINGS).steps
    const steps = { ...configured, judge: configured.judge && baseRevision !== null }
    return [
      ...ToolChecks.examine(steps, tools, facts, root),
      ...EnvironmentChecks.examine(steps, facts, root),
    ]
  }

  static hasFailures(checks) {
    return checks.some((check) => check.level === 'fail')
  }

  static renderSetupLines(checks) {
    const lines = checks
      .filter((check) => check.level === 'warn' || check.level === 'fail')
      .map((check) => `  ${check.subject}: ${check.detail}. Fix: ${check.fix}.`)
    return lines.length > 0 ? ['Setup:', ...lines] : []
  }

  static renderDiagnosis({ checks, raw, settings, problems, baseRevision = null }) {
    const sections = [
      ReportDoctor.renderConfig(raw, settings, problems),
      ReportDoctor.renderChecks('Tools', checks),
      settings === null ? [] : ReportDoctor.renderSteps(settings, checks, baseRevision),
      ReportDoctor.renderChecks('Environment', checks),
    ]
    return sections.flat().join('\n')
  }

  static renderConfig(raw, settings, problems) {
    const found =
      raw === null && problems.length === 0
        ? 'not found, so every setting takes its default'
        : 'found'
    const lines =
      settings === null
        ? problems.map((problem) => `  problem: ${problem}`)
        : Object.entries(settings).map(([key, value]) =>
            ReportDoctor.renderSetting(key, value, raw),
          )
    return ['Config', `  report.config.mjs: ${found}`, ...lines, '']
  }

  static renderSetting(key, value, raw) {
    const source = raw !== null && key in raw ? 'set' : 'default'
    return `  ${key}: ${JSON.stringify(value)} (${source})`
  }

  static renderChecks(section, checks) {
    const lines = checks
      .filter((check) => check.section === section)
      .map(
        (check) =>
          `  ${check.level.padEnd(4)}  ${check.subject}: ${check.detail}${check.fix ? `. Fix: ${check.fix}` : ''}`,
      )
    return [section, ...lines, '']
  }

  // The judge runs only with a base revision, whatever its switch says.
  static renderSteps(settings, checks, baseRevision) {
    const lines = STEP_SWITCHES.map((name) => {
      if (name === 'judge' && baseRevision === null) return '  off  judge: runs only with --base'
      const tool = ToolChecks.getSwitchTool(name)
      const found = checks.some((check) => check.subject === tool && check.level === 'ok')
      return `  ${settings.steps[name] ? 'on ' : 'off'}  ${name}: runs ${tool}, ${found ? 'found' : 'missing'}`
    })
    return ['Steps', ...lines, '']
  }
}
