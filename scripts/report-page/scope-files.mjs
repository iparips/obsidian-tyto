import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { minimatch } from 'minimatch'

const SOURCE = /\.tsx?$/
const DECLARATION = /\.d\.ts$/

// The page's scope: every .ts and .tsx under src less declarations, tests included.
export class ScopeFiles {
  static list(root, testFiles) {
    return readdirSync(join(root, 'src'), { recursive: true })
      .map((relative) => `src/${relative.split('\\').join('/')}`)
      .filter((path) => SOURCE.test(path) && !DECLARATION.test(path))
      .sort()
      .map((path) => ({
        path,
        lines: ScopeFiles.countLines(readFileSync(join(root, path), 'utf8')),
        isTest: ScopeFiles.isTest(path, testFiles),
      }))
  }

  static isTest(path, testFiles) {
    return testFiles.some((glob) => minimatch(path, glob))
  }

  static countLines(text) {
    return text.split('\n').filter((line) => line.trim() !== '').length
  }
}
