import { describe, expect, it } from 'vitest'
import { MarkdownViews } from '../markdown-views'
import { FakeWorkspace } from '../../testUtils/obsidian/fake-workspace'

const NOTE = 'note.md'

describe('MarkdownViews.findShowing', () => {
  describe('when a markdown view shows the path', () => {
    it('returns that view', () => {
      const workspace = new FakeWorkspace(NOTE).asWorkspace()

      const views = MarkdownViews.findShowing(workspace, NOTE)

      expect(views.map((view) => view.file?.path)).toEqual([NOTE])
    })
  })

  describe('when a markdown view shows another path', () => {
    it('returns nothing', () => {
      const workspace = new FakeWorkspace('other.md').asWorkspace()

      expect(MarkdownViews.findShowing(workspace, NOTE)).toEqual([])
    })
  })

  describe('when the leaf holding the path is deferred', () => {
    it('returns nothing rather than throwing', () => {
      const workspace = new FakeWorkspace().defers(NOTE).asWorkspace()

      expect(MarkdownViews.findShowing(workspace, NOTE)).toEqual([])
    })
  })
})
