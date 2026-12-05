import { describe, expect, it, vi } from 'vitest'
import { MarkdownView } from 'obsidian'
import { FakeWorkspace } from '../fake-workspace'
import { FakeMarkdownLeaf } from '../fake-markdown-leaf'

const NOTE = 'note.md'

const viewOf = (workspace: FakeWorkspace): MarkdownView =>
  (workspace.getLeavesOfType('markdown') as FakeMarkdownLeaf[])[0].view as MarkdownView

describe('FakeWorkspace', () => {
  describe('when unlinked', () => {
    it('mounts an editor holding empty text', () => {
      expect(viewOf(new FakeWorkspace(NOTE)).editor.getValue()).toBe('')
    })

    it('counts a save and writes nothing', async () => {
      const workspace = new FakeWorkspace(NOTE)

      await viewOf(workspace).save()

      expect(workspace.savesOf(NOTE)).toBe(1)
    })
  })

  describe('when linked', () => {
    it('still counts a save', async () => {
      const workspace = new FakeWorkspace(NOTE).linkFiles(() => 'text', vi.fn())

      await viewOf(workspace).save()

      expect(workspace.savesOf(NOTE)).toBe(1)
    })

    it('does nothing when reloading a path with no open leaf', () => {
      const saveFn = vi.fn()
      const workspace = new FakeWorkspace().linkFiles(() => 'text', saveFn)

      workspace.reloadIfClean('absent.md', 'new')

      expect(workspace.getLeavesOfType('markdown')).toEqual([])
    })
  })
})
