import { EditEngine } from '../../engine/edit-engine'
import { TurnEndingService } from '../../engine/turn-ending-service'
import { NoteEditor } from '../../engine/note-editing/note-editor'
import { TargetNoteWriter } from '../../engine/note-editing/target-note-writer'
import { TargetNoteResolver } from '../../engine/note-binding/target-note-resolver'
import { TurnProgressPublisher } from '../../engine/turn-progress-publisher'
import { TurnRunnerFactory } from '../../engine/turn/turn-runner-factory'
import { ModelCaller } from '../../engine/turn/model-caller'
import { TurnOpener } from '../../engine/turn/turn-opener'
import { ToolDispatcherFactory } from '../../engine/turn/tool-dispatcher-factory'
import { SessionRepository } from '../../engine/session-repository'
import { TranscriptWriter } from '../../engine/transcript-writing/transcript-writer'
import { NoteChoiceService } from '../../engine/waiting/note-choice-service'
import { UserQuestionService } from '../../engine/waiting/user-question-service'
import { NoteOpener } from '../../engine/note-binding/note-opener'
import { HarnessToolsService } from '../../engine/tools/harness-tools-service'
import { NotesChosenByUserRepository } from '../../engine/turn/repositories/notes-chosen-by-user-repository'
import { NotesOpenedCounter } from '../../engine/turn/repositories/notes-opened-counter'
import { NotesReadRepository } from '../../engine/turn/repositories/notes-read-repository'
import { PathsReturnedByVaultRepository } from '../../engine/turn/repositories/paths-returned-by-vault-repository'
import { TurnCancellationController } from '../../engine/turn/turn-cancellation-controller'
import { OpenNote } from '../../engine/note-editing/open-note'
import { TurnState } from '../../engine/tools/outcomes/harness-tool-outcome'
import { AgentsMdRepository } from '../../agents/agents-md-repository'
import { SkillRepository } from '../../skills/skill-repository'
import { ChatProvider } from '../../model/providers/types'
import { DailyNoteFormat } from '../../search/daily-notes/daily-note-format'
import { DailyNoteFormatReader } from '../../search/daily-notes/daily-note-format-reader'
import { FakeNoteLocator } from '../fake-note-locator'
import { FakeVault } from '../obsidian/fake-vault'
import { FakeWorkspace } from '../obsidian/fake-workspace'
import { FakeTranscriptWriter } from '../transcript-writing/fake-transcript-writer'
import { noHarness } from './harness-builder'
import { SilentTurnProgressPublisher } from '../../engine/silent-turn-progress-publisher'

interface EnginePartsOptions {
  sessions: SessionRepository
  noteLocator: FakeNoteLocator
  agentsMdRepository: AgentsMdRepository
  skillRepository?: SkillRepository
  harnessToolsService?: HarnessToolsService
  progress?: TurnProgressPublisher
  noteOpener?: NoteOpener | null
  noteChoiceService?: (
    cancellationController: TurnCancellationController,
    notesChosenByUser: NotesChosenByUserRepository,
  ) => NoteChoiceService
  userQuestionService?: (cancellationController: TurnCancellationController) => UserQuestionService
  transcript?: TranscriptWriter
  // Where a read and a write land when the editor's text does not match the
  // file. Every open note is mirrored into it, so a test that says nothing
  // about the vault gets a view that finished loading (D1).
  vault?: FakeVault
  // Which note the user has in front of them, which is what decides whether a
  // turn's last edit is scrolled into view. Absent, none is, so a test that
  // says nothing about focus gets no scroll.
  workspace?: FakeWorkspace
  // Read either side of each model call. Absent, the machine's clock is read.
  nowMsFn?: () => number
  // Absent, no turn dates a note.
  dailyNoteFormatReader?: DailyNoteFormatReader | null
}

// Every part the engine is built from, each default filled in, so each
// builder below reads one value rather than choosing it.
type EngineParts = Required<EnginePartsOptions> & {
  modelProvider: ChatProvider
  targetNoteWriter: TargetNoteWriter
  targetNoteResolver: TargetNoteResolver
}

