import { CaseTally } from '../report/case-tally'

// Where a suite run's failed runs go: a results folder for several cases or --report, else the console.
export interface CaseReporter {
  // Each failed or errored run's log, as the case finishes.
  reportCase(tally: CaseTally): void
  // Once every case has finished.
  reportSuite(tallies: readonly CaseTally[]): void
  // Null when nothing is written to disk.
  getResultsPath(): string | null
}
