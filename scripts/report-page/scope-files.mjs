import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

const SOURCE = /\.tsx?$/
const DECLARATION = /\.d\.ts$/

// The page's scope: every .ts and .tsx under src less declarations, tests included.
export class ScopeFiles {
  static list(root) {
    return readdirSync(join(root, 'src'), { recursive: true })
      .map((relative) => `src/${relative.split('\\').join('/')}`)
      .filter((path) => SOURCE.test(path) && !DECLARATION.test(path))
      .sort()
      .map((path) => ({
        path,
        lines: ScopeFiles.countLines(readFileSync(join(root, path), 'utf8')),
        isTest: ScopeFiles.isTest(path),
      }))
  }

  // The coverage config's exclude list: a tests folder anywhere, and src/testUtils.
  static isTest(path) {
    return path.split('/').includes('tests') || path.startsWith('src/testUtils/')
  }

  static countLines(text) {
    return text.split('\n').filter((line) => line.trim() !== '').length
  }
}
