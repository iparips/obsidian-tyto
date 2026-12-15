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

      const paths = ScopeFiles.list(root, []).map((file) => file.path)

      expect(paths).toEqual(['src/alpha/one.ts', 'src/alpha/two.tsx'])
    })

    it('counts non-blank lines', () => {
      writeFile('src/one.ts', 'a\n\n  \nb\n')

      expect(ScopeFiles.list(root, [])).toEqual([{ path: 'src/one.ts', lines: 2, isTest: false }])
    })

    it('marks a file the test globs match as a test, and one they miss as not', () => {
      writeFile('src/alpha/one.ts', 'a')
      writeFile('src/alpha/spec/one.spec.ts', 'a')

      expect(ScopeFiles.list(root, ['src/**/spec/**'])).toEqual([
        { path: 'src/alpha/one.ts', lines: 1, isTest: false },
        { path: 'src/alpha/spec/one.spec.ts', lines: 1, isTest: true },
      ])
    })

    it('leaves out other file types, such as a .txt fixture', () => {
      writeFile('src/alpha/fixture.txt', 'a')

      expect(ScopeFiles.list(root, [])).toEqual([])
    })
  })

  describe('isTest', () => {
    const testFiles = ['src/**/spec/**', 'src/fixtures/*.ts']

    it('is a test for a path matching one of the globs', () => {
      expect(ScopeFiles.isTest('src/fixtures/notes.ts', testFiles)).toBe(true)
    })

    it('is not a test for a path matching none of them', () => {
      expect(ScopeFiles.isTest('src/engine/tests/turn.test.ts', testFiles)).toBe(false)
    })
  })
})
