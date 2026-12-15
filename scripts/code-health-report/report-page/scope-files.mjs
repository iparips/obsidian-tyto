import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { minimatch } from 'minimatch'

// The page's scope: every file under the source root that sourceFiles matches and excludedFiles
// misses, tests included.
export class ScopeFiles {
  static list(root, config) {
    return readdirSync(join(root, config.sourceRoot), { recursive: true })
      .map((relative) => `${config.sourceRoot}/${relative.split('\\').join('/')}`)
      .filter((path) => ScopeFiles.isInScope(path, config))
      .sort()
      .map((path) => ({
        path,
        lines: ScopeFiles.countLines(readFileSync(join(root, path), 'utf8')),
        isTest: ScopeFiles.isTest(path, config.testFiles),
      }))
  }

  static isInScope(path, { sourceFiles, excludedFiles }) {
    const matches = (globs) => globs.some((glob) => minimatch(path, glob, { dot: true }))
    return matches(sourceFiles) && !matches(excludedFiles)
  }

  static isTest(path, testFiles) {
    return testFiles.some((glob) => minimatch(path, glob))
  }

  static countLines(text) {
    return text.split('\n').filter((line) => line.trim() !== '').length
  }
}
