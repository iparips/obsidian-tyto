import { spawnSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { ChangeCounts } from '../change-counts.mjs'

describe('ChangeCounts', () => {
  describe('in a temporary repo', () => {
    let root

    const git = (args) =>
      spawnSync('git', ['-c', 'user.name=Jon', '-c', 'user.email=jon@example.com', ...args], {
        cwd: root,
      })
    const commit = (path) => {
      mkdirSync(join(root, path, '..'), { recursive: true })
      writeFileSync(join(root, path), path)
      git(['add', path])
      git(['commit', '-q', '-m', path])
    }

    beforeEach(() => {
      root = mkdtempSync(join(tmpdir(), 'change-counts-'))
    })

    afterEach(() => {
      rmSync(root, { recursive: true, force: true })
    })

    describe('read', () => {
      it('returns a count map per window, each holding the lib file', () => {
        git(['init', '-q'])
        commit('lib/one.ts')
        const dates = { week: '2000-01-01', all: '2000-01-01' }

        expect(ChangeCounts.read(dates, 'lib', root)).toEqual({
          week: new Map([['lib/one.ts', 1]]),
          all: new Map([['lib/one.ts', 1]]),
        })
      })
    })

    describe('readWindow', () => {
      it('counts only the lib commit, for sourceRoot lib', () => {
        git(['init', '-q'])
        commit('lib/one.ts')
        commit('src/two.ts')

        expect(ChangeCounts.readWindow('2000-01-01', 'lib', root)).toEqual(
          new Map([['lib/one.ts', 1]]),
        )
      })

      it('returns null in a folder that is not a git repo', () => {
        expect(ChangeCounts.readWindow('2000-01-01', 'lib', root)).toBeNull()
      })
    })
  })

  describe('parse', () => {
    it('counts each path once per commit it appears in', () => {
      const log = 'src/a.ts\nsrc/b.ts\n\nsrc/a.ts\n'

      expect(ChangeCounts.parse(log)).toEqual(
        new Map([
          ['src/a.ts', 2],
          ['src/b.ts', 1],
        ]),
      )
    })

    it('ignores the blank lines between commits', () => {
      expect(ChangeCounts.parse('\n\nsrc/a.ts\n\n\n')).toEqual(new Map([['src/a.ts', 1]]))
    })

    it('keeps a path with spaces whole', () => {
      expect(ChangeCounts.parse('src/a folder/b c.ts\n')).toEqual(
        new Map([['src/a folder/b c.ts', 1]]),
      )
    })

    it('returns an empty map for an empty log', () => {
      expect(ChangeCounts.parse('')).toEqual(new Map())
    })
  })
})
