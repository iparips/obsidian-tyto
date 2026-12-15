import { spawnSync } from 'node:child_process'
import { existsSync, readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { RUBRIC_DIR_VARIABLE } from '../judge/rubric.mjs'

const FALLOW_CONFIGS = ['.fallowrc.json', '.fallowrc.jsonc']
// Bun's node shim, which bun --bun puts on the PATH, reports a Bun version beside Node's.
const NODE_PROBE = "[process.versions.node, process.versions.bun ?? ''].join(' ')"

// What a run depends on, read from disk, git and node, for ReportDoctor to judge.
export class SetupFacts {
  // { versions, claudeHasSafeMode, fallowConfig, gitRoot, nodeVersion, nodeIsBun, pageBundle, rubric }
  static read(root, packageDir, tools, env = {}) {
    const node = SetupFacts.readNode()
    const { claude = null, ...packages } = tools
    return {
      versions: {
        ...SetupFacts.readVersions(packages),
        claude: SetupFacts.readClaudeVersion(claude),
      },
      claudeHasSafeMode: SetupFacts.readClaudeHasSafeMode(claude),
      fallowConfig: FALLOW_CONFIGS.find((name) => existsSync(join(root, name))) ?? null,
      gitRoot: SetupFacts.readGitRoot(root),
      nodeVersion: node.version,
      nodeIsBun: node.isBun,
      pageBundle: SetupFacts.findPageBundle(packageDir),
      rubric: SetupFacts.readRubric(env),
    }
  }

  // claude has no package.json beside it, so it is asked.
  static readClaudeVersion(claude) {
    if (claude === null) return null
    const result = spawnSync(claude, ['--version'], { encoding: 'utf8', timeout: 30_000 })
    return result.status === 0 ? result.stdout.split('\n')[0].trim() : null
  }

  // The judge passes --safe-mode, which an older claude rejects; null when claude is absent or --help fails.
  static readClaudeHasSafeMode(claude) {
    if (claude === null) return null
    const result = spawnSync(claude, ['--help'], { encoding: 'utf8', timeout: 30_000 })
    return result.status === 0 ? result.stdout.includes('--safe-mode') : null
  }

  static readRubric(env) {
    const dir = env[RUBRIC_DIR_VARIABLE]
    return dir ? { dir, hasSkill: existsSync(join(dir, 'SKILL.md')) } : null
  }

  static readVersions(tools) {
    return Object.fromEntries(
      Object.entries(tools).map(([key, path]) => [
        key,
        path === null ? null : SetupFacts.readVersion(path),
      ]),
    )
  }

  // A bin sits inside its package, and coverageProvider is the package's folder itself.
  static readVersion(path) {
    const manifest = SetupFacts.findManifest(path)
    return manifest === null ? null : (JSON.parse(readFileSync(manifest, 'utf8')).version ?? null)
  }

  static findManifest(path) {
    const manifest = join(path, 'package.json')
    if (existsSync(manifest)) return manifest
    const parent = dirname(path)
    return parent === path ? null : SetupFacts.findManifest(parent)
  }

  static readGitRoot(root) {
    const result = spawnSync('git', ['rev-parse', '--show-toplevel'], {
      cwd: root,
      encoding: 'utf8',
    })
    return result.status === 0 ? result.stdout.trim() : null
  }

  static readNode() {
    const result = spawnSync('node', ['-p', NODE_PROBE], { encoding: 'utf8' })
    if (result.status !== 0) return { version: null, isBun: false }
    const [version, bun] = result.stdout.trim().split(' ')
    return { version: `v${version}`, isBun: Boolean(bun) }
  }

  static findPageBundle(packageDir) {
    const bundle = join(packageDir, 'dist', 'page.js')
    return existsSync(bundle) ? bundle : null
  }
}
