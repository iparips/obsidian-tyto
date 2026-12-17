import { mkdirSync, mkdtempSync, realpathSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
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

    it('returns eslint and vitest under root, and null for both fallow paths when the package has neither', () => {
      install('eslint', { bin: { eslint: 'bin/eslint.js' } })
      install('vitest', { bin: { vitest: 'vitest.mjs' } })
      const coverage = install('@vitest/coverage-v8')

      expect(ToolPaths.resolve(root, packageUrl())).toEqual({
        fallow: null,
        fallowTypeAware: null,
        eslint: join(root, 'node_modules/eslint/bin/eslint.js'),
        vitest: join(root, 'node_modules/vitest/vitest.mjs'),
        coverageProvider: coverage,
      })
    })

    it('returns the folder of @vitest/coverage-istanbul as coverageProvider when it is the only one', () => {
      const istanbul = install('@vitest/coverage-istanbul')

      expect(ToolPaths.resolve(root, packageUrl()).coverageProvider).toBe(istanbul)
    })
  })
})
