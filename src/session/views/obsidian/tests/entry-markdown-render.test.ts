import { beforeEach, describe, expect, it, Mock, vi } from 'vitest'
import { App, MarkdownRenderer } from 'obsidian'
import { entryMarkdownRender } from '../entry-markdown-render'

const { unloadFn } = vi.hoisted(() => ({ unloadFn: vi.fn() }))

// The shared mock has no renderer, so this file adds Component and
// MarkdownRenderer over it rather than widening every suite's obsidian.
vi.mock('obsidian', async (importOriginalFn) => ({
  ...(await importOriginalFn<object>()),
  Component: class {
    load(): void {}
    unload(): void {
      unloadFn()
    }
  },
  MarkdownRenderer: { render: vi.fn().mockResolvedValue(undefined) },
}))

describe('entryMarkdownRender', () => {
  let openLinkTextFn: Mock<(target: string, source: string, newLeaf: boolean) => Promise<void>>
  let into: HTMLElement

  beforeEach(() => {
    vi.clearAllMocks()
    openLinkTextFn = vi.fn().mockResolvedValue(undefined)
    into = document.createElement('div')
  })

  const renderInto = (markdown = 'See [[Lists/todo]].') =>
    entryMarkdownRender({ workspace: { openLinkText: openLinkTextFn } } as unknown as App)(
      markdown,
      into,
    )

  const clickOn = (target: HTMLElement) => {
    const click = new MouseEvent('click', { bubbles: true, cancelable: true })
    target.dispatchEvent(click)
    return click
  }

  const aLinkTo = (href: string) => {
    const anchor = document.createElement('a')
    anchor.className = 'internal-link'
    anchor.setAttribute('href', href)
    into.appendChild(anchor)
    return anchor
  }

  it('renders the markdown into the element through MarkdownRenderer', () => {
    renderInto('**bold**')

    expect(MarkdownRenderer.render).toHaveBeenCalledWith(
      expect.anything(),
      '**bold**',
      into,
      '',
      expect.anything(),
    )
  })

  it('opens an internal link when one is clicked', () => {
    renderInto()

    const click = clickOn(aLinkTo('Lists/todo'))

    expect(openLinkTextFn).toHaveBeenCalledWith('Lists/todo', '', false)
    expect(click.defaultPrevented).toBe(true)
  })

  it('ignores a click off a link', () => {
    renderInto()

    clickOn(into)

    expect(openLinkTextFn).not.toHaveBeenCalled()
  })

  describe('when cleaned up', () => {
    it('unloads the component the render attached its children to', () => {
      const cleanup = renderInto()

      cleanup()

      expect(unloadFn).toHaveBeenCalledOnce()
    })

    it('stops opening links', () => {
      const cleanup = renderInto()

      cleanup()
      clickOn(aLinkTo('Lists/todo'))

      expect(openLinkTextFn).not.toHaveBeenCalled()
    })
  })
})
