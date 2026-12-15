import { PluginManifest, TFile } from 'obsidian'
import { EditEngine } from '../engine'
import { SessionFileStore } from '../session'
import { SessionPanelProps, SessionView } from '../session/views'
import { PluginScope } from './plugin-scope'
import { PanelHost, SessionPanelPropsBuilder } from './session-panel-props-builder'
import { SessionLeaf } from './session-leaf'

// The two registrations only the plugin can make, since each ties a listener to
// the plugin's lifecycle.
export interface ObsidianEventRegistrations {
  onObsidianFileOpenedFn: (listenerFn: (file: TFile | null) => void) => void
  onObsidianBackgroundedFn: (listenerFn: () => void) => () => void
}

// Owns a session once the leaf exists: assembling its panel props, restoring
// the one left behind, and keeping the newest engine pointed at the note the
// user is on.
export class SessionController {
  private activeEngine: EditEngine | null = null
  private followsActiveNote = false

  private leaf: SessionLeaf
  private sessionFileStore: SessionFileStore

  constructor(
    private scope: PluginScope,
    private events: ObsidianEventRegistrations,
    // The folder the record goes in, and the version, so that a transcript read
    // months later says which build of the plugin produced it.
    private manifest: Pick<PluginManifest, 'dir' | 'version'>,
  ) {
    this.leaf = new SessionLeaf(scope.app)
    this.sessionFileStore = new SessionFileStore(scope.app.vault.adapter, manifest.dir)
  }

  async openSession(): Promise<void> {
    const view = await this.leaf.reveal()
    if (!view) return
    // The view binds itself as it opens, and revealing one is what starts that.
    // Deciding the panel is empty before the read settles is what bound a fresh
    // session over the one left behind.
    await view.whenOpened()
    if (!view.hasSession()) view.bindSession(this.buildInitialSessionProps(view))
  }

  // Asked by the view as it opens, which is where a leaf Obsidian reopened on
  // restart gets its session without the user invoking Tyto again. A store with
  // nothing in it answers with a fresh session rather than nothing: the panel
  // renders only once it holds props, so returning null here is what left a
  // reopened sidebar blank until the user clicked the ribbon.
  async readPanelPropsFromSessionStore(view: SessionView): Promise<SessionPanelProps> {
    const sessionSnapshot = await this.sessionFileStore.read()
    if (!sessionSnapshot) return this.buildInitialSessionProps(view)
    return this.panelPropsBuilder().buildFromSessionSnapshot(sessionSnapshot, this.hostFor(view))
  }

  private buildInitialSessionProps(view: SessionView): SessionPanelProps {
    return this.panelPropsBuilder().buildInitialSessionProps(this.hostFor(view))
  }

  private hostFor(view: SessionView): PanelHost {
    return {
      leaf: this.leaf,
      startNewSessionFn: () => this.startNewSession(view),
      onObsidianBackgroundedFn: this.events.onObsidianBackgroundedFn,
    }
  }

  private panelPropsBuilder(): SessionPanelPropsBuilder {
    return new SessionPanelPropsBuilder(
      this.scope,
      (engine) => this.followActiveNoteWith(engine),
      this.sessionFileStore,
      this.manifest.version,
    )
  }

  // Rebuilds the props, so the model's history and the panel's entries both go.
  // The note is read now rather than taken from the session being replaced: a
  // reset is what the user reaches for when the binding is wrong, and handing
  // the new session the same note is what left a stranded one stranded.
  // The stored session goes with the live one, so the session the user replaced
  // does not come back on the next load (FR8).
  private startNewSession(view: SessionView): void {
    void this.sessionFileStore.discard()
    view.bindSession(this.buildInitialSessionProps(view))
  }

  // Only the newest engine follows the user: an earlier session's engine keeps
  // the note it was bound to rather than trailing every note opened since.
  private followActiveNoteWith(engine: EditEngine): void {
    this.activeEngine = engine
    if (this.followsActiveNote) return
    this.followsActiveNote = true
    this.events.onObsidianFileOpenedFn((file) => this.retargetActiveEngine(file))
  }

  // Markdown only. Obsidian opens canvases, PDFs and Bases files through the
  // same event, and binding the session to one strands every later turn: the
  // edit tools need an editor, and only a markdown view has one. Anything else
  // unbinds rather than leaving the session on the note the user has left.
  private retargetActiveEngine(file: TFile | null): void {
    const path = file?.extension === 'md' ? file.path : null
    this.activeEngine?.followActiveNote(path)
  }
}
