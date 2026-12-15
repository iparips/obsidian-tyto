import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { App } from 'obsidian'
import { PluginScope } from '../plugin-scope'
import { FakeAdapter } from '../../testUtils/obsidian/fake-adapter'
import { FakeWorkspace } from '../../testUtils/obsidian/fake-workspace'
import { DEFAULT_SETTINGS, TytoSettings } from '../../settings'
import { PanelHost, SessionPanelPropsBuilder } from '../session-panel-props-builder'
import { SessionFileStore } from '../../session'
import { SessionPanelProps } from '../../session/views'
import { PanelItem } from '../../session/models/panel-state'
import { SESSION_SNAPSHOT_VERSION, SessionSnapshot } from '../../session/models/session-snapshot'
import { aSnapshot } from '../../testUtils/session-snapshots'

const PLUGIN_FOLDER = 'plugins/tyto'
const SESSION_PATH = `${PLUGIN_FOLDER}/session.json`

// The panel's leaf and the two the plugin lends, which most tests read the props
// of rather than fire.
const host: PanelHost = {
  leaf: { isVisible: () => false, reveal: () => undefined },
  startNewSessionFn: () => undefined,
  onObsidianBackgroundedFn: () => () => undefined,
}

describe('SessionPanelPropsBuilder', () => {
  let builder: SessionPanelPropsBuilder
  let adapter: FakeAdapter

  // The workspace decides every binding now, so each test says what the user has
  // open rather than what it hands the builder.
  const builderWith = (
    openPath: string | null,
    settings: TytoSettings = DEFAULT_SETTINGS,
  ): SessionPanelPropsBuilder => {
    const app = {
      vault: { adapter: adapter.asAdapter() },
      workspace: new FakeWorkspace(openPath).asWorkspace(),
    } as App
    return new SessionPanelPropsBuilder(
      new PluginScope(app, () => settings),
      vi.fn(),
      new SessionFileStore(adapter.asAdapter(), PLUGIN_FOLDER),
    )
  }

  beforeEach(() => {
    adapter = new FakeAdapter()
    builder = builderWith('Journal/day.md')
  })

  // The record as the store holds it, which is the only way to read one now
  // that the recorder assembles it.
  const recordAndRead = async (
    props: SessionPanelProps,
    entries: readonly PanelItem[],
  ): Promise<SessionSnapshot> => {
    props.recordHistory?.(entries)
    await vi.waitFor(() => expect(adapter.contentsOf(SESSION_PATH)).toBeDefined())
    return JSON.parse(adapter.contentsOf(SESSION_PATH) ?? 'null') as SessionSnapshot
  }

  describe('when a session is built fresh', () => {
    it('binds to the note the user has open', () => {
      const props = builder.buildInitialSessionProps(host)

      expect(props.notePath).toBe('Journal/day.md')
    })

    it('names the note from the open path, so the panel header says where the turn lands', () => {
      const props = builder.buildInitialSessionProps(host)

      expect(props.noteName).toBe('day')
    })

    it('stays unbound when nothing markdown is open', () => {
      const props = builderWith(null).buildInitialSessionProps(host)

      expect(props.noteName).toBeNull()
      expect(props.notePath).toBeNull()
    })

    it('stays unbound when a canvas is in front, since no editor can show one', () => {
      const props = builderWith('Boards/plan.canvas').buildInitialSessionProps(host)

      expect(props.notePath).toBeNull()
    })
  })

  describe('when the panel records its history', () => {
    it('writes the record to the store, so a closed panel leaves what it showed', async () => {
      const props = builder.buildInitialSessionProps(host)

      const stored = await recordAndRead(props, [{ kind: 'user', text: 'add a heading' }])

      expect(stored.entries).toEqual([{ kind: 'user', text: 'add a heading' }])
      expect(stored.targetPath).toBe('Journal/day.md')
    })
  })

  describe('when a session is restored from a record', () => {
    it('binds to the open note when it is the one the record names', () => {
      const props = builder.buildFromSessionSnapshot(aSnapshot(), host)

      expect(props.notePath).toBe('Journal/day.md')
    })

    it('names the note from the open path, since a workspace answer holds no basename', () => {
      const props = builder.buildFromSessionSnapshot(aSnapshot(), host)

      expect(props.noteName).toBe('day')
    })

    it('binds to the note now open rather than the one the record remembers', () => {
      const props = builderWith('Lists/shopping.md').buildFromSessionSnapshot(aSnapshot(), host)

      expect(props.notePath).toBe('Lists/shopping.md')
    })

    it('stays unbound when nothing markdown is open, whatever the record names', () => {
      const props = builderWith(null).buildFromSessionSnapshot(aSnapshot(), host)

      expect(props.noteName).toBeNull()
      expect(props.notePath).toBeNull()
    })

    it('keeps the restored entries when it binds somewhere other than the stored note', () => {
      const props = builderWith('Lists/shopping.md').buildFromSessionSnapshot(aSnapshot(), host)

      expect(props.entries).toEqual([
        { kind: 'user', text: 'add a heading' },
        { kind: 'restored', text: 'Session restored.' },
      ])
    })

    it('keeps the restored history when it binds somewhere other than the stored note', () => {
      const props = builderWith('Lists/shopping.md').buildFromSessionSnapshot(aSnapshot(), host)

      const source = props.transcriptOf?.([])

      expect(source?.chatHistory.map((message) => message.content)).toEqual(['add a heading'])
    })

    it('drops the restored line from the next record, so a second restore adds one not two', async () => {
      const props = builder.buildFromSessionSnapshot(aSnapshot(), host)

      const stored = await recordAndRead(props, props.entries ?? [])

      expect(stored.entries).toEqual([{ kind: 'user', text: 'add a heading' }])
    })

    it('hands the transcript the restored history, which is what its first step must start past', () => {
      const props = builder.buildFromSessionSnapshot(aSnapshot(), host)

      const source = props.transcriptOf?.([])

      expect(source?.chatHistory.map((message) => message.content)).toEqual(['add a heading'])
    })

    it('records no step from before the restore, so a copied transcript holds only the turns since', () => {
      const props = builder.buildFromSessionSnapshot(aSnapshot(), host)

      expect(props.transcriptOf?.([])?.record.steps).toEqual([])
    })

    it('restores the chat history so the next record carries it back', async () => {
      vi.useFakeTimers()
      vi.setSystemTime(new Date(2026, 8, 11, 14, 32))
      const props = builder.buildFromSessionSnapshot(aSnapshot(), host)

      const stored = await recordAndRead(props, [])

      expect(stored).toEqual({
        version: SESSION_SNAPSHOT_VERSION,
        targetPath: 'Journal/day.md',
        messages: [{ role: 'user', content: 'add a heading', toolCalls: [], toolCallId: '' }],
        entries: [],
        writtenAt: new Date(2026, 8, 11, 14, 32).getTime(),
      })
      vi.useRealTimers()
    })

    it('restores marked turns with their endings, so the next record carries the marks back', async () => {
      const messages = [
        {
          role: 'user' as const,
          content: 'add a heading',
          toolCalls: [],
          toolCallId: '',
          startsTurn: true,
          turnEnding: 'replied',
        },
        { role: 'assistant' as const, content: 'added it', toolCalls: [], toolCallId: '' },
      ]
      const props = builder.buildFromSessionSnapshot(aSnapshot({ messages }), host)

      const stored = await recordAndRead(props, [])

      expect(stored.messages).toEqual(messages)
    })
  })

  describe('when the panel transcribes a recording', () => {
    afterEach(() => {
      vi.unstubAllGlobals()
    })

    it('sends it to Mistral with the API key the settings held at build', async () => {
      const fetchMock = vi.fn(() => Promise.resolve(Response.json({ text: 'add a heading' })))
      vi.stubGlobal('fetch', fetchMock)
      const settings = { ...DEFAULT_SETTINGS, mistralApiKey: 'key-at-build' }
      const props = builderWith('Journal/day.md', settings).buildInitialSessionProps(host)

      await props.transcribe?.(new Blob(['audio']), 'audio/webm')

      expect(fetchMock.mock.calls[0]).toEqual([
        expect.any(String),
        expect.objectContaining({ headers: { Authorization: 'Bearer key-at-build' } }),
      ])
    })
  })

  describe('when the panel starts a new session', () => {
    it("calls the host's startNewSessionFn", () => {
      const startNewSessionFn = vi.fn()
      const props = builder.buildInitialSessionProps({ ...host, startNewSessionFn })

      props.startNewSession?.()

      expect(startNewSessionFn).toHaveBeenCalledOnce()
    })
  })

  describe('when the panel registers for the app being backgrounded', () => {
    it("hands its listenerFn to the host's onObsidianBackgroundedFn", () => {
      const onObsidianBackgroundedFn = vi.fn(() => () => undefined)
      const props = builder.buildInitialSessionProps({ ...host, onObsidianBackgroundedFn })
      const listenerFn = () => undefined

      props.onObsidianBackgrounded?.(listenerFn)

      expect(onObsidianBackgroundedFn).toHaveBeenCalledWith(listenerFn)
    })
  })
})
