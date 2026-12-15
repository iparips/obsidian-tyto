import { existsSync } from 'node:fs'

// fallow and ESLint exit 1 for findings and 2 for an error; the rest exit non-zero only on failure.
const FINDINGS_TOOLS = new Set(['fallow', 'eslint'])

// What a step's run comes to, as the summary, the page and the exit code read it.
export class StepOutcomes {
  static classify(step, { code, note }) {
    if (!StepOutcomes.isFinished(step, code))
      return { outcome: 'failed', fatal: true, code, note: note ?? `exit ${code}` }
    if (step.output && !existsSync(step.output))
      return { outcome: 'failed', fatal: true, code, note: `wrote no ${step.output}` }
    if (code === 1) return { outcome: 'ran with findings', ran: true, code }
    return { outcome: 'ran', ran: true, code }
  }

  static isFinished(step, code) {
    return code === 0 || (code === 1 && FINDINGS_TOOLS.has(step.tool))
  }

  static switchedOff(reason = 'switched off in report.config.mjs') {
    return { outcome: 'off', ran: false, fatal: false, note: reason }
  }

  static toolNotFound(step, root) {
    return {
      outcome: 'failed',
      ran: false,
      fatal: true,
      note: `${step.missing} is not installed in ${root}`,
    }
  }
}
