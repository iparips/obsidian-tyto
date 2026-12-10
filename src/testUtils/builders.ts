import { ChatTurn, ToolCall } from '../model/providers/types'
import { App } from 'obsidian'
import { HarnessToolsService } from '../engine/tools/harness-tools-service'
import { ObsidianCommandRunner } from '../commands/obsidian-command-runner'
import { OpenedNoteWait } from '../commands/opened-note-wait'
import { ObsidianCommandCatalogue } from '../commands/obsidian-command-catalogue'
import { ObsidianCommandRegistry } from '../commands/obsidian-command-registry'
import { AllowList } from '../commands/allow-list'
import { NoteGlob } from '../search/note-glob'
import { NoteGrep } from '../search/note-grep'
import { TagReader } from '../search/tag-reader'
import { SearchToolsService } from '../engine/tools/search-tools-service'
import { DateToolService } from '../engine/tools/date-tool-service'
import { NoteReader } from '../search/note-reader'
import { FakeVault } from './fake-vault'
import { EditEngine } from '../engine/edit-engine'
import { TurnEndingService } from '../engine/turn-ending-service'
import { NoteEditor } from '../engine/note-editing/note-editor'
import { TargetNoteWriter } from '../engine/note-editing/target-note-writer'
import { TargetNoteResolver } from '../engine/note-binding/target-note-resolver'
import { TurnProgressPublisher } from '../engine/turn-progress-publisher'
import { TurnRunnerFactory } from '../engine/turn/turn-runner-factory'
import { FakeNoteLocator } from './fake-note-locator'
import { FakeWorkspace } from './fake-workspace'
import { TFile } from 'obsidian'
import { SessionRepository } from '../engine/session-repository'
import { TranscriptWriter } from '../engine/transcript-writing/transcript-writer'
import { FakeTranscriptWriter } from './transcript-writing/fake-transcript-writer'
import { ToolNoteOpening } from '../session/tool-note-opening'
import { AgentsMdRepository } from '../agents/agents-md-repository'
import { SkillRepository } from '../skills/skill-repository'
import { Outcome } from '../shared/models/outcome'
import { TurnResult } from '../engine/turn/ending/turn-result'
import { TurnEndingKind } from '../model/history/turn-ending-kind'
import { ChatProvider } from '../model/providers/types'
import { NoteChoiceService } from '../engine/waiting/note-choice-service'
import { NoteOpener } from '../engine/note-binding/note-opener'
import { NotesChosenByUserRepository } from '../engine/turn/notes-chosen-by-user-repository'
import { NotesOpenedCounter } from '../engine/turn/notes-opened-counter'
import { NotesReadRepository } from '../engine/turn/notes-read-repository'
import { PathsReturnedByVaultRepository } from '../engine/turn/paths-returned-by-vault-repository'
import { OpenNote } from '../engine/note-editing/open-note'
import { TurnState } from '../engine/tools/harness-result'
import { TurnCancellationController } from '../engine/turn/turn-cancellation-controller'
import { UserQuestionService } from '../engine/waiting/user-question-service'
import { TurnBudget } from '../model/turn-budget'
import { DailyNoteFormat } from '../search/daily-notes/daily-note-format'
import { DailyNoteFormatReader } from '../search/daily-notes/daily-note-format-reader'
import { DailyNoteSpan } from '../search/daily-notes/daily-note-span'
import { DailyNoteDating } from '../search/daily-notes/daily-note-dating'

let nextCallId = 0

export const aToolCall = (name: string, args: Record<string, unknown>): ToolCall =>
  new ToolCall(`call-${nextCallId++}`, name, args)

export const aToolTurn = (...calls: ToolCall[]): ChatTurn => ChatTurn.ofToolCalls(calls)

// The reply shape a sentence alongside a batch produces, which aToolTurn
// cannot express: it is variadic over calls, so it has no room for a text.
export const aSpokenToolTurn = (content: string, ...calls: ToolCall[]): ChatTurn =>
  ChatTurn.ofToolCalls(calls, content)

export const aTextTurn = (content: string): ChatTurn => ChatTurn.ofText(content)

// Returns each reading in turn, then repeats the last.
export const aClock = (...readingsMs: number[]): (() => number) => {
  let next = 0
  return () => readingsMs[Math.min(next++, readingsMs.length - 1)]
}

export interface EnginePartsOptions {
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
  toolNoteOpening?: ToolNoteOpening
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
  dailyNoteFormatReader?: DailyNoteFormatReader
}

