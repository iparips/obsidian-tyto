import { Recorder } from '../recorder'
import { MistralProvider } from '../model'
import { SessionPanelProps } from '../session/views'
import { EditEngine } from '../engine'
import { EngineFactory, SessionRepositories } from './engine-factory'
import { LeafPresence, SessionChannels } from './session-channels'
import { SessionStartingPoint } from './session-starting-point'
import { PluginScope } from './plugin-scope'
import { TranscriptSourceBuilder, SessionRecorder, SessionFileStore } from '../session'
import { TytoSettings } from '../settings'
import { NoteName } from '../session/models/note-name'
import { SessionSnapshot } from '../session/models/session-snapshot'

// What the plugin side lends one panel: its leaf, a way to start over, and the
// backgrounded registration only the plugin can make.
export interface PanelHost {
  leaf: LeafPresence
  startNewSessionFn: () => void
  onObsidianBackgroundedFn: (listenerFn: () => void) => () => void
}

// The props that write the session down: the record, and the transcript a user copies.
type RecordPanelProps = Pick<SessionPanelProps, 'settings' | 'transcriptOf' | 'recordHistory'>

// Assembles one session's panel props. Every collaborator is explicit, and this
// is the only place that knows how a panel, an engine and a notice fit together.
export class SessionPanelPropsBuilder {
  constructor(
    // Settings, the engine factory and the active note all come off it at build
    // time, so a session built and a session restored reach the same answer.
    private scope: PluginScope,
    private followEngineFn: (engine: EditEngine) => void,
    // Where the record goes. Built by the plugin, which is the only place that
    // knows the vault adapter and the folder the plugin was installed into.
    private store: SessionFileStore,
    // From the manifest, so a transcript read months later says which build of
    // the plugin produced it.
    private pluginVersion = 'unknown',
  ) {}

  buildInitialSessionProps(host: PanelHost): SessionPanelProps {
    return this.build(host, SessionStartingPoint.fresh())
  }

  // The note comes from the workspace, like every other session's.
  buildFromSessionSnapshot(stored: SessionSnapshot, host: PanelHost): SessionPanelProps {
    return this.build(host, SessionStartingPoint.restoredFrom(stored))
  }

  // Everything the two share, which is everything after the starting point. The
  // settings are read once, so a transcript copied later names the session's.
  private build(host: PanelHost, start: SessionStartingPoint): SessionPanelProps {
    const settings = this.scope.settings
    // The rule, in the one place both entry points reach: the target is what the
    // user has open, whatever the file a caller held or the record remembered.
    const path = this.scope.activeNote().path()
    start.repositories.sessions.bindTo(path)
    const modelProvider = SessionPanelPropsBuilder.buildModelProvider(settings)
    const channels = SessionChannels.forLeaf(host.leaf, settings.openMode)
    const engine = this.engineFor(modelProvider, channels, start.repositories)
    return {
      noteName: path === null ? null : NoteName.of(path),
      notePath: path,
      entries: start.entries,
      recorder: new Recorder(),
      transcribe: (blob, mimeType) => modelProvider.transcribe(blob, mimeType),
      startNewSession: () => host.startNewSessionFn(),
      onObsidianBackgrounded: (listenerFn) => host.onObsidianBackgroundedFn(listenerFn),
      ...this.buildRecordProps(settings, start.repositories),
      ...channels.buildEnginePanelProps(engine),
    }
  }

  private static buildModelProvider(settings: TytoSettings): MistralProvider {
    return new MistralProvider(settings.mistralApiKey, settings.editModel, settings.reasoningEffort)
  }

  private buildRecordProps(
    settings: TytoSettings,
    { sessions, transcript }: SessionRepositories,
  ): RecordPanelProps {
    const recorder = new SessionRecorder(sessions, this.store)
    return {
      settings,
      transcriptOf: (entries) =>
        new TranscriptSourceBuilder(settings, this.pluginVersion, sessions, transcript).build(
          entries,
        ),
      recordHistory: (entries) => recorder.record(entries),
    }
  }

  private engineFor(
    modelProvider: MistralProvider,
    channels: SessionChannels,
    repositories: SessionRepositories,
  ): EditEngine {
    const engine = new EngineFactory(this.scope).build(
      modelProvider,
      channels.buildSessionProgress(repositories.transcript),
      channels.buildEngineAskers(),
      repositories,
    )
    this.followEngineFn(engine)
    return engine
  }
}
