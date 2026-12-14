import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { WorkspaceLeaf } from 'obsidian'
import { SessionView, VIEW_TYPE_SESSION } from '../session-view'
import { TYTO_ICON } from '../tyto-icon'
import { SessionPanelProps } from '../../SessionPanel'

// Obsidian reopens the leaf itself on restart, so onOpen is where a session
// left behind has to come back: the user has not invoked Tyto at that point.
describe('SessionView', () => {
  let view: SessionView
  let restored: SessionPanelProps

  const aPanelProps = (overrides: Partial<SessionPanelProps> = {}): SessionPanelProps =>
    ({
      noteName: 'day',
      recorder: { start: vi.fn(), stop: vi.fn(), cancel: vi.fn() },
      transcribe: vi.fn(),
      processUtterance: vi.fn(),
      onObsidianBackgrounded: () => () => undefined,
      ...overrides,
    }) as unknown as SessionPanelProps

  beforeEach(() => {
    restored = aPanelProps({ entries: [{ kind: 'user', text: 'add a heading' }] })
  })

  // onOpen renders the panel, and every test here opens a view. Left mounted,
  // Preact runs its deferred effects after the environment is torn down.
  afterEach(async () => {
    await view?.onClose()
  })

  describe('when the leaf reopens with a session left behind', () => {
    beforeEach(async () => {
      view = new SessionView({} as WorkspaceLeaf, () => Promise.resolve(restored))
      await view.onOpen()
    })

    it('binds the stored session when the leaf reopens', () => {
      expect(view.hasSession()).toBe(true)
    })

    it('names the restored note when the leaf reopens', () => {
      expect(view.boundNoteName()).toBe('day')
    })

    it("renders the panel into the view's content element", () => {
      expect(view.contentEl.querySelector('.tyto-panel')).not.toBeNull()
    })
  })

  describe('when the view closes', () => {
    beforeEach(async () => {
      view = new SessionView({} as WorkspaceLeaf, () => Promise.resolve(restored))
      await view.onOpen()
    })

    it('empties the content element', async () => {
      await view.onClose()

      expect(view.contentEl.innerHTML).toBe('')
    })

    it('renders nothing on a bind after closing', async () => {
      await view.onClose()

      view.bindSession(aPanelProps())

      expect(view.contentEl.innerHTML).toBe('')
    })
  })

  describe('when no session was left behind', () => {
    beforeEach(async () => {
      view = new SessionView({} as WorkspaceLeaf, () => Promise.resolve(null))
      await view.onOpen()
    })

    it('holds no session when nothing was stored', () => {
      expect(view.hasSession()).toBe(false)
    })
  })

  describe('when the user starts a session while the read is in flight', () => {
    it('keeps the session the user started rather than replacing it', async () => {
      let settle: (props: SessionPanelProps | null) => void = () => undefined
      view = new SessionView(
        {} as WorkspaceLeaf,
        () => new Promise<SessionPanelProps | null>((resolveFn) => (settle = resolveFn)),
      )

      const opening = view.onOpen()
      view.bindSession(aPanelProps({ noteName: 'started by hand' }))
      settle(restored)
      await opening

      expect(view.boundNoteName()).toBe('started by hand')
    })
  })

  // Closing the panel nulls the props, and reopening starts the read again.
  // Obsidian does not await setViewState, so the plugin reaches the view while
  // that read is still in flight.
  describe('when the panel is reopened with a session left behind', () => {
    it('waits for the restore before reporting whether a session is bound', async () => {
      view = new SessionView(
        {} as WorkspaceLeaf,
        () =>
          new Promise<SessionPanelProps | null>((resolveFn) =>
            window.setTimeout(() => resolveFn(restored)),
          ),
      )

      void view.onOpen()
      await view.whenOpened()

      expect(view.hasSession()).toBe(true)
    })

    it('settles when nothing was left behind, so the caller binds a fresh session', async () => {
      view = new SessionView({} as WorkspaceLeaf, () => Promise.resolve(null))

      void view.onOpen()
      await view.whenOpened()

      expect(view.hasSession()).toBe(false)
    })

    it('settles before the view has opened, so a caller never waits on a closed panel', async () => {
      view = new SessionView({} as WorkspaceLeaf, () => Promise.resolve(restored))

      await view.whenOpened()

      expect(view.hasSession()).toBe(false)
    })
  })

  describe('when the view was built without a restore', () => {
    it('holds no session when nothing can restore one', async () => {
      view = new SessionView({} as WorkspaceLeaf)

      await view.onOpen()

      expect(view.hasSession()).toBe(false)
    })
  })

  describe('when the workspace reads the view', () => {
    beforeEach(() => {
      view = new SessionView({} as WorkspaceLeaf)
    })

    it('names its view type', () => {
      expect(view.getViewType()).toBe(VIEW_TYPE_SESSION)
    })

    it('names itself Tyto session', () => {
      expect(view.getDisplayText()).toBe('Tyto session')
    })

    it('names its icon', () => {
      expect(view.getIcon()).toBe(TYTO_ICON)
    })
  })
})
