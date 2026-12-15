import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { minimatch } from 'minimatch'

// The page's scope: every file under the source root that sourceFiles matches and excludedFiles
// misses, tests included.
export class ScopeFiles {
  // Given onlyPaths, the scope holds those paths alone.
  static list(root, config, onlyPaths = null) {
    return readdirSync(join(root, config.sourceRoot), { recursive: true })
      .map((relative) => `${config.sourceRoot}/${relative.split('\\').join('/')}`)
      .filter((path) => ScopeFiles.isInScope(path, config))
      .filter((path) => onlyPaths === null || onlyPaths.includes(path))
      .sort()
      .map((path) => ({
        path,
        lines: ScopeFiles.countLines(readFileSync(join(root, path), 'utf8')),
        isTest: ScopeFiles.isTest(path, config.testFiles),
      }))
  }

  static isInScope(path, { sourceRoot, sourceFiles, excludedFiles }) {
    const matches = (globs) => globs.some((glob) => minimatch(path, glob, { dot: true }))
    return path.startsWith(`${sourceRoot}/`) && matches(sourceFiles) && !matches(excludedFiles)
  }

  static isTest(path, testFiles) {
    return testFiles.some((glob) => minimatch(path, glob))
  }

  static countLines(text) {
    return text.split('\n').filter((line) => line.trim() !== '').length
  }
}
