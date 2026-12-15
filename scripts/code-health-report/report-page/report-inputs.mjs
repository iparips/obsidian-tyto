import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { ScopeFiles } from './scope-files.mjs'

const INPUT_FILES = {
  coverage: 'coverage/coverage-final.json',
  health: 'fallow/health.json',
  dupes: 'fallow/dupes.json',
  deadCode: 'fallow/dead-code.json',
  security: 'fallow/security.json',
  eslint: 'eslint/report.json',
}
const INPUT_STEPS = {
  coverage: 'coverage',
  health: 'fallow-health',
  dupes: 'fallow-dupes',
  deadCode: 'fallow-dead-code',
  security: 'fallow-security',
  eslint: 'eslint',
}

// Each tool's JSON, read only when the report's results say its step ran, so the page and the
// summary table never disagree. A JSON is null when its step did not run.
export class ReportInputs {
  static read({ outcomes, windows, out, root, config }) {
    const readJson = (step, file) =>
      outcomes.get(step)?.ran ? JSON.parse(readFileSync(resolve(root, out, file), 'utf8')) : null
    const single = Object.fromEntries(
      Object.entries(INPUT_FILES).map(([key, file]) => [key, readJson(INPUT_STEPS[key], file)]),
    )
    const hotspots = Object.fromEntries(
      windows.map((w) => [w, readJson(`fallow-hotspots-${w}`, `fallow/hotspots-${w}.json`)]),
    )
    const steps = [...Object.values(INPUT_STEPS), ...windows.map((w) => `fallow-hotspots-${w}`)]
    return {
      scope: ScopeFiles.list(root, config),
      sourceRoot: config.sourceRoot,
      ...single,
      hotspots,
      statuses: Object.fromEntries(
        steps.map((step) => [step, ReportInputs.getStatus(outcomes, step)]),
      ),
    }
  }

  static getStatus(outcomes, step) {
    const result = outcomes.get(step) ?? { ran: false, outcome: 'missing', note: '' }
    return { ran: result.ran, step, outcome: result.outcome, note: result.note }
  }
}
