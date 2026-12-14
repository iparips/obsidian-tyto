import { ToolCall, OPEN_NOTE } from '../model/providers/models/tool-call'
import { ApplicableSkillsFactory } from './skill-gating/applicable-skills'
import { SkillDeclarationChecker } from './skill-gating/skill-declaration-checker'
import { SkillDeclarationOutcome } from './skill-gating/skill-declaration-outcome'
import { NoteEditTool } from './tools/note-edit-tool'
import { ToolCallOutcome } from './tool-call-outcome'
import { SkillRepository } from '../skills'
import { HarnessToolsService } from './tools/harness-tools-service'
import { HarnessToolOutcome } from './tools/outcomes/harness-tool-outcome'
import { HarnessToolOutcomeKind } from './tools/outcomes/harness-tool-outcome-kind'
import { NoteOpenedByObsidianCommand } from '../commands/models/note-opened-by-obsidian-command'
import { CurrentTurnRepository } from './turn/repositories/current-turn-repository'
import { TargetNoteResolver } from './note-binding/target-note-resolver'
import { SessionRepository } from './session-repository'
import { TurnProgressPublisher } from './turn-progress-publisher'
import { TurnCancellationController } from './turn/turn-cancellation-controller'
import { NoteChoiceService } from './waiting/note-choice-service'
import { NoteOpener } from './note-binding/note-opener'
import { WorkspaceNoteLocator } from './note-binding/workspace-note-locator'
import { UserQuestionService } from './waiting/user-question-service'
import { AnswerRequest } from './waiting/answer-request'
import { ModelAnswer } from './tools/model-answer'
import { ChoiceRequest } from './waiting/choice-request'
import { ProgressLine } from './progress-line'
import { TOOL_SCHEMAS } from './tools/schemas/tool-schemas'
import { RequiredArgumentsChecker } from './argument-checking/required-arguments-checker'

// Long enough to carry any real tool name, short enough that a reasoning
// paragraph sent as one is cut rather than repeated into the history.
const NAME_ECHO_LIMIT = 40

const CANCELLED_RESULT = 'the user stopped the turn; this call did not run'
const SEARCH_OFF_RESULT = 'searching the vault is turned off in settings'
const NO_ANSWER_RESULT = 'the user did not answer; stop and say what you were waiting on'
const MALFORMED_SOURCES_RESULT =
  'sources must be a list of note paths, each its own string: ["a/one.md", "b/two.md"]. ' +
  'Answer again with it in that shape.'
const unknownSourcesResult = (unknown: readonly string[]): string =>
  `no note a search or read returned this session is at ${unknown.join(', ')}. ` +
  'Give every source as the whole path a tool returned, .md included, and answer again.'
// The decline names the next move: a model told only "declined" searches again,
// which is the loop this replaces (FR7).
const DECLINED_RESULT =
  'the user declined every note offered; ask them what they meant rather than searching again'

// One tool call, run and published. The loop owns the conversation; this owns
// what a call does to the note, the session and the panel.
export class ToolDispatcher {
  constructor(
    private sessionRepository: SessionRepository,
    private targetNoteResolver: TargetNoteResolver,
    private skillRepository: SkillRepository,
    private noteEditTool: NoteEditTool,
    private harnessToolsService: HarnessToolsService,
    private turnProgressPublisher: TurnProgressPublisher,
    private currentTurnRepository: CurrentTurnRepository,
    private cancellationController: TurnCancellationController,
    private noteChoiceService: NoteChoiceService,
    private userQuestionService: UserQuestionService,
    // Absent in tests that exercise the guards rather than the opening, and in a
    // vault whose notes a command always opens.
    private noteOpener: NoteOpener | null = null,
  ) {}

  async execute(call: ToolCall): Promise<ToolCallOutcome> {
    // Between calls rather than inside one, so no edit is left half-applied.
    if (this.cancellationController.isCancelled()) return ToolCallOutcome.of(CANCELLED_RESULT)
    // Ahead of every branch below, since a name that is not offered is not a
    // load_skill either. Without it an unknown name fell through to the edit
    // tool and was refused by the parser, which is a second result in the batch
    // for the model to misread as an earlier edit.
    const unknownNameRefusal = this.refuseWhenNameIsNotOffered(call)
    if (unknownNameRefusal) return unknownNameRefusal
    const argumentRefusal = this.refuseWhenRequiredArgumentIsMissingOrMistyped(call)
    if (argumentRefusal) return argumentRefusal
    if (call.isLoadSkill()) return ToolCallOutcome.of(await this.loadSkill(call))
    // Neither reaches the vault: both only read the call and act, so they are
    // handled here rather than round-tripping through the harness tools.
    if (call.isAskUser()) return this.askUser(AnswerRequest.from(call))
    if (call.isAnswerFromSearch()) return this.answerFromSearch(call)
    const skillsRefusal = this.refuseWhenDeclaredSkillsAreNotInSession(call)
    if (skillsRefusal) return skillsRefusal
    if (call.isHarnessTool()) return this.callHarnessTool(call)
    return this.recordEdit(call, await this.noteEditTool.execute(call))
  }

