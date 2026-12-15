import { spawnSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, realpathSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { ChangeSet } from '../change-set.mjs'

const MODIFIED_SECTION = [
  'diff --git a/src/a.ts b/src/a.ts',
  'index 1111111..2222222 100644',
  '--- a/src/a.ts',
  '+++ b/src/a.ts',
  '@@ -1,2 +1,3 @@',
  ' one',
  '+two',
  ' three',
  '',
].join('\n')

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
      it('lists a committed change as modified, with its changed lines', () => {
        commit('src/a.ts', 'one\nTWO\nthree\n')

        const { files } = read()

        expect(files.map(({ diff, ...file }) => file)).toEqual([
          { path: 'src/a.ts', status: 'modified', changedLines: [2] },
        ])
      })

      it('lists an uncommitted change to a committed file, so the working tree counts', () => {
        write('src/a.ts', 'one\ntwo\nthree\nfour\n')

        expect(read().files.map((file) => [file.path, file.changedLines])).toEqual([
          ['src/a.ts', [4]],
        ])
      })

      it('lists an untracked file as added, with null diff and changed lines', () => {
        write('src/new.ts', 'x\n')

        expect(read().files).toEqual([
          { path: 'src/new.ts', status: 'added', diff: null, changedLines: null },
        ])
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

  describe('parseDiff', () => {
    it('returns the path, modified, and its section as diff for a modified section', () => {
      expect(ChangeSet.parseDiff(MODIFIED_SECTION)).toEqual([
        { path: 'src/a.ts', status: 'modified', diff: MODIFIED_SECTION, changedLines: [2] },
      ])
    })

    it('returns a new file as added', () => {
      const diff = [
        'diff --git a/src/b.ts b/src/b.ts',
        'new file mode 100644',
        '--- /dev/null',
        '+++ b/src/b.ts',
        '@@ -0,0 +1 @@',
        '+b',
      ].join('\n')

      expect(ChangeSet.parseDiff(diff).map(({ path, status }) => ({ path, status }))).toEqual([
        { path: 'src/b.ts', status: 'added' },
      ])
    })

    it('leaves out a deleted file', () => {
      const diff = [
        'diff --git a/src/b.ts b/src/b.ts',
        'deleted file mode 100644',
        '--- a/src/b.ts',
        '+++ /dev/null',
        '@@ -1 +0,0 @@',
        '-b',
      ].join('\n')

      expect(ChangeSet.parseDiff(diff)).toEqual([])
    })

    it('returns the new path, modified, for a rename with an edit', () => {
      const diff = [
        'diff --git a/src/old.ts b/src/new.ts',
        'similarity index 80%',
        'rename from src/old.ts',
        'rename to src/new.ts',
        '--- a/src/old.ts',
        '+++ b/src/new.ts',
        '@@ -1 +1 @@',
        '-a',
        '+b',
      ].join('\n')

      expect(ChangeSet.parseDiff(diff).map(({ path, status }) => ({ path, status }))).toEqual([
        { path: 'src/new.ts', status: 'modified' },
      ])
    })

    it('returns the new path, modified, with no changed lines for a pure rename', () => {
      const diff = [
        'diff --git a/src/old.ts b/src/new.ts',
        'similarity index 100%',
        'rename from src/old.ts',
        'rename to src/new.ts',
        '',
      ].join('\n')

      expect(ChangeSet.parseDiff(diff)).toEqual([
        { path: 'src/new.ts', status: 'modified', diff, changedLines: [] },
      ])
    })
  })

  describe('parseChangedLines', () => {
    it('returns 13 and 14 for a hunk adding two lines after three of context at +10', () => {
      const hunk = ['@@ -10,3 +10,5 @@', ' a', ' b', ' c', '+d', '+e'].join('\n')

      expect(ChangeSet.parseChangedLines(hunk)).toEqual([13, 14])
    })

    it('returns the lines of both hunks, in order, past a deleted line', () => {
      const diff = ['@@ -1,2 +1,2 @@', '-a', '+A', ' b', '@@ -20 +20,2 @@', ' t', '+u'].join('\n')

      expect(ChangeSet.parseChangedLines(diff)).toEqual([1, 21])
    })

    it('returns none for a hunk that only deletes', () => {
      expect(ChangeSet.parseChangedLines(['@@ -3,2 +2,0 @@', '-a', '-b'].join('\n'))).toEqual([])
    })
  })
})
