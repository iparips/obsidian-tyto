import { Attempt, Outcomes } from '../../../shared/models/outcome'
import { EvalCase } from './eval-case'

// Which cases a run takes, and how often, read from what the person typed. A
// misspelt id fails rather than running nothing, since every run is paid for.
export class CaseSelection {
  static select(
    cases: readonly EvalCase[],
    filter: string | undefined,
    runs: string | undefined,
  ): Attempt<EvalCase[]> {
    const ids = CaseSelection.parseIds(filter)
    const unknown = ids.filter((id) => !cases.some((evalCase) => evalCase.id === id))
    if (unknown.length > 0)
      return Outcomes.failure('apply', `no case with the id ${unknown.join(', ')}`)
    const runCount = CaseSelection.parseRuns(runs)
    if (runCount === 0)
      return Outcomes.failure('apply', `runs must be a whole number above 0, got ${runs}`)
    const chosen = ids.length === 0 ? cases : cases.filter((evalCase) => ids.includes(evalCase.id))
    return Outcomes.success(
      chosen.map((evalCase) => (runCount === null ? evalCase : { ...evalCase, runs: runCount })),
    )
  }

  private static parseIds(filter: string | undefined): string[] {
    return (filter ?? '')
      .split(',')
      .map((id) => id.trim())
      .filter((id) => id !== '')
  }

  // Null keeps each case's own count; 0 marks a value that is not a count.
  private static parseRuns(runs: string | undefined): number | null {
    if (runs === undefined || runs.trim() === '') return null
    const count = Number(runs)
    return Number.isInteger(count) && count > 0 ? count : 0
  }
}