  // Checked against every name the catalogue defines rather than the set this
  // turn offers. A tool a disabled capability withheld is a real tool, and the
  // branches below refuse it by name and reason, which is what keeps the
  // schemas from being the only thing holding a disabled flow out of reach.
  private refuseWhenNameIsNotOffered(call: ToolCall): ToolCallOutcome | null {
    if (ToolDispatcher.definedToolNames().includes(call.name)) return null
    const reason = `no tool named ${ToolDispatcher.quotedName(call.name)}; the tools you may call are ${this.offeredToolNames().join(', ')}`
    this.turnProgressPublisher.publishProgressLine(ProgressLine.refusedByUnnamedTool(reason))
    return ToolCallOutcome.refused(reason)
  }

  // Quoted so the refusal says which call it stopped, and truncated because the
  // name is not always a name: the session that showed this sent a whole
  // paragraph of reasoning as one, and echoing it whole put that blob in the
  // history once per refusal.
  private static quotedName(name: string): string {
    const firstLine = name.split('\n')[0]
    if (firstLine.length <= NAME_ECHO_LIMIT) return `"${firstLine}"`
    return `"${firstLine.slice(0, NAME_ECHO_LIMIT)}..."`
  }

  private static definedToolNames(): string[] {
    return TOOL_SCHEMAS.map((schema) => schema.name)
  }

  // What this turn was actually sent, so the refusal lists the tools the model
  // can act on rather than every name the catalogue defines.
  private offeredToolNames(): string[] {
    return this.harnessToolsService
      .getToolCallSchemas(this.currentTurnRepository.definesSkills())
      .map((schema) => schema.name)
  }

  // A tool run on a missing argument reads it as "undefined" and reports on
  // that, which the model takes as an answer rather than a mistake in its call.
  private refuseWhenRequiredArgumentIsMissingOrMistyped(call: ToolCall): ToolCallOutcome | null {
    const reason = new RequiredArgumentsChecker(this.offeredToolNames()).findRefusalReason(call)
    if (!reason) return null
    this.turnProgressPublisher.publishProgressLine(ProgressLine.refused(call.name, reason))
    return ToolCallOutcome.refused(reason)
  }

  private refuseWhenDeclaredSkillsAreNotInSession(call: ToolCall): ToolCallOutcome | null {
    if (!this.isSkillDeclarationRequired(call)) return null
    const refusal = this.checkDeclaredSkills(call).refusalOrNull()
    return refusal ? this.refuseDeclaration(call, refusal) : null
  }

  private isSkillDeclarationRequired(call: ToolCall): boolean {
    return call.requiresApplicableSkillsAttribute() && this.currentTurnRepository.definesSkills()
  }

  private checkDeclaredSkills(call: ToolCall): SkillDeclarationOutcome {
    const checker = new SkillDeclarationChecker(
      this.currentTurnRepository.skills(),
      this.currentTurnRepository.skillNamesRead(),
    )
    return checker.check(ApplicableSkillsFactory.from(call))
  }

  // Published as a step, since a refusal the panel does not show reads as a
  // turn that stalled for no reason.
  private refuseDeclaration(call: ToolCall, reason: string): ToolCallOutcome {
    this.turnProgressPublisher.publishProgressLine(ProgressLine.refused(call.name, reason))
    return ToolCallOutcome.refused(reason)
  }

  // The edit tools are the ones a stuck turn retries, so the steps list has to
  // show them or a loop of failed anchors reads as a turn doing nothing.
  private recordEdit(call: ToolCall, outcome: ToolCallOutcome): ToolCallOutcome {
    if (outcome.editEndPosition) {
      this.turnProgressPublisher.publishProgressLine(
        ProgressLine.edited(
          outcome.descriptionForUser(),
          this.currentTurnRepository.targetNote()?.path ?? null,
          outcome.wroteThrough === 'vault',
        ),
      )
      return outcome
    }
    this.turnProgressPublisher.publishProgressLine(ProgressLine.refused(call.name, outcome.result))
    return outcome.asRefusal()
  }

  // Published once the body is in hand, so the panel names a skill the turn
  // actually followed rather than one the model asked for and did not get.
  private async loadSkill(call: ToolCall): Promise<string> {
    const name = call.argument('name')
    const skill = this.currentTurnRepository.getSkillNamed(name)
    if (!skill) return `no skill named ${name} in this vault`
    // Its steps are already in this conversation, so a second read sends the
    // whole body again to say what the model was told once.
    if (this.currentTurnRepository.hasLoaded(skill.name))
      return `you already loaded ${skill.name} in this session; follow the steps you were given`
    const body = await this.skillRepository.readBody(skill)
    if (body === null) return `skill ${skill.name} could not be read`
    this.currentTurnRepository.recordSkillLoaded(skill.name)
    this.turnProgressPublisher.publishSkillLoaded(skill.name)
    return body
  }

