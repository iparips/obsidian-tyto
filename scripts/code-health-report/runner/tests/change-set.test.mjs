import { spawnSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, realpathSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { ChangeSet } from '../change-set.mjs'

describe('ChangeSet', () => {
  describe('in a temporary repo with main and a branch', () => {
    let root

    const git = (args) =>
      spawnSync('git', ['-c', 'user.name=Jon', '-c', 'user.email=jon@example.com', ...args], {
        cwd: root,
        encoding: 'utf8',
      }).stdout.trim()
    const write = (path, text) => {
      mkdirSync(dirname(join(root, path)), { recursive: true })
      writeFileSync(join(root, path), text)
    }
    const commit = (path, text) => {
      write(path, text)
      git(['add', path])
      git(['commit', '-q', '-m', path])
    }
    const read = (isInScopeFn = () => true) =>
      ChangeSet.read({
        root,
        sourceRoot: 'src',
        baseRevision: 'main',
        mergeBase: git(['rev-parse', 'main']),
        isInScopeFn,
      })

    beforeEach(() => {
      root = realpathSync(mkdtempSync(join(tmpdir(), 'change-set-')))
      git(['init', '-q', '-b', 'main'])
      commit('src/a.ts', 'one\ntwo\nthree\n')
      git(['checkout', '-q', '-b', 'branch'])
    })

    afterEach(() => {
      rmSync(root, { recursive: true, force: true })
    })

    describe('resolveMergeBase', () => {
      it("returns main's commit for a branch two commits past main", () => {
        const main = git(['rev-parse', 'main'])
        commit('src/b.ts', 'b\n')
        commit('src/c.ts', 'c\n')

        expect(ChangeSet.resolveMergeBase(root, 'main')).toBe(main)
      })

      it('returns null for a revision that does not exist', () => {
        expect(ChangeSet.resolveMergeBase(root, 'origin/nowhere')).toBeNull()
      })
    })

    describe('read', () => {
      it('lists a committed change', () => {
        commit('src/a.ts', 'one\nTWO\nthree\n')

        expect(read().files).toEqual([{ path: 'src/a.ts' }])
      })

      it('lists an uncommitted change to a committed file, so the working tree counts', () => {
        write('src/a.ts', 'one\ntwo\nthree\nfour\n')

        expect(read().files).toEqual([{ path: 'src/a.ts' }])
      })

      it('lists an untracked file', () => {
        write('src/new.ts', 'x\n')

        expect(read().files).toEqual([{ path: 'src/new.ts' }])
      })

      it('leaves out a deleted file', () => {
        git(['rm', '-q', 'src/a.ts'])

        expect(read().files).toEqual([])
      })

      it('lists a renamed file by its new path alone', () => {
        git(['mv', 'src/a.ts', 'src/b.ts'])

        expect(read().files).toEqual([{ path: 'src/b.ts' }])
      })

      it('leaves out an ignored file', () => {
        commit('.gitignore', 'src/ignored.ts\n')
        write('src/ignored.ts', 'x\n')

        expect(read().files).toEqual([])
      })

      it('leaves out a file outside sourceRoot and one isInScopeFn rejects', () => {
        write('scripts/x.ts', 'x\n')
        write('src/types.d.ts', 'x\n')

        expect(read((path) => !path.endsWith('.d.ts')).files).toEqual([])
      })

      it('returns the base revision and merge base beside the files', () => {
        const { baseRevision, mergeBase } = read()

        expect({ baseRevision, mergeBase }).toEqual({
          baseRevision: 'main',
          mergeBase: git(['rev-parse', 'main']),
        })
      })
    })
  })
})
