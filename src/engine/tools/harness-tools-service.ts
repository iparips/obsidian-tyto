import { ToolCall } from '../../model/providers/models/tool-call'
import { ModelCapabilities, Today } from '../../model'
import { ObsidianCommandRunner, ObsidianCommandCatalogue } from '../../commands'
import { NoteReader } from '../../search'
import { TargetNoteWriter } from '../note-editing/target-note-writer'
import { NotesOpenedCounter } from '../turn/repositories/notes-opened-counter'
import { Skill } from '../../skills'
import { HarnessToolOutcome, Refusal, TurnState } from './outcomes/harness-tool-outcome'
import { ObsidianCommandRan, NoteOpenRequested } from './outcomes/harness-tool-outcomes'
import { SearchToolsService } from './search-tools-service'
import { NotePathsShortlistTool } from './note-paths-shortlist-tool'
import { DateToolService } from './date-tool-service'
import { NoteReadToolService } from './note-reading/note-read-tool-service'

export class HarnessToolsService {
  private readonly noteReadToolService: NoteReadToolService

  // eslint-disable-next-line max-params -- Routes eight harness tools, one collaborator each
  constructor(
    private commandRunner: ObsidianCommandRunner,
    private noteReader: NoteReader,
    private commandCatalogue: ObsidianCommandCatalogue,
    private searchEnabledFn: () => boolean,
    private searchToolsService: SearchToolsService,
    private dateToolService: DateToolService,
    // A read of the turn's own note comes from where its writes go, so an
    // anchor the model matches is one the write will find (D1). Null in the
    // tests that exercise a tool having nothing to do with the target.
    private targetNoteWriter: TargetNoteWriter | null = null,
  ) {
    // Assigned here, not as a field initialiser: bun build emits initialisers
    // before parameter properties are set, so one would read noteReader undefined.
    this.noteReadToolService = new NoteReadToolService(noteReader, targetNoteWriter)
  }

  hasSearchEnabled(): boolean {
    return this.searchEnabledFn()
  }

  today(): Today {
    return this.dateToolService.today()
  }

  // The command catalogue is resolved once per call, so the prompt and the tool
  // list a step is sent are built from the same commands.
  buildCapabilities(skills: readonly Skill[]): ModelCapabilities {
    return new ModelCapabilities(this.commandCatalogue.resolve(), this.hasSearchEnabled(), skills)
  }

  // A disabled flow refuses here as well as being absent from the schemas, so
  // the offered tool list is never the only thing keeping it out of reach.
  async execute(call: ToolCall, turn: TurnState): Promise<HarnessToolOutcome> {
    if (call.isRunObsidianCommand()) return this.runObsidianCommand(call)
    if (!this.hasSearchEnabled()) return Refusal.of('searching the vault is turned off in settings')
    if (call.isGlobNotes()) return this.searchToolsService.glob(call, turn)
    if (call.isGrepNotes()) return this.searchToolsService.grep(call, turn)
    if (call.isResolveDate()) return this.dateToolService.resolve(call, turn)
    if (call.isListTags()) return this.searchToolsService.listTags(call)
    if (call.isReadNote()) return this.noteReadToolService.readNotes(call, turn)
    if (call.isOpenNote()) return this.openNote(call, turn)
    return NotePathsShortlistTool.offerPaths(call, turn)
  }

  private async runObsidianCommand(call: ToolCall): Promise<HarnessToolOutcome> {
    const runOutcome = await this.commandRunner.run(call.argument('command_id'))
    if (runOutcome.hasFailed()) return Refusal.of(runOutcome.message)
    const noteOpenedByObsidianCommand = runOutcome.value
    return new ObsidianCommandRan(noteOpenedByObsidianCommand)
  }

  // Refused rather than thrown, in the shape every other tool refuses, so the
  // model reads the reason and searches again (FR2, FR3). The path is returned
  // rather than opened: only the loop moves the session (FR1).
  // The seen-path check precedes the cap, so a path the model never found is
  // told so rather than reported as the cap. The cap itself is spent by the
  // dispatcher once the open is granted: a declined note is not one opened.
  private async openNote(call: ToolCall, turn: TurnState): Promise<HarnessToolOutcome> {
    const path = call.argument('path')
    if (!turn.pathsReturnedByVault.includes(path))
      return Refusal.of(HarnessToolsService.unseenMessage(path))
    if (!turn.notesOpenedCounter.canOpen(path))
      return Refusal.of(NotesOpenedCounter.openCapMessage())
    const contentsOutcome = await this.noteReader.read(path)
    if (contentsOutcome.hasFailed()) return Refusal.of(contentsOutcome.message)
    return new NoteOpenRequested(`opened ${path}`, path)
  }

  private static unseenMessage(path: string): string {
    return `${path} was not returned by a search this session; search for it before opening it`
  }
}