  // ToolCall that a model wants the harness to execute
  private async callHarnessTool(call: ToolCall): Promise<ToolCallOutcome> {
    const harnessToolOutcome: HarnessToolOutcome = await this.harnessToolsService.execute(
      call,
      this.currentTurnRepository,
    )
    this.publishStepSummary(call, harnessToolOutcome)
    this.publishFurtherProgressLines(harnessToolOutcome)
    return this.handleToolResult(harnessToolOutcome)
  }

  // What the panel shows either way, so the handling below is only about what
  // this dispatcher does next. A refusing tool names its reason but not itself,
  // so the call it came from is attached here rather than at each of the many
  // places that build one.
  private publishStepSummary(call: ToolCall, harnessToolOutcome: HarnessToolOutcome): void {
    const step = harnessToolOutcome.publishStepSummary
    if (!step) return
    this.turnProgressPublisher.publishProgressLine(step.refused ? step.byTool(call.name) : step)
  }

  private publishFurtherProgressLines(harnessToolOutcome: HarnessToolOutcome): void {
    if (harnessToolOutcome.kind !== HarnessToolOutcomeKind.Text) return
    harnessToolOutcome.publishFurtherProgressLines.forEach((line) =>
      this.turnProgressPublisher.publishProgressLine(line),
    )
  }

  // Refused as well as absent from the schemas, so the offered tool list is
  // never the only thing keeping a disabled flow out of reach.
  private answerFromSearch(call: ToolCall): ToolCallOutcome {
    if (!this.harnessToolsService.hasSearchEnabled())
      return ToolCallOutcome.refused(SEARCH_OFF_RESULT)
    if (!call.declaresStringsArgument('sources'))
      return ToolCallOutcome.refused(MALFORMED_SOURCES_RESULT)
    const returnedPaths = this.getPathsTheModelWasShown()
    const modelAnswer = ModelAnswer.from(call)
    const unknown = modelAnswer.findUnknownSources(returnedPaths)
    if (unknown.length > 0) return ToolCallOutcome.refused(unknownSourcesResult(unknown))
    return this.publishModelAnswer(modelAnswer.withSourcesAsReturned(returnedPaths))
  }

  // What a tool returned this session, and the open note, which the model reads
  // every step without a tool returning it.
  private getPathsTheModelWasShown(): ReadonlySet<string> {
    const target = this.sessionRepository.targetNote()
    const returned = this.currentTurnRepository.pathsReturnedByVault.pathsLongestFirst()
    return new Set(target === null ? returned : [...returned, target])
  }

  // The answer reaches the panel and ends the turn it was made in, so the model
  // gets no step in which to restate it. The text rides back on the outcome,
  // which is how the ending gets it without this knowing about the turn.
  private publishModelAnswer(modelAnswer: ModelAnswer): ToolCallOutcome {
    this.turnProgressPublisher.publishModelAnswer(modelAnswer.text, modelAnswer.sources)
    return ToolCallOutcome.answered('the answer reached the panel', modelAnswer.text)
  }

  // Exhaustive over the kinds, so a tool added without a branch here fails to
  // compile rather than falling through and appearing to do nothing.
  private async handleToolResult(harnessToolOutcome: HarnessToolOutcome): Promise<ToolCallOutcome> {
    switch (harnessToolOutcome.kind) {
      case HarnessToolOutcomeKind.Choice:
        return this.chooseNote(harnessToolOutcome.presentChoiceToUser)
      case HarnessToolOutcomeKind.OpenNote:
        return this.openModelChosenNote(harnessToolOutcome.openNoteAtPath)
      case HarnessToolOutcomeKind.ObsidianCommandRan:
        return this.runObsidianCommand(harnessToolOutcome.recordNoteOpenedByObsidianCommand)
      case HarnessToolOutcomeKind.Text:
        return ToolDispatcher.outcomeOf(harnessToolOutcome)
    }
  }

  // A refused tool already published its step, so this only carries the reason
  // out to the loop that counts repeats.
  private static outcomeOf(harnessToolOutcome: HarnessToolOutcome): ToolCallOutcome {
    if (!harnessToolOutcome.publishStepSummary?.refused)
      return ToolCallOutcome.of(harnessToolOutcome.result)
    return ToolCallOutcome.refused(harnessToolOutcome.result)
  }

