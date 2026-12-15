import { describe, expect, it, vi } from 'vitest'
import { App, TFile } from 'obsidian'
import { ObsidianEventRegistrations, SessionController } from '../session-controller'
import { PluginScope } from '../plugin-scope'
import { SessionView } from '../../session/views'
import { SESSION_SNAPSHOT_VERSION } from '../../session/models/session-snapshot'
import { DEFAULT_SETTINGS } from '../../settings'
import { FakeAdapter } from '../../testUtils/obsidian/fake-adapter'
import { FakeSessionWorkspace } from '../../testUtils/obsidian/fake-session-workspace'

const PLUGIN_FOLDER = 'plugins/tyto'
const BOUND_NOTE = 'Journal/day.md'
const SESSION_PATH = `${PLUGIN_FOLDER}/session.json`

// Never fired by a controller built in a test, which reads the props rather
// than the events.
const NO_EVENTS: ObsidianEventRegistrations = {
  onObsidianFileOpenedFn: () => {},
  onObsidianBackgroundedFn: () => () => {},
}

const controllerOver = (
  workspace: FakeSessionWorkspace,
  adapter: FakeAdapter,
  events: ObsidianEventRegistrations = NO_EVENTS,
): SessionController => {
  // The vault is reached once props are built, which an empty store now does
  // too: a fresh session is what a leaf with nothing stored opens with.
  const app = { workspace, vault: { adapter: adapter.asAdapter() } } as unknown as App
  return new SessionController(new PluginScope(app, () => DEFAULT_SETTINGS), events, {
    dir: PLUGIN_FOLDER,
    version: '1.0.0',
  })
}

// A store holding one record, bound to the note it names.
const aStoredSession = (targetPath: string): FakeAdapter =>
  new FakeAdapter({
    [SESSION_PATH]: JSON.stringify({
      version: SESSION_SNAPSHOT_VERSION,
      targetPath,
      messages: [],
      entries: [{ kind: 'user', text: 'add a heading' }],
    }),
  })

// A file as the file-open event carries it. Only the extension and the path are
// read on the way to the engine.
const anOpenedFile = (path: string, extension: string): TFile => ({ path, extension }) as TFile

// A session already bound to a note, and the file-open listener that moves it.
// Restoring is what hands a test the props publicly, and it registers the
// follow the same way opening a fresh session does.
const aBoundSession = async (): Promise<{
  retargets: (string | null)[]
  openFile: (file: TFile | null) => void
}> => {
  let openFileFn: (file: TFile | null) => void = () => {}
  const controller = controllerOver(new FakeSessionWorkspace(), aStoredSession(BOUND_NOTE), {
    ...NO_EVENTS,
    onObsidianFileOpenedFn: (listenerFn) => (openFileFn = listenerFn),
  })

  const props = await controller.readPanelPropsFromSessionStore(new SessionView({} as never))
  const retargets: (string | null)[] = []
  props?.onTargetNoteChanged?.((report) => retargets.push(report.path))
  // The channel the header reads is what these scenarios assert on, so a props
  // object without it would leave every one of them passing on an empty list.
  expect(props?.onTargetNoteChanged).toBeDefined()
  // The workspace holds nothing open, so a restored session starts unbound.
  // Opening the note is what binds it, and what every scenario below starts from.
  openFileFn(anOpenedFile(BOUND_NOTE, 'md'))
  retargets.length = 0
  return { retargets, openFile: openFileFn }
}

describe('SessionController', () => {
  // The panel renders only once it holds props, so answering with nothing left
  // a sidebar Obsidian reopened blank until the user clicked the ribbon.
  describe('when nothing was left behind', () => {
    it('builds a fresh session, so a reopened leaf opens with a panel', async () => {
      const controller = controllerOver(new FakeSessionWorkspace(), new FakeAdapter())

      const props = await controller.readPanelPropsFromSessionStore(new SessionView({} as never))

      expect(props.noteName).toBeNull()
    })

    it('carries the channels a session needs, rather than a bare object', async () => {
      const controller = controllerOver(new FakeSessionWorkspace(), new FakeAdapter())

      const props = await controller.readPanelPropsFromSessionStore(new SessionView({} as never))

      expect(props.onTargetNoteChanged).toBeDefined()
    })
  })

  // The reported defect, end to end: Obsidian reopens the leaf itself on restart
  // and calls onOpen, which is the only path that runs. Nothing there built a
  // session, so the sidebar read empty until the user clicked the ribbon.
  describe('when Obsidian reopens the leaf with nothing stored', () => {
    it('opens holding a session, so the panel is not blank until the ribbon is clicked', async () => {
      const controller = controllerOver(new FakeSessionWorkspace(), new FakeAdapter())
      const view = new SessionView({} as never, (opening) =>
        controller.readPanelPropsFromSessionStore(opening),
      )

      await view.onOpen()

      expect(view.hasSession()).toBe(true)
    })
  })

  describe('when the sidebar has no leaf to give', () => {
    it('binds nothing, since there is no view to bind to', async () => {
      const workspace = new FakeSessionWorkspace().withoutRightLeaf()

      await controllerOver(workspace, new FakeAdapter()).openSession()

      expect(workspace.revealed).toEqual([])
    })
  })

  describe('when a session is already running in the leaf', () => {
    it('leaves it alone, since it follows the user from where it is', async () => {
      const view = new SessionView({} as never)
      view.bindSession({ noteName: 'day' } as never)
      const workspace = new FakeSessionWorkspace().withSessionLeaf(view)

      await controllerOver(workspace, new FakeAdapter()).openSession()

      expect(view.boundNoteName()).toBe('day')
    })
  })

  describe('when the active tab changes', () => {
    it('unbinds the session when the tab holds no file', async () => {
      const { retargets, openFile } = await aBoundSession()

      openFile(null)

      expect(retargets).toEqual([null])
    })

    it('unbinds the session when the tab holds no markdown note', async () => {
      const { retargets, openFile } = await aBoundSession()

      openFile(anOpenedFile('Boards/plan.canvas', 'canvas'))

      expect(retargets).toEqual([null])
    })

    it('binds the session to the note when the tab holds one', async () => {
      const { retargets, openFile } = await aBoundSession()

      openFile(anOpenedFile('Journal/week.md', 'md'))

      expect(retargets).toEqual(['Journal/week.md'])
    })
  })

  describe('when the user starts a new session from a restored one', () => {
    const startNewSessionFrom = async (adapter: FakeAdapter, view: SessionView) => {
      const controller = controllerOver(new FakeSessionWorkspace(), adapter)
      const props = await controller.readPanelPropsFromSessionStore(view)
      props.startNewSession?.()
    }

    it('discards the stored record', async () => {
      const adapter = aStoredSession(BOUND_NOTE)

      await startNewSessionFrom(adapter, new SessionView({} as never))

      await vi.waitFor(() => expect(adapter.contentsOf(SESSION_PATH)).toBeUndefined())
    })

    it('binds the view to a session holding no entries', async () => {
      const view = new SessionView({} as never)
      const bindSession = vi.spyOn(view, 'bindSession')

      await startNewSessionFrom(aStoredSession(BOUND_NOTE), view)

      expect(bindSession.mock.calls.map(([props]) => props.entries)).toEqual([[]])
    })
  })
})