// The resolver and dispatcher a test needs beside an engine, wired the way
// EngineFactory wires them, so a test states only what it varies.
export const anEngine = (modelProvider: ChatProvider, options: EnginePartsOptions): EditEngine => {
  const skills = options.skillRepository ?? new SkillRepository(new FakeVault().asVault(), '')
  const harness = options.harnessToolsService ?? noHarness()
  const progress = options.progress ?? TurnProgressPublisher.silent()
  const vault = (options.vault ?? new FakeVault()).withLoadedNotes(options.noteLocator)
  const targetNoteWriter = new TargetNoteWriter(
    new NoteEditor(),
    options.noteLocator,
    vault.asVault(),
    (options.workspace ?? new FakeWorkspace()).asWorkspace(),
  )
  const targetNote = new TargetNoteResolver(
    options.sessions,
    options.noteLocator,
    options.agentsMdRepository,
    progress,
  )
  const turnFactory = new TurnRunnerFactory(
    options.sessions,
    targetNote,
    skills,
    targetNoteWriter,
    harness,
    progress,
    modelProvider,
    new TurnEndingService(options.sessions, targetNoteWriter),
    options.noteOpener ?? null,
    options.noteChoiceService ??
      ((_cancellationController, notesChosenByUser) =>
        NoteChoiceService.unasked(notesChosenByUser)),
    options.userQuestionService ?? (() => UserQuestionService.unanswered()),
    options.transcript ?? new FakeTranscriptWriter(),
    undefined,
    options.nowMsFn,
    options.dailyNoteFormatReader ?? null,
  )
  return new EditEngine(options.sessions, turnFactory, progress, options.toolNoteOpening)
}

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

// The shape the panel reads off a finished turn. Replied by default, which is
// every ending the outcome alone used to say.
export const aTurnResult = (
  outcome: Outcome<string>,
  kind: TurnEndingKind = TurnEndingKind.Replied,
): TurnResult => TurnResult.of(kind, outcome)

export const aSession = (path = 'note.md'): SessionRepository =>
  new SessionRepository({ path, basename: path.replace(/\.md$/, '') } as TFile)

export const noHarness = (): HarnessToolsService =>
  new HarnessToolsService(
    new ObsidianCommandRunner(
      {} as App,
      new ObsidianCommandCatalogue(new ObsidianCommandRegistry({} as App), new AllowList([])),
      new OpenedNoteWait({} as App),
      new ObsidianCommandRegistry({} as App),
    ),
    new NoteReader(new FakeVault().asVault()),
    new ObsidianCommandCatalogue(new ObsidianCommandRegistry({} as App), new AllowList([])),
    false,
    new SearchToolsService(
      new NoteGlob(new FakeVault().asVault()),
      new NoteGrep(new FakeVault().asVault()),
      new TagReader(new FakeVault().asVault(), new FakeVault().asMetadataCache()),
    ),
    new DateToolService(),
  )

// Search on, over the given vault, for a test that drives a lookup tool
// through a whole turn rather than only the edit tools.
export const aSearchingHarness = (vault: FakeVault): HarnessToolsService =>
  new HarnessToolsService(
    new ObsidianCommandRunner(
      {} as App,
      new ObsidianCommandCatalogue(new ObsidianCommandRegistry({} as App), new AllowList([])),
      new OpenedNoteWait({} as App),
      new ObsidianCommandRegistry({} as App),
    ),
    new NoteReader(vault.asVault()),
    new ObsidianCommandCatalogue(new ObsidianCommandRegistry({} as App), new AllowList([])),
    true,
    new SearchToolsService(
      new NoteGlob(vault.asVault()),
      new NoteGrep(vault.asVault()),
      new TagReader(vault.asVault(), vault.asMetadataCache()),
    ),
    new DateToolService(),
  )

// A published line flattened to one string, so a test asserts what the turn
// said in one value. The note is a field rather than part of the detail, so it
// is joined back on here rather than dropped.
export const stepTextOf = (step: {
  label: string
  detail: string
  note: string | null
}): string => {
  if (step.note === null) return `${step.label}: ${step.detail}`
  if (step.detail === '') return `${step.label}: ${step.note}`
  return `${step.label}: ${step.detail} — ${step.note}`
}

// A whole allowance of 20 with nothing spent, which is what a turn's first
// request states.
export const aTurnBudget = (overrides: Partial<TurnBudget> = {}): TurnBudget => ({
  callsLeft: 20,
  allowance: 20,
  batchedCallCost: 0.5,
  runningLow: false,
  ...overrides,
})

// A span over the sample vault's weekly format, read on Thursday 2026-11-19
// unless a test says otherwise. Throws on a refusal, which no caller expects.
export const aDailyNoteSpan = (
  from: string | undefined,
  to: string | undefined,
  format = '[Week-]WW/MM-DD-ddd',
  today = new Date(2026, 10, 19),
): DailyNoteSpan => {
  const outcome = DailyNoteSpan.of(from, to, new DailyNoteFormat(format), today)
  if (outcome.hasFailed()) throw new Error(outcome.message)
  if (outcome.value === null) throw new Error('no span: neither from nor to was given')
  return outcome.value
}

export const aDailyNoteDating = (
  format = '[Week-]WW/MM-DD-ddd',
  today = new Date(2026, 10, 19),
): DailyNoteDating => {
  const dating = DailyNoteDating.of(new DailyNoteFormat(format), today)
  if (dating === null) throw new Error('no dating: the format was null')
  return dating
}
