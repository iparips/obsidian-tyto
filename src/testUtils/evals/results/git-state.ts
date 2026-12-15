import { execFileSync } from 'node:child_process'

const SHORT_SHA = 7

export interface GitFacts {
  commit: string
  uncommittedChanges: boolean
}

export type RunGitFn = (args: readonly string[]) => string

// Tests pass a scripted git, and Actions sets GITHUB_SHA, so only a laptop run shells out.
/* v8 ignore next */
const runGit: RunGitFn = (args) => execFileSync('git', args, { encoding: 'utf8' })

// The commit a run tested. Actions names it in GITHUB_SHA and checks out a
// clean tree; a laptop asks git, and says whether src or evals had edits.
export class GitState {
  static read(
    env: Record<string, string | undefined> = process.env,
    runGitFn: RunGitFn = runGit,
  ): GitFacts {
    const sha = env.GITHUB_SHA
    if (sha) return { commit: sha.slice(0, SHORT_SHA), uncommittedChanges: false }
    return {
      commit: runGitFn(['rev-parse', `--short=${SHORT_SHA}`, 'HEAD']).trim(),
      uncommittedChanges: runGitFn(['status', '--porcelain', '--', 'src', 'evals']).trim() !== '',
    }
  }
}
