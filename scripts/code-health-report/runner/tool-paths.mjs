import { accessSync, constants, readFileSync, statSync } from 'node:fs'
import { createRequire } from 'node:module'
import { delimiter, dirname, join } from 'node:path'

const COVERAGE_PROVIDERS = ['@vitest/coverage-v8', '@vitest/coverage-istanbul']

// Each tool's bin by path, so a repo running the report directly needs no node_modules/.bin on its PATH.
// fallow comes from the package, which parses its JSON; ESLint and Vitest from the repo, whose configs they load.
export class ToolPaths {
  // packageUrl is the package's own import.meta.url, a parameter so tests can start elsewhere.
  static resolve(root, packageUrl) {
    const rootFile = join(root, 'package.json')
    return {
      fallow: ToolPaths.findBin('fallow', packageUrl),
      fallowTypeAware: ToolPaths.findBin('fallow-type-aware', packageUrl),
      eslint: ToolPaths.findBin('eslint', rootFile),
      vitest: ToolPaths.findBin('vitest', rootFile),
      coverageProvider: ToolPaths.findCoverageProvider(rootFile),
      claude: ToolPaths.findOnPath('claude', process.env.PATH ?? ''),
    }
  }

  // claude is installed globally, not as a package, so only the PATH finds it.
  static findOnPath(name, pathVariable) {
    const candidates = pathVariable
      .split(delimiter)
      .filter(Boolean)
      .map((folder) => join(folder, name))
    return candidates.find((path) => ToolPaths.isExecutableFile(path)) ?? null
  }

  static isExecutableFile(path) {
    try {
      accessSync(path, constants.X_OK)
      return statSync(path).isFile()
    } catch {
      return false
    }
  }

  static findCoverageProvider(rootFile) {
    const folders = COVERAGE_PROVIDERS.map((name) => ToolPaths.findPackage(name, rootFile))
    return folders.find((folder) => folder !== null) ?? null
  }

  static findBin(packageName, fromFile) {
    const folder = ToolPaths.findPackage(packageName, fromFile)
    if (folder === null) return null
    const { bin } = JSON.parse(readFileSync(join(folder, 'package.json'), 'utf8'))
    const entry = typeof bin === 'string' ? bin : bin?.[packageName]
    return entry ? join(folder, entry) : null
  }

  static findPackage(packageName, fromFile) {
    try {
      return dirname(createRequire(fromFile).resolve(`${packageName}/package.json`))
    } catch {
      return null
    }
  }
}
