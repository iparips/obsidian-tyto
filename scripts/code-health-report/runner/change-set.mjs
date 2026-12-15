import { spawnSync } from 'node:child_process'

// Flags that override a developer's diff config, so the parse always sees one format.
const DIFF_FLAGS = [
  '--no-color',
  '--no-ext-diff',
  '-M',
  '-U3',
  '--src-prefix=a/',
  '--dst-prefix=b/',
]

// A changed file: { path, status: 'added' | 'modified', diff: string | null, changedLines: number[] | null };
// diff and changedLines are null for an untracked file, every line of which is the branch's.
export class ChangeSet {
  // The commit, or null when git finds none.
  static resolveMergeBase(root, baseRevision) {
    const result = ChangeSet.git(root, ['merge-base', 'HEAD', baseRevision])
    return result.status === 0 ? result.stdout.trim() : null
  }

  static read({ root, sourceRoot, baseRevision, mergeBase, isInScopeFn }) {
    const diff = ChangeSet.readGit(root, ['diff', ...DIFF_FLAGS, mergeBase, '--', sourceRoot])
    const files = [...ChangeSet.parseDiff(diff), ...ChangeSet.readUntracked(root, sourceRoot)]
      .filter((file) => isInScopeFn(file.path))
      .sort((a, b) => a.path.localeCompare(b.path))
    return { baseRevision, mergeBase, files }
  }

  static readUntracked(root, sourceRoot) {
    const args = ['ls-files', '--others', '--exclude-standard', '--', sourceRoot]
    return ChangeSet.readGit(root, args)
      .split('\n')
      .filter(Boolean)
      .map((path) => ({ path, status: 'added', diff: null, changedLines: null }))
  }

  // Changed files, deletions left out.
  static parseDiff(diffText) {
    return diffText
      .split(/^(?=diff --git )/m)
      .filter((section) => section.startsWith('diff --git '))
      .map((section) => ({ section, header: section.split(/^@@/m)[0] }))
      .filter(({ header }) => !ChangeSet.isDeleted(header))
      .map(({ section, header }) => ({
        path: ChangeSet.readPath(header),
        status: /^new file mode /m.test(header) ? 'added' : 'modified',
        diff: section,
        changedLines: ChangeSet.parseChangedLines(section),
      }))
  }

  static isDeleted(header) {
    return /^deleted file mode /m.test(header) || /^\+\+\+ \/dev\/null$/m.test(header)
  }

  // A pure rename has no +++ line. Git ends a path holding a space with a tab.
  static readPath(header) {
    const match = header.match(/^\+\+\+ b\/(.*)$/m) ?? header.match(/^rename to (.*)$/m)
    return match[1].replace(/\t$/, '')
  }

  // The new-side numbers of the + lines.
  static parseChangedLines(fileDiff) {
    return fileDiff.split('\n').reduce(ChangeSet.countLine, { next: null, changed: [] }).changed
  }

  // next is the new-side number of the line after this one, null before the first hunk.
  static countLine({ next, changed }, line) {
    const hunk = line.match(/^@@ -\d+(?:,\d+)? \+(\d+)(?:,\d+)? @@/)
    if (hunk) return { next: Number(hunk[1]), changed }
    if (next === null || line.startsWith('-') || line.startsWith('\\')) return { next, changed }
    if (line.startsWith('+')) return { next: next + 1, changed: [...changed, next] }
    return { next: next + 1, changed }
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
