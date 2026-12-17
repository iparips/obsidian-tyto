import { spawnSync } from 'node:child_process'

// Lower-case d leaves deleted files out, and -M names a renamed file by its new path.
const DIFF_FLAGS = ['--no-ext-diff', '--name-only', '--diff-filter=d', '-M']
const UNTRACKED = ['ls-files', '--others', '--exclude-standard']

// The files a branch changed, each { path }: committed, uncommitted and untracked, deletions left out.
export class ChangeSet {
  // The commit, or null when git finds none.
  static resolveMergeBase(root, baseRevision) {
    const result = ChangeSet.git(root, ['merge-base', 'HEAD', baseRevision])
    return result.status === 0 ? result.stdout.trim() : null
  }

  static read({ root, sourceRoot, baseRevision, mergeBase, isInScopeFn }) {
    const files = [
      ...ChangeSet.listFiles(root, ['diff', ...DIFF_FLAGS, mergeBase, '--', sourceRoot]),
      ...ChangeSet.listFiles(root, [...UNTRACKED, '--', sourceRoot]),
    ]
      .filter((file) => isInScopeFn(file.path))
      .sort((a, b) => a.path.localeCompare(b.path))
    return { baseRevision, mergeBase, files }
  }

  static listFiles(root, args) {
    return ChangeSet.readGit(root, args)
      .split('\n')
      .filter(Boolean)
      .map((path) => ({ path }))
  }

  static readGit(root, args) {
    const result = ChangeSet.git(root, args)
    if (result.status !== 0) throw new Error(`git ${args[0]} failed: ${result.stderr.trim()}`)
    return result.stdout
  }

  static git(root, args) {
    return spawnSync('git', ['-c', 'core.quotePath=false', ...args], {
      cwd: root,
      encoding: 'utf8',
      maxBuffer: 256 * 1024 * 1024,
    })
  }
}
