import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { ScopeFiles } from '../scope-files.mjs'

describe('ScopeFiles', () => {
  describe('list', () => {
    let root

    const writeFile = (path, text) => {
      mkdirSync(dirname(join(root, path)), { recursive: true })
      writeFileSync(join(root, path), text)
    }

    beforeEach(() => {
      root = mkdtempSync(join(tmpdir(), 'scope-files-'))
    })

    afterEach(() => {
      rmSync(root, { recursive: true, force: true })
    })

    it('lists .ts and .tsx files under src, less .d.ts', () => {
      writeFile('src/alpha/one.ts', 'a')
      writeFile('src/alpha/two.tsx', 'a')
      writeFile('src/alpha/types.d.ts', 'a')

      const paths = ScopeFiles.list(root).map((file) => file.path)

      expect(paths).toEqual(['src/alpha/one.ts', 'src/alpha/two.tsx'])
    })

    it('counts non-blank lines', () => {
      writeFile('src/one.ts', 'a\n\n  \nb\n')

      expect(ScopeFiles.list(root)).toEqual([{ path: 'src/one.ts', lines: 2, isTest: false }])
    })

    it('marks test files', () => {
      writeFile('src/alpha/tests/one.test.ts', 'a')

      expect(ScopeFiles.list(root)).toEqual([
        { path: 'src/alpha/tests/one.test.ts', lines: 1, isTest: true },
      ])
    })

    it('leaves out other file types, such as a .txt fixture', () => {
      writeFile('src/alpha/fixture.txt', 'a')

      expect(ScopeFiles.list(root)).toEqual([])
    })
  })

  describe('isTest', () => {
    it('is a test for a path with a tests segment', () => {
      expect(ScopeFiles.isTest('src/alpha/tests/one.test.ts')).toBe(true)
    })

    it('is a test for a path under src/testUtils/', () => {
      expect(ScopeFiles.isTest('src/testUtils/builders.ts')).toBe(true)
    })

    it('is not a test for src/testUtilsLike/a.ts', () => {
      expect(ScopeFiles.isTest('src/testUtilsLike/a.ts')).toBe(false)
    })

    it('is not a test for src/engine/turn/model-service.ts', () => {
      expect(ScopeFiles.isTest('src/engine/turn/model-service.ts')).toBe(false)
    })
  })
})
