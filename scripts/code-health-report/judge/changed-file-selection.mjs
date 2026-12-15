import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { JudgePrompt } from './judge-prompt.mjs'

// Which of the change set's files the judge reads, and which it skips and why.
export class ChangedFileSelection {
  // An untracked file has no diff, so every one of its lines is the branch's.
  static readChangedFile(file, root) {
    const text = readFileSync(join(root, file.path), 'utf8')
    const lineCount = JudgePrompt.splitLines(text).length
    const every = Array.from({ length: lineCount }, (_, index) => index + 1)
    return { ...file, text, lineCount, changedLines: file.changedLines ?? every }
  }

  // Source before test files, then most changed lines, then path (D11). A file with none is not judged.
  static selectFiles(files, maxFiles, isTestFn) {
    const ordered = files
      .filter((file) => file.changedLines.length > 0)
      .sort(
        (a, b) =>
          Number(isTestFn(a.path)) - Number(isTestFn(b.path)) ||
          b.changedLines.length - a.changedLines.length ||
          a.path.localeCompare(b.path),
      )
    const capped = ordered
      .slice(maxFiles)
      .map(({ path }) => ({ path, reason: `past the ${maxFiles}-file cap` }))
    const unchanged = files
      .filter((file) => file.changedLines.length === 0)
      .map(({ path }) => ({ path, reason: 'no changed lines' }))
    const skipped = [...capped, ...unchanged].sort((a, b) => a.path.localeCompare(b.path))
    return { judged: ordered.slice(0, maxFiles), skipped }
  }
}
