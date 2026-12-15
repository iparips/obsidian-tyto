import { spawnSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, realpathSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { SetupFacts } from '../setup-facts.mjs'

const NO_TOOLS = {
  fallow: null,
  fallowTypeAware: null,
  eslint: null,
  vitest: null,
  coverageProvider: null,
  claude: null,
}

describe('SetupFacts', () => {
  describe('read', () => {
    let root

    beforeEach(() => {
      root = realpathSync(mkdtempSync(join(tmpdir(), 'setup-facts-')))
    })

    afterEach(() => {
      rmSync(root, { recursive: true, force: true })
    })

    it('reports each absent in a folder with no git or fallow config', () => {
      const facts = SetupFacts.read(root, root, NO_TOOLS)

      expect([facts.gitRoot, facts.fallowConfig, facts.pageBundle]).toEqual([null, null, null])
    })

    it("reports the root and the config's name for a git work tree with .fallowrc.jsonc", () => {
      spawnSync('git', ['init', '-q'], { cwd: root })
      writeFileSync(join(root, '.fallowrc.jsonc'), '{}')

      const facts = SetupFacts.read(root, root, NO_TOOLS)

      expect([facts.gitRoot, facts.fallowConfig]).toEqual([root, '.fallowrc.jsonc'])
    })

    it("reports a resolved tool's package.json version", () => {
      mkdirSync(join(root, 'eslint/bin'), { recursive: true })
      writeFileSync(join(root, 'eslint/package.json'), JSON.stringify({ version: '9.39.5' }))

      const facts = SetupFacts.read(root, root, {
        ...NO_TOOLS,
        eslint: join(root, 'eslint/bin/eslint.js'),
      })

      expect(facts.versions).toEqual({ ...NO_TOOLS, eslint: '9.39.5' })
    })

    it("reports the bundle's path for a package folder holding dist/page.js", () => {
      mkdirSync(join(root, 'dist'))
      writeFileSync(join(root, 'dist/page.js'), '')

      expect(SetupFacts.read(root, root, NO_TOOLS).pageBundle).toBe(join(root, 'dist/page.js'))
    })

    describe('the rubric', () => {
      it('reports hasSkill true for a folder with SKILL.md', () => {
        mkdirSync(join(root, 'skill'))
        writeFileSync(join(root, 'skill/SKILL.md'), '# Code Generation\n')
        const dir = join(root, 'skill')

        const facts = SetupFacts.read(root, root, NO_TOOLS, { CODE_HEALTH_RUBRIC_DIR: dir })

        expect(facts.rubric).toEqual({ dir, hasSkill: true })
      })

      it('reports hasSkill false for a folder without it', () => {
        const facts = SetupFacts.read(root, root, NO_TOOLS, { CODE_HEALTH_RUBRIC_DIR: root })

        expect(facts.rubric).toEqual({ dir: root, hasSkill: false })
      })

      it('reports rubric null with no variable', () => {
        expect(SetupFacts.read(root, root, NO_TOOLS, {}).rubric).toBeNull()
      })
    })

    it('reports claude null without running anything when claude did not resolve', () => {
      expect(SetupFacts.read(root, root, NO_TOOLS).versions.claude).toBeNull()
    })

    it("reports claude's version from claude --version", () => {
      writeFileSync(join(root, 'claude'), '#!/bin/sh\necho "2.1.347 (Claude Code)"\n', {
        mode: 0o755,
      })

      const facts = SetupFacts.read(root, root, { ...NO_TOOLS, claude: join(root, 'claude') })

      expect(facts.versions.claude).toBe('2.1.347 (Claude Code)')
    })

    describe('claudeHasSafeMode', () => {
      const writeClaude = (help) => {
        writeFileSync(join(root, 'claude'), `#!/bin/sh\necho "${help}"\n`, { mode: 0o755 })
        return SetupFacts.read(root, root, { ...NO_TOOLS, claude: join(root, 'claude') })
      }

      it('reports true when claude --help lists --safe-mode', () => {
        expect(writeClaude('  --safe-mode  Disable customisations').claudeHasSafeMode).toBe(true)
      })

      it('reports false when claude --help does not list it', () => {
        expect(writeClaude('  --print  Print the response').claudeHasSafeMode).toBe(false)
      })

      it('reports null when claude did not resolve', () => {
        expect(SetupFacts.read(root, root, NO_TOOLS).claudeHasSafeMode).toBeNull()
      })
    })

    it('reports the version of node on the PATH, and nodeIsBun false', () => {
      const facts = SetupFacts.read(root, root, NO_TOOLS)

      expect([facts.nodeVersion, facts.nodeIsBun]).toEqual([
        expect.stringMatching(/^v\d+\./),
        false,
      ])
    })
  })
})
