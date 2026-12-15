import { ModelLabel } from './model-label'
import { SuiteRun } from './suite-run'

// What a suite run tested, as both pages head it before saying how far it got.
export class SuiteRunLabel {
  static describe(suiteRun: SuiteRun): string {
    const changes = suiteRun.uncommittedChanges ? ', with uncommitted changes' : ''
    return `Commit ${suiteRun.commit}${changes}. Model ${ModelLabel.describe(suiteRun)}. Plugin ${suiteRun.pluginVersion}.`
  }
}
