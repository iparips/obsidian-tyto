import { TurnProgressPublisher } from '../../../engine/turn-progress-publisher'
import { TurnResult } from '../../../engine/turn/ending/turn-result'
import { TurnEndingKind } from '../../../model/history/turn-ending-kind'
import { ChoiceRequest } from '../../../engine/waiting/choice-request'
import { AnswerRequest } from '../../../engine/waiting/answer-request'
import { PanelReducer } from '../../../session/panel-reducer/panel-reducer'
import { PanelAction } from '../../../session/models/panel-action'
import { INITIAL_PANEL_STATE, PanelItem, PanelState } from '../../../session/models/panel-state'
import { PublishedAnswer } from './run-record'
import { SessionListeners } from '../../../session/session-listeners'
import { SessionProgress } from '../../../session/session-progress'
import { TranscriptRepository } from '../../../session/transcript/transcript-repository'

// The panel's half of a transcript: the entries the panel would show for one
// turn, built by the shipped reducer from the channels the panel subscribes to.
export class PanelRecorder {
  private state: PanelState
  private readonly listeners = new SessionListeners()

  constructor(
    utterance: string,
    // Moves with the session, so a later utterance opens its turn where the last left off.
    private target: string | null,
    // The run's own, since a published progress line advances its step range.
    private transcriptRepository: TranscriptRepository,
  ) {
    this.state = PanelReducer.reduce(INITIAL_PANEL_STATE, {
      type: 'transcript',
      text: utterance,
      target,
    })
    this.subscribeAsThePanelDoes()
  }

  // Opens the next turn of the run, as the constructor opens the first.
  recordUtterance(utterance: string): void {
    this.dispatch({ type: 'transcript', text: utterance, target: this.target })
  }

  buildPublisher(): TurnProgressPublisher {
    return new SessionProgress(this.listeners, this.transcriptRepository).publisher()
  }

  recordChoice(request: ChoiceRequest, chosen: string | null): void {
    this.dispatch({
      type: 'choiceRequested',
      candidates: [...request.candidates],
      purpose: request.purpose,
    })
    this.dispatch({ type: 'choiceAnswered', chosen })
  }

  recordQuestion(request: AnswerRequest): void {
    this.dispatch({
      type: 'questionAsked',
      text: request.question,
      suggestions: [...request.suggestions],
    })
    this.dispatch({ type: 'questionAnswered' })
  }

  // How the panel settles a turn once processUtterance returns.
  recordResult(result: TurnResult): void {
    const outcome = result.outcome
    if (result.answered() && outcome.succeeded()) return this.dispatch({ type: 'turnAnswered' })
    if (outcome.succeeded()) return this.dispatch({ type: 'summary', text: outcome.value })
    if (outcome.wasCancelled())
      return this.dispatch({ type: 'turnCancelled', notesWritten: outcome.notesWritten })
    if (result.kind === TurnEndingKind.Exhausted)
      return this.dispatch({
        type: 'turnExhausted',
        summary: result.closingSummary,
        message: outcome.message,
      })
    this.dispatch({ type: 'failed', step: outcome.step, message: outcome.message })
  }

  getItems(): readonly PanelItem[] {
    return this.state.entries
  }

  // An answer sits inside the turn that published it, so the turns are opened.
  getAnswers(): PublishedAnswer[] {
    return this.state.entries
      .flatMap((item) => (item.kind === 'turn' ? item.entries : [item]))
      .flatMap((entry) =>
        entry.kind === 'answer' ? [{ text: entry.text, sources: entry.sources }] : [],
      )
  }

  private subscribeAsThePanelDoes(): void {
    this.listeners.warnings.subscribe((text) => this.dispatch({ type: 'warned', text }))
    this.listeners.steps.subscribe((step) => this.dispatch({ type: 'progressLine', ...step }))
    this.listeners.spends.subscribe((spend) => this.dispatch({ type: 'turnSpent', ...spend }))
    this.listeners.answers.subscribe((answer) => this.dispatch({ type: 'answer', ...answer }))
    this.listeners.retargets.subscribe((report) => {
      this.target = report.path
      if (report.movesTurn) this.dispatch({ type: 'targetMoved', path: report.path })
    })
  }

  private dispatch(action: PanelAction): void {
    this.state = PanelReducer.reduce(this.state, action)
  }
}
