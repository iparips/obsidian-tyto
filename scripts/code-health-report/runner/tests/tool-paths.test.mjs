import { chmodSync, mkdirSync, mkdtempSync, realpathSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { delimiter, join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { ToolPaths } from '../tool-paths.mjs'

describe('ToolPaths', () => {
  let root

  const install = (name, manifest = {}) => {
    const folder = join(root, 'node_modules', name)
    mkdirSync(folder, { recursive: true })
    writeFileSync(join(folder, 'package.json'), JSON.stringify({ name, ...manifest }))
    return folder
  }

  // On macOS tmpdir() is a link, and the resolver returns the real path.
  beforeEach(() => {
    root = realpathSync(mkdtempSync(join(tmpdir(), 'tool-paths-')))
  })

  afterEach(() => {
    rmSync(root, { recursive: true, force: true })
  })

  describe('findOnPath', () => {
    const writeTool = (folder, mode) => {
      mkdirSync(join(root, folder), { recursive: true })
      writeFileSync(join(root, folder, 'claude'), '#!/bin/sh\n')
      chmodSync(join(root, folder, 'claude'), mode)
    }

    it('returns the second folder holding an executable claude', () => {
      mkdirSync(join(root, 'one'))
      writeTool('two', 0o755)
      const path = [join(root, 'one'), join(root, 'two')].join(delimiter)

      expect(ToolPaths.findOnPath('claude', path)).toBe(join(root, 'two', 'claude'))
    })

    it('returns null for a claude file without the executable bit', () => {
      writeTool('one', 0o644)

      expect(ToolPaths.findOnPath('claude', join(root, 'one'))).toBeNull()
    })

    it('returns null for an empty path', () => {
      expect(ToolPaths.findOnPath('claude', '')).toBeNull()
    })
  })

  describe('findBin', () => {
    it('returns the entry named after the package from an object bin', () => {
      install('eslint', { bin: { other: 'bin/other.js', eslint: 'bin/eslint.js' } })

      expect(ToolPaths.findBin('eslint', join(root, 'package.json'))).toBe(
        join(root, 'node_modules/eslint/bin/eslint.js'),
      )
    })

    it('returns a string bin', () => {
      install('vitest', { bin: './vitest.mjs' })

      expect(ToolPaths.findBin('vitest', join(root, 'package.json'))).toBe(
        join(root, 'node_modules/vitest/vitest.mjs'),
      )
    })

    it('returns null for a package not installed', () => {
      expect(ToolPaths.findBin('eslint', join(root, 'package.json'))).toBeNull()
    })
  })

  describe('findPackage', () => {
    it('returns the folder of an installed package', () => {
      const folder = install('@vitest/coverage-v8')

      expect(ToolPaths.findPackage('@vitest/coverage-v8', join(root, 'package.json'))).toBe(folder)
    })

    it('returns null for a package not installed', () => {
      expect(ToolPaths.findPackage('@vitest/coverage-v8', join(root, 'package.json'))).toBeNull()
    })
  })

  describe('resolve', () => {
    const packageUrl = () => pathToFileURL(join(root, 'package/runner/tool-paths.mjs')).href

    afterEach(() => {
      vi.unstubAllEnvs()
    })

    it('returns eslint and vitest under root, and null for both fallow paths when the package has neither', () => {
      vi.stubEnv('PATH', root)
      install('eslint', { bin: { eslint: 'bin/eslint.js' } })
      install('vitest', { bin: { vitest: 'vitest.mjs' } })
      const coverage = install('@vitest/coverage-v8')

      expect(ToolPaths.resolve(root, packageUrl())).toEqual({
        fallow: null,
        fallowTypeAware: null,
        eslint: join(root, 'node_modules/eslint/bin/eslint.js'),
        vitest: join(root, 'node_modules/vitest/vitest.mjs'),
        coverageProvider: coverage,
        claude: null,
      })
    })

    it('returns claude from the PATH', () => {
      mkdirSync(join(root, 'bin'))
      writeFileSync(join(root, 'bin/claude'), '', { mode: 0o755 })
      vi.stubEnv('PATH', join(root, 'bin'))

      expect(ToolPaths.resolve(root, packageUrl()).claude).toBe(join(root, 'bin/claude'))
    })

    it('returns the folder of @vitest/coverage-istanbul as coverageProvider when it is the only one', () => {
      const istanbul = install('@vitest/coverage-istanbul')

      expect(ToolPaths.resolve(root, packageUrl()).coverageProvider).toBe(istanbul)
    })
  })
})
