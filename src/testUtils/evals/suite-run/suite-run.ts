// Which code ran and which model answered, so a red run means something (FR14).
export interface SuiteRun {
  commit: string
  uncommittedChanges: boolean
  provider: string
  model: string
  // Empty when none was sent.
  reasoningEffort: string
  pluginVersion: string
  startedAt: Date
}
