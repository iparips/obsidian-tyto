import { beforeEach, describe, expect, it } from 'vitest'
import { getAllTags, MarkdownView, TFile } from 'obsidian'
import { FakeVault } from '../fake-vault'
import { FakeWorkspace } from '../fake-workspace'
import { FakeMarkdownLeaf } from '../fake-markdown-leaf'

const NOTE = 'Projects/garden.md'

const tagsOf = (vault: FakeVault, path: string): string[] | null => {
  const cache = vault.asMetadataCache().getFileCache({ path } as TFile)
  return cache ? getAllTags(cache) : null
}

describe('FakeVault', () => {
  describe('cacheOf, through asMetadataCache', () => {
    it('answers stated tags, ignoring the text', () => {
      const vault = new FakeVault().withNote(NOTE, 'body #idea').withTags(NOTE, ['#stated'])

      expect(tagsOf(vault, NOTE)).toEqual(['#stated'])
    })

    it('answers what the text holds when no tags were stated', () => {
      const vault = new FakeVault().withNote(NOTE, '---\ntags: [garden]\n---\nbody #idea')

      expect(tagsOf(vault, NOTE)).toEqual(['#idea', '#garden'])
    })

    it('answers the new text tags after a write through process', async () => {
      const vault = new FakeVault().withNote(NOTE, 'body #idea')

      await vault.process({ path: NOTE } as TFile, () => 'body #done')

      expect(tagsOf(vault, NOTE)).toEqual(['#done'])
    })

    it('answers null for an unindexed note', () => {
      const vault = new FakeVault().withUnindexedNote(NOTE, 'body #idea')

      expect(tagsOf(vault, NOTE)).toBeNull()
    })
  })

  describe('getFolderByPath', () => {
    describe('when a note sits two folders deep', () => {
      const vault = new FakeVault().withNote('Projects/garden/beds.md', 'body')

      it('answers the top folder with the middle folder as its only child', () => {
        expect(vault.getFolderByPath('Projects')).toEqual({
          path: 'Projects',
          children: [{ path: 'Projects/garden', children: [] }],
        })
      })

      it('answers the middle folder with no children', () => {
        expect(vault.getFolderByPath('Projects/garden')).toEqual({
          path: 'Projects/garden',
          children: [],
        })
      })
    })

    it('answers null for a path no note sits under', () => {
      const vault = new FakeVault().withNote(NOTE, 'body')

      expect(vault.getFolderByPath('Archive')).toBeNull()
    })
  })

  describe('process', () => {
    it('moves the note mtime to the vault clock', async () => {
      const vault = new FakeVault(() => 5000).withNote(NOTE, 'body', 1000)

      await vault.process({ path: NOTE } as TFile, () => 'new')

      expect(vault.getFileByPath(NOTE)?.stat.mtime).toBe(5000)
    })

    it('writes the note when no workspace backs the vault', async () => {
      const vault = new FakeVault().withNote(NOTE, 'body')

      await vault.process({ path: NOTE } as TFile, () => 'new')

      expect(vault.contentOf(NOTE)).toBe('new')
    })
  })

  // Confirmed on Obsidian: pending the editors acceptance check.
  describe('backing', () => {
    let vault: FakeVault
    let workspace: FakeWorkspace

    beforeEach(() => {
      vault = new FakeVault(() => 5000).withNote(NOTE, 'on disk', 1000)
      workspace = new FakeWorkspace()
      vault.backing(workspace)
      workspace.finishesOpening(NOTE)
    })

    const viewOf = (path: string): MarkdownView =>
      (workspace.getLeavesOfType('markdown') as FakeMarkdownLeaf[]).find(
        (leaf) => leaf.path === path,
      )?.view as MarkdownView

    const typeInto = (path: string, text: string) => {
      const editor = viewOf(path).editor
      editor.replaceRange(text, { line: 0, ch: 0 }, { line: 0, ch: 0 })
    }

    it('mounts an editor holding the file text on open', () => {
      expect(viewOf(NOTE).editor.getValue()).toBe('on disk')
    })

    it('leaves the file unchanged by an edit through the editor', () => {
      typeInto(NOTE, 'typed ')

      expect(vault.contentOf(NOTE)).toBe('on disk')
    })

    it('writes the editor text to the file when the view saves', async () => {
      typeInto(NOTE, 'typed ')

      await viewOf(NOTE).save()

      expect(vault.contentOf(NOTE)).toBe('typed on disk')
    })

    it('moves the file mtime when the view saves', async () => {
      await viewOf(NOTE).save()

      expect(vault.getFileByPath(NOTE)?.stat.mtime).toBe(5000)
    })

    it('reloads an editor holding no unsaved edits on a vault write', async () => {
      viewOf(NOTE)

      await vault.process({ path: NOTE } as TFile, () => 'rewritten')

      expect(viewOf(NOTE).editor.getValue()).toBe('rewritten')
    })

    it('keeps an editor holding unsaved edits as it was on a vault write', async () => {
      typeInto(NOTE, 'typed ')

      await vault.process({ path: NOTE } as TFile, () => 'rewritten')

      expect(viewOf(NOTE).editor.getValue()).toBe('typed on disk')
    })
  })
})
