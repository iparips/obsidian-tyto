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
  compliance: 'judge/findings.json',
}
const INPUT_STEPS = {
  coverage: 'coverage',
  health: 'fallow-health',
  dupes: 'fallow-dupes',
  deadCode: 'fallow-dead-code',
  security: 'fallow-security',
  eslint: 'eslint',
  compliance: 'judge',
}

// Each tool's JSON, read only when the report's results say its step ran, so the page and the
// summary table never disagree. A JSON is null when its step did not run.
export class ReportInputs {
  // changeSet is ChangeSet.read's value, or null without --base.
  static read({ outcomes, windows, out, root, config, changeSet = null }) {
    const run = { outcomes, root, out }
    const hotspots = Object.fromEntries(
      windows.map((w) => [
        w,
        ReportInputs.readJson(run, `fallow-hotspots-${w}`, `fallow/hotspots-${w}.json`),
      ]),
    )
    const steps = [...Object.values(INPUT_STEPS), ...windows.map((w) => `fallow-hotspots-${w}`)]
    return {
      scope: ScopeFiles.list(root, config, changeSet?.files.map((file) => file.path) ?? null),
      sourceRoot: config.sourceRoot,
      ...ReportInputs.readSingles(run),
      hotspots,
      statuses: Object.fromEntries(
        steps.map((step) => [step, ReportInputs.getStatus(outcomes, step)]),
      ),
      changeSet: ReportInputs.summariseChangeSet(changeSet),
    }
  }

  static readSingles(run) {
    return Object.fromEntries(
      Object.entries(INPUT_FILES).map(([key, file]) => [
        key,
        ReportInputs.readJson(run, INPUT_STEPS[key], file),
      ]),
    )
  }

  static readJson({ outcomes, root, out }, step, file) {
    return outcomes.get(step)?.ran
      ? JSON.parse(readFileSync(resolve(root, out, file), 'utf8'))
      : null
  }

  static summariseChangeSet(changeSet) {
    if (changeSet === null) return null
    const { baseRevision, mergeBase, files } = changeSet
    return { baseRevision, mergeBase, fileCount: files.length }
  }

  static getStatus(outcomes, step) {
    const result = outcomes.get(step) ?? { ran: false, outcome: 'missing', note: '' }
    return { ran: result.ran, step, outcome: result.outcome, note: result.note }
  }
}
