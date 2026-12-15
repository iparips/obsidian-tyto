import { spawnSync } from 'node:child_process'
import { existsSync, statSync } from 'node:fs'
import { isAbsolute, join, posix } from 'node:path'
import { pathToFileURL } from 'node:url'

const CONFIG_FILE = 'report.config.mjs'

export const STEP_SWITCHES = [
  'coverage',
  'fallow-health',
  'fallow-hotspots',
  'fallow-dupes',
  'fallow-dead-code',
  'fallow-architecture',
  'fallow-security',
  'fallow-viz',
  'eslint',
  'judge',
]

// Today's Tyto values, so a repo that sets nothing gets what Tyto got.
export const DEFAULT_SETTINGS = Object.freeze({
  sourceRoot: 'src',
  sourceFiles: ['**/*.{ts,tsx}'],
  excludedFiles: ['**/*.d.ts'],
  testFiles: ['**/*.{test,spec}.{ts,tsx}'],
  outDir: 'reports',
  eslintConfig: null,
  eslintRuleWeights: {},
  judgeModel: 'claude-opus-5-5',
  judgeMaxFiles: 30,
  judgeSkipRules: [],
  steps: Object.fromEntries(STEP_SWITCHES.map((name) => [name, true])),
})

const CHECKS = {
  sourceRoot: (value, root) => ReportConfig.checkSourceRoot(value, root),
  sourceFiles: (value) => ReportConfig.checkGlobs('sourceFiles', value),
  excludedFiles: (value) => ReportConfig.checkGlobs('excludedFiles', value),
  testFiles: (value) => ReportConfig.checkGlobs('testFiles', value),
  outDir: (value, root) => ReportConfig.checkOutDir(value, root),
  eslintConfig: (value, root) => ReportConfig.checkEslintConfig(value, root),
  eslintRuleWeights: (value) => ReportConfig.checkWeights(value),
  judgeModel: (value) => ReportConfig.checkJudgeModel(value),
  judgeMaxFiles: (value) => ReportConfig.checkJudgeMaxFiles(value),
  judgeSkipRules: (value) => ReportConfig.checkJudgeSkipRules(value),
  steps: (value) => ReportConfig.checkSteps(value),
}

// report.config.mjs, checked whole before the run deletes outDir, since a wrong outDir deletes the wrong folder.
export class ReportConfig {
  // The default export, or null when there is no file, so the bin can say so. Throws what the import throws.
  static async load(root) {
    const file = join(root, CONFIG_FILE)
    if (!existsSync(file)) return null
    // eslint-disable-next-line no-unsanitized/method -- the repo's own config, at a path it chose
    return (await import(pathToFileURL(file).href)).default
  }

  static findProblems(raw, root) {
    if (!ReportConfig.isPlainObject(raw)) return ['must export default an object of settings']
    return Object.entries(raw).flatMap(([key, value]) =>
      ReportConfig.checkSetting(key, value, root),
    )
  }

  static applyDefaults(raw) {
    return { ...DEFAULT_SETTINGS, ...raw, steps: { ...DEFAULT_SETTINGS.steps, ...raw.steps } }
  }

  static checkSetting(key, value, root) {
    const check = CHECKS[key]
    if (!check)
      return [`unknown setting ${key}; the settings are ${Object.keys(CHECKS).join(', ')}`]
    return check(value, root)
  }

  static checkSourceRoot(value, root) {
    const shape = ReportConfig.checkFolder('sourceRoot', value)
    if (shape.length > 0) return shape
    return ReportConfig.isDirectory(join(root, value))
      ? []
      : [`sourceRoot ${value} is not a folder`]
  }

  // A path check alone cannot tell outDir: 'src' from outDir: 'reports'; git can.
  static checkOutDir(value, root) {
    const shape = ReportConfig.checkFolder('outDir', value)
    if (shape.length > 0) return shape
    if (!ReportConfig.holdsTrackedFiles(value, root)) return []
    return [`outDir ${value} holds files git tracks, and the report deletes it on every run`]
  }

  static checkFolder(key, value) {
    return ReportConfig.isFolderBelowRoot(value)
      ? []
      : [`${key} must be a folder below the repo root`]
  }

  // Written as git and the page's tree write it, so lib, never ./lib or lib/.
  static isFolderBelowRoot(value) {
    if (typeof value !== 'string' || value === '' || isAbsolute(value)) return false
    return (
      value === posix.normalize(value) &&
      value !== '.' &&
      !value.split('/').includes('..') &&
      !value.endsWith('/')
    )
  }

  static checkGlobs(key, value) {
    const isGlobs = Array.isArray(value) && value.every((glob) => typeof glob === 'string')
    return isGlobs ? [] : [`${key} must be an array of glob strings`]
  }

  static checkEslintConfig(value, root) {
    if (value === null) return []
    if (typeof value !== 'string') return ['eslintConfig must be a file path or null']
    return ReportConfig.isFile(join(root, value)) ? [] : [`eslintConfig ${value} is not a file`]
  }

  static checkWeights(value) {
    if (!ReportConfig.isPlainObject(value))
      return ['eslintRuleWeights must be an object of rule id to number']
    return Object.entries(value)
      .filter(([, weight]) => !(Number.isFinite(weight) && weight >= 0))
      .map(([rule]) => `eslintRuleWeights ${rule} must be a number, 0 or more`)
  }

  static checkJudgeModel(value) {
    return typeof value === 'string' && value.trim() !== ''
      ? []
      : ['judgeModel must be a non-empty string']
  }

  static checkJudgeMaxFiles(value) {
    return Number.isInteger(value) && value >= 1
      ? []
      : ['judgeMaxFiles must be a whole number, 1 or more']
  }

  static checkJudgeSkipRules(value) {
    const isStrings = Array.isArray(value) && value.every((rule) => typeof rule === 'string')
    return isStrings ? [] : ['judgeSkipRules must be an array of strings']
  }

  static checkSteps(value) {
    if (!ReportConfig.isPlainObject(value))
      return ['steps must be an object of step switch to boolean']
    return Object.entries(value).flatMap(([name, on]) => ReportConfig.checkSwitch(name, on))
  }

  static checkSwitch(name, on) {
    if (!STEP_SWITCHES.includes(name))
      return [`unknown step switch ${name}; the switches are ${STEP_SWITCHES.join(', ')}`]
    return typeof on === 'boolean' ? [] : [`steps ${name} must be true or false`]
  }

  // A failed git, outside a work tree, counts as nothing tracked.
  static holdsTrackedFiles(path, root) {
    const result = spawnSync('git', ['ls-files', '--', path], { cwd: root, encoding: 'utf8' })
    return result.status === 0 && result.stdout.trim() !== ''
  }

  static isPlainObject(value) {
    if (value === null || typeof value !== 'object') return false
    return [Object.prototype, null].includes(Object.getPrototypeOf(value))
  }

  static isDirectory(path) {
    return statSync(path, { throwIfNoEntry: false })?.isDirectory() ?? false
  }

  static isFile(path) {
    return statSync(path, { throwIfNoEntry: false })?.isFile() ?? false
  }
}
