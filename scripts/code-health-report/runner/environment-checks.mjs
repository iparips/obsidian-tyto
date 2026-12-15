import { RUBRIC_DIR_VARIABLE } from '../judge/rubric.mjs'
import { ToolChecks } from './tool-checks.mjs'

const SECTION = 'Environment'

// The doctor's Environment section: fallow's config, git, node and the page bundle.
export class EnvironmentChecks {
  static examine(steps, facts, root) {
    return [
      EnvironmentChecks.checkFallowConfig(steps, facts),
      EnvironmentChecks.checkGit(facts, root),
      EnvironmentChecks.checkNode(facts),
      EnvironmentChecks.checkPageBundle(facts),
      EnvironmentChecks.checkRubric(steps, facts),
    ]
  }

  static checkFallowConfig(steps, facts) {
    const subject = 'fallow config'
    if (facts.fallowConfig !== null)
      return EnvironmentChecks.judge(subject, 'ok', facts.fallowConfig)
    if (!ToolChecks.isRunByAnyStep('fallow', steps))
      return EnvironmentChecks.judge(subject, 'off', 'none, and every fallow step is off')
    const detail = 'no .fallowrc.json or .fallowrc.jsonc in the root, so fallow uses its defaults'
    return EnvironmentChecks.judge(
      subject,
      'warn',
      detail,
      "add .fallowrc.jsonc to set fallow's rules",
    )
  }

  static checkGit(facts, root) {
    if (facts.gitRoot !== null) return EnvironmentChecks.judge('git', 'ok', facts.gitRoot)
    const detail = `${root} is not inside a git work tree`
    const fix = 'run from a git checkout: churn windows and change counts read its history'
    return EnvironmentChecks.judge('git', 'fail', detail, fix)
  }

  // A node that reports Bun is bun --bun's shim, under which Vitest's coverage fails.
  static checkNode(facts) {
    if (facts.nodeVersion === null) {
      const fix = 'install Node 22 or later: every tool runs under it'
      return EnvironmentChecks.judge('node', 'fail', 'node did not start', fix)
    }
    if (facts.nodeIsBun) {
      const fix = 'drop bun --bun, which puts Bun in place of node'
      return EnvironmentChecks.judge('node', 'fail', 'node on the PATH runs Bun', fix)
    }
    return EnvironmentChecks.judge('node', 'ok', facts.nodeVersion)
  }

  static checkPageBundle(facts) {
    const subject = 'page bundle'
    if (facts.pageBundle !== null) return EnvironmentChecks.judge(subject, 'ok', facts.pageBundle)
    const fix = "run the package's build script"
    return EnvironmentChecks.judge(subject, 'fail', 'dist/page.js is missing', fix)
  }

  static checkRubric(steps, facts) {
    if (!steps.judge) return EnvironmentChecks.judge('rubric', 'off', 'not read, the judge is off')
    if (facts.rubric?.hasSkill) return EnvironmentChecks.judge('rubric', 'ok', facts.rubric.dir)
    const detail = facts.rubric
      ? `${RUBRIC_DIR_VARIABLE} ${facts.rubric.dir} holds no SKILL.md`
      : `${RUBRIC_DIR_VARIABLE} is not set`
    const fix = `set ${RUBRIC_DIR_VARIABLE} to the code-generation skill's folder`
    return EnvironmentChecks.judge('rubric', 'fail', detail, fix)
  }

  static judge(subject, level, detail, fix = '') {
    return { section: SECTION, subject, level, detail, fix }
  }
}