  // The answer is the tool result, so the model reads it in the same turn
  // rather than the user restating the instruction (FR15, FR16).
  private async askUser(request: AnswerRequest): Promise<ToolCallOutcome> {
    this.turnProgressPublisher.publishProgressLine(ProgressLine.asked(request.question))
    const answer = await this.userQuestionService.answerTo(request)
    return ToolCallOutcome.of(answer === '' ? NO_ANSWER_RESULT : `the user answered: ${answer}`)
  }

  // The pick is the tool result, so the model reads which note it may open
  // rather than inferring one from prose (FR4). A decline is a result too, not
  // an exception (FR6, NFR3).
  private async chooseNote(request: ChoiceRequest): Promise<ToolCallOutcome> {
    const chosen = await this.noteChoiceService.choose(request)
    if (chosen === null) return ToolCallOutcome.of(DECLINED_RESULT)
    return ToolCallOutcome.of(`the user chose ${chosen}; open it with open_note`)
  }

  // A refusal is a tool result, not an exception: the model reads that it was
  // refused and reports what stopped rather than claiming an edit (NFR1).
  private async openModelChosenNote(path: string): Promise<ToolCallOutcome> {
    if (!this.noteChoiceService.holds(path)) return this.refuseUnchosen(path)
    this.currentTurnRepository.recordOpen(path)
    // Opened before the target moves, because retargeting resolves against an
    // editor: a note the user has never had on screen has none until this runs.
    await this.noteOpener?.open(path)
    this.turnProgressPublisher.publishProgressLine(ProgressLine.opened(path))
    const moved = await this.moveSessionTargetNoteTo(path)
    return ToolCallOutcome.of(
      moved ? `opened ${path}` : `opened ${path}, but it is not editable yet`,
    )
  }

  // Published as a step like every other refusal, so a turn stalled on it says
  // why rather than going quiet. Named apart from the seen-path refusal: a path
  // no search returned is a different mistake from one the user has not picked
  // (FR9, FR10).
  private refuseUnchosen(path: string): ToolCallOutcome {
    // Recorded, or the next edit lands on whatever note is still bound: a turn
    // refused here once wrote to the previous turn's note and reported success.
    this.currentTurnRepository.cannotOpen(path)
    const reason = `${path} was not chosen by the user this turn; call choose_note with it now, then open it. Do not ask the user in prose`
    this.turnProgressPublisher.publishProgressLine(ProgressLine.refused(OPEN_NOTE, reason))
    return ToolCallOutcome.refused(reason)
  }

  // A command that opened nothing is refused rather than reported: it reads as a
  // success otherwise, and the counter that stops a loop never sees the repeat.
  private async runObsidianCommand(
    noteOpenedByObsidianCommand: NoteOpenedByObsidianCommand,
  ): Promise<ToolCallOutcome> {
    const result = await this.publishCommandAndUpdateSessionTargetNote(noteOpenedByObsidianCommand)
    if (noteOpenedByObsidianCommand.rebinds()) return ToolCallOutcome.of(result)
    return ToolCallOutcome.refused(result)
  }

  // The step goes up before the target moves, so the list reads in the order
  // things happened: the command ran, then the session followed the note it
  // opened. The model still reads the fuller text, which has to spell out that
  // the binding moved.
  private async publishCommandAndUpdateSessionTargetNote(
    noteOpenedByObsidianCommand: NoteOpenedByObsidianCommand,
  ): Promise<string> {
    this.turnProgressPublisher.publishProgressLine(
      ProgressLine.commandRan(noteOpenedByObsidianCommand.descriptionForUser()),
    )
    const moved = await this.moveTargetNote(noteOpenedByObsidianCommand.openedPath)
    return noteOpenedByObsidianCommand.descriptionForModel(moved)
  }

  // A command that opened nothing leaves the target where it was, which is not
  // a failure to move it.
  private async moveTargetNote(path: string | null): Promise<boolean> {
    if (path === null) return true
    return this.moveSessionTargetNoteTo(path)
  }

  // The target follows the note that opened even when it will not resolve:
  // the note it moved from is the one mobile just detached, so keeping it
  // strands the session on a note no retry can reach. A file that is not
  // markdown binds no note, as one the user opens does.
  private async moveSessionTargetNoteTo(path: string): Promise<boolean> {
    const target = WorkspaceNoteLocator.isMarkdown(path) ? path : null
    this.sessionRepository.bindTo(target)
    this.turnProgressPublisher.publishTurnRetargeted(target)
    // Resolved for the path the tool opened, not the session's: the user moving
    // tabs while this runs rebinds the session, and reading it back would hand
    // the turn an editor showing the note they moved to.
    const maybeNote = await this.targetNoteResolver.resolveOrNothing(path)
    if (maybeNote === null) {
      this.currentTurnRepository.cannotWriteTo(path)
      return false
    }
    this.currentTurnRepository.retargetTo(maybeNote)
    return true
  }
}
