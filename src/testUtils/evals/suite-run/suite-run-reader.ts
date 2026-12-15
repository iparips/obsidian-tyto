import { PluginManifest } from '../plugin-manifest'
import { GitState, RunGitFn } from './git-state'
import { SuiteRun } from './suite-run'

export class SuiteRunReader {
  // env and runGitFn default to process.env and git itself; tests pass a scripted git.
  static read(
    provider: string,
    model: string,
    reasoningEffort: string,
    env: Record<string, string | undefined> = process.env,
    runGitFn?: RunGitFn,
  ): SuiteRun {
    const git = GitState.read(env, runGitFn)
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