// The resolver and dispatcher a test needs beside an engine, wired the way
// EngineFactory wires them, so a test states only what it varies.
export const anEngine = (modelProvider: ChatProvider, options: EnginePartsOptions): EditEngine => {
  const parts = engineParts(modelProvider, options)
  return new EditEngine(parts.sessions, aTurnRunnerFactory(parts), parts.progress)
}

const engineParts = (modelProvider: ChatProvider, options: EnginePartsOptions): EngineParts => {
  const filled = { ...engineDefaults(), ...definedOf(options) } as Required<EnginePartsOptions>
  return {
    ...filled,
    modelProvider,
    targetNoteWriter: aTargetNoteWriter(filled),
    targetNoteResolver: aTargetNoteResolver(filled),
  }
}

const engineDefaults = (): Omit<
  Required<EnginePartsOptions>,
  'sessions' | 'noteLocator' | 'agentsMdRepository'
> => ({
  skillRepository: new SkillRepository(new FakeVault().asVault(), ''),
  harnessToolsService: noHarness(),
  progress: new SilentTurnProgressPublisher(),
  noteOpener: null,
  noteChoiceService: (_cancellationController, notesChosenByUser) =>
    NoteChoiceService.unasked(notesChosenByUser),
  userQuestionService: () => UserQuestionService.unanswered(),
  transcript: new FakeTranscriptWriter(),
  vault: new FakeVault(),
  workspace: new FakeWorkspace(),
  nowMsFn: () => performance.now(),
  dailyNoteFormatReader: null,
})

// A test passing an option as undefined means the default, as it did when
// each option was read through ??.
const definedOf = (options: EnginePartsOptions): Partial<EnginePartsOptions> =>
  Object.fromEntries(Object.entries(options).filter(([, value]) => value !== undefined))

const aTargetNoteWriter = (parts: Required<EnginePartsOptions>): TargetNoteWriter =>
  new TargetNoteWriter(
    new NoteEditor(),
    parts.noteLocator,
    parts.vault.withLoadedNotes(parts.noteLocator).asVault(),
    parts.workspace.asWorkspace(),
  )

const aTurnRunnerFactory = (parts: EngineParts): TurnRunnerFactory =>
  new TurnRunnerFactory(
    parts.sessions,
    aTurnOpener(parts),
    aToolDispatcherFactory(parts),
    parts.targetNoteWriter,
    parts.harnessToolsService,
    parts.progress,
    new ModelCaller(parts.modelProvider, parts.progress, parts.transcript, parts.nowMsFn),
    new TurnEndingService(parts.sessions, parts.targetNoteWriter),
    parts.noteChoiceService,
    parts.userQuestionService,
    parts.transcript,
  )

const aTurnOpener = (parts: EngineParts): TurnOpener =>
  new TurnOpener(
    parts.targetNoteResolver,
    parts.skillRepository,
    parts.dailyNoteFormatReader,
    () => parts.harnessToolsService.hasSearchEnabled(),
  )

const aToolDispatcherFactory = (parts: EngineParts): ToolDispatcherFactory =>
  new ToolDispatcherFactory(
    parts.sessions,
    parts.targetNoteResolver,
    parts.skillRepository,
    parts.targetNoteWriter,
    parts.harnessToolsService,
    parts.progress,
    parts.noteOpener,
  )

const aTargetNoteResolver = (parts: Required<EnginePartsOptions>): TargetNoteResolver =>
  new TargetNoteResolver(
    parts.sessions,
    parts.noteLocator,
    parts.agentsMdRepository,
    parts.progress,
  )

// The narrow view a tool sees of its turn. Unbound by default, since only a
// read of the turn's own note looks at the target.
export const aTurnState = (
  targetNote: OpenNote | null = null,
  wroteThroughEditor = false,
  dailyNoteFormat: DailyNoteFormat | null = null,
): TurnState => ({
  notesOpenedCounter: new NotesOpenedCounter(),
  pathsReturnedByVault: new PathsReturnedByVaultRepository(),
  pathsFoundBySearch: new PathsReturnedByVaultRepository(),
  notesRead: new NotesReadRepository(),
  dailyNoteFormat,
  targetNote: () => targetNote,
  wasWrittenThroughEditor: () => wroteThroughEditor,
})
