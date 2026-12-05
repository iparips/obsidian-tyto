import { EngineAskers } from '../../../wiring/engine-factory'
import { NoteChoiceService } from '../../../engine/waiting/note-choice-service'
import { UserQuestionService } from '../../../engine/waiting/user-question-service'
import { ChoiceRequest } from '../../../engine/waiting/choice-request'
import { AnswerRequest } from '../../../engine/waiting/answer-request'
import { OpenMode } from '../../../settings/settings'
import { ScriptedAnswerLists } from '../case/eval-case'
import { PanelRecorder } from './panel-recorder'

// The user, played from the case: each choice and question is answered from
// the next scripted entry, so a turn that asks runs unattended (FR8).
export class ScriptedAnswerer {
  private readonly choices: (string | null)[]
  private readonly answers: string[]
  private readonly unscripted: string[] = []

  constructor(
    lists: ScriptedAnswerLists,
    private mode: OpenMode,
    private panel: PanelRecorder,
  ) {
    this.choices = [...lists.chooseNote]
    this.answers = [...lists.askUser]
  }

  // The open-mode choice TurnAskersService makes, so auto mode resolves a
  // single candidate without asking.
  buildAskers(): EngineAskers {
    const askFn = (request: ChoiceRequest) => this.answerChoice(request)
    return {
      noteChoiceService: (cancellation, chosen) =>
        this.mode === 'auto'
          ? NoteChoiceService.singleMatch(askFn, cancellation, chosen)
          : NoteChoiceService.of(askFn, cancellation, chosen),
      userQuestionService: (cancellation) =>
        UserQuestionService.of((request) => this.answerQuestion(request), cancellation),
    }
  }

  // Each question the case had no answer left for. A run with any fails (FR8).
  getUnscriptedAsks(): readonly string[] {
    return this.unscripted
  }

  private answerChoice(request: ChoiceRequest): Promise<string | null> {
    if (this.choices.length === 0) {
      this.unscripted.push(`choose_note: ${request.purpose} (${request.candidates.join(', ')})`)
      return Promise.resolve(null)
    }
    const chosen = this.choices.shift() ?? null
    this.panel.recordChoice(request, chosen)
    return Promise.resolve(chosen)
  }

  private answerQuestion(request: AnswerRequest): Promise<string> {
    const answer = this.answers.shift()
    if (answer === undefined) this.unscripted.push(`ask_user: ${request.question}`)
    this.panel.recordQuestion(request)
    return Promise.resolve(answer ?? '')
  }
}
