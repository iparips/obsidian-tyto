import { PluginManifest } from '../plugin-manifest'
import { GitFacts, GitState } from './git-state'
import { SuiteRun } from './suite-run'

export class SuiteRunReader {
  static read(
    provider: string,
    model: string,
    reasoningEffort: string,
    git: GitFacts = GitState.read(),
  ): SuiteRun {
    return {
      ...git,
      provider,
      model,
      reasoningEffort,
      pluginVersion: PluginManifest.getVersion(),
      startedAt: new Date(),
    }
  }
}
