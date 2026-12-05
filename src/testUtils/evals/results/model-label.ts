import { SuiteRun } from './suite-run'

// The model as a run's logs and pages name it: with its reasoning effort when one
// was sent, since the same model at two efforts answers at two speeds.
export class ModelLabel {
  static describe(suiteRun: SuiteRun): string {
    if (suiteRun.reasoningEffort === '') return suiteRun.model
    return `${suiteRun.model}, reasoning ${suiteRun.reasoningEffort}`
  }

  // The same, as the end of a folder name.
  static describeForPath(suiteRun: SuiteRun): string {
    if (suiteRun.reasoningEffort === '') return suiteRun.model
    return `${suiteRun.model}-reasoning-${suiteRun.reasoningEffort}`
  }
}
