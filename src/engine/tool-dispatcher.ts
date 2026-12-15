import { ToolCall, OPEN_NOTE } from '../model/providers/models/tool-call'
import { NoteEditTool } from './tools/note-edit-tool'
import { ToolCallOutcome } from './tool-call-outcome'
import { HarnessToolsService } from './tools/harness-tools-service'
import { HarnessToolOutcome } from './tools/outcomes/harness-tool-outcome'
import { HarnessToolOutcomeKind } from './tools/outcomes/harness-tool-outcome-kind'
import { CurrentTurnRepository } from './turn/repositories/current-turn-repository'
import { TurnProgressPublisher } from './turn-progress-publisher'
import { TurnCancellationController } from './turn/turn-cancellation-controller'
import { NoteChoiceService } from './waiting/note-choice-service'
import { NoteOpener } from './note-binding/note-opener'
import { ChoiceRequest } from './waiting/choice-request'
import { ProgressLine } from './progress-line'
import { ToolCallGate } from './tool-call-gate'
import { AnswerFromSearchTool } from './tools/answer-from-search-tool'
import { SkillLoadTool } from './tools/skill-load-tool'
import { TargetNoteMover } from './note-binding/target-note-mover'
import { AskUserTool } from './tools/ask-user-tool'

const CANCELLED_RESULT = 'the user stopped the turn; this call did not run'
// The decline names the next move: a model told only "declined" searches again,
// which is the loop this replaces (FR7).
const DECLINED_RESULT =
  'the user declined every note offered; ask them what they meant rather than searching again'

// One tool call, run and published. The loop owns the conversation; this owns
// what a call does to the note, the session and the panel.
export class ToolDispatcher {
  // eslint-disable-next-line max-params -- Routes each call to the tool that runs it; its parts are injected
  constructor(
    private noteEditTool: NoteEditTool,
    private harnessToolsService: HarnessToolsService,
    private turnProgressPublisher: TurnProgressPublisher,
    private currentTurnRepository: CurrentTurnRepository,
    private cancellationController: TurnCancellationController,
    private noteChoiceService: NoteChoiceService,
    private toolCallGate: ToolCallGate,
    private answerFromSearchTool: AnswerFromSearchTool,
    private skillLoadTool: SkillLoadTool,
    private targetNoteMover: TargetNoteMover,
    private askUserTool: AskUserTool,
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
    const callRefusal = this.toolCallGate.findCallRefusal(call)
    if (callRefusal) return callRefusal
    if (call.isLoadSkill()) return ToolCallOutcome.of(await this.skillLoadTool.load(call))
    // Neither reaches the vault: both only read the call and act, so they are
    // handled here rather than round-tripping through the harness tools.
    if (call.isAskUser()) return this.askUserTool.ask(call)
    if (call.isAnswerFromSearch()) return this.answerFromSearchTool.answer(call)
    const skillsRefusal = this.toolCallGate.findSkillsRefusal(call)
    if (skillsRefusal) return skillsRefusal
    if (call.isHarnessTool()) return this.callHarnessTool(call)
    return this.recordEdit(call, await this.noteEditTool.execute(call))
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

  // ToolCall that a model wants the harness to execute
  private async callHarnessTool(call: ToolCall): Promise<ToolCallOutcome> {
    const outcome = await this.harnessToolsService.execute(call, this.currentTurnRepository)
    this.publishStepSummary(call, outcome)
    this.publishFurtherProgressLines(outcome)
    return this.handleToolResult(outcome)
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

  // Exhaustive over the kinds, so a tool added without a branch here fails to
  // compile rather than falling through and appearing to do nothing.
  private async handleToolResult(harnessToolOutcome: HarnessToolOutcome): Promise<ToolCallOutcome> {
    switch (harnessToolOutcome.kind) {
      case HarnessToolOutcomeKind.Choice:
        return this.chooseNote(harnessToolOutcome.presentChoiceToUser)
      case HarnessToolOutcomeKind.OpenNote:
        return this.openModelChosenNote(harnessToolOutcome.openNoteAtPath)
      case HarnessToolOutcomeKind.ObsidianCommandRan:
        return this.targetNoteMover.followCommand(
          harnessToolOutcome.recordNoteOpenedByObsidianCommand,
        )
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
    const moved = await this.targetNoteMover.moveTo(path)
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
}
