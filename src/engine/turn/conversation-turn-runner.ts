import { ToolCall } from '../../model/providers/models/tool-call'
import { TurnCancellationController } from './turn-cancellation-controller'
import { TurnEndingService } from '../turn-ending-service'
import { ModelService } from './model-service'
import { ToolCallExecutor } from './tool-call-executor'
import { TurnProgressPublisher } from '../turn-progress-publisher'
import { CurrentTurnRepository } from './repositories/current-turn-repository'
import { TurnSpend } from './spending/turn-spend'
import { TurnOutcomes } from './ending/turn-outcomes'
import { EndedTurn, TurnStepOutcome, TurnStepOutcomes } from './ending/turn-step-outcome'
import { TranscriptWriter } from '../transcript-writing/transcript-writer'
import { StepCharge } from '../transcript-writing/step-charge'
import { TurnEnding } from './ending/turn-ending'
import { ReplyCorrection } from './ending/reply-correction'

// One turn, from the utterance that opened it to the outcome it returns. Holds
// its collaborators and drives them; what it spends lives in TurnSpend.
export class ConversationTurnRunner {
  // eslint-disable-next-line max-params -- The loop drives seven collaborators and one allowance
  constructor(
    private repository: CurrentTurnRepository,
    private cancellationController: TurnCancellationController,
    private modelService: ModelService,
    private toolCallExecutor: ToolCallExecutor,
    private turnEndingService: TurnEndingService,
    private turnProgressPublisher: TurnProgressPublisher,
    private transcriptRepository: TranscriptWriter,
    // The user's allowance, read per turn so a change in settings reaches the
    // next turn rather than waiting for a reload.
    private maxIterations?: number,
  ) {}

  cancel(): void {
    this.cancellationController.cancel()
  }

  async run(): Promise<TurnEnding> {
    const spend = new TurnSpend(this.maxIterations)
    /* eslint-disable no-restricted-syntax, max-depth -- Steps until the budget is spent or a step ends the turn */
    while (!spend.isExhausted()) {
      const turnStepOutcome = await this.runTurnStep(spend)
      if (turnStepOutcome.turnEnded()) return this.recordEndingAndGetResult(turnStepOutcome)
    }
    /* eslint-enable no-restricted-syntax, max-depth -- end of the loop */
    return this.recordEndingAndGetResult(await this.endExhaustedTurn(spend))
  }

  // After the loop rather than inside it, so the summary request spends nothing.
  private async endExhaustedTurn(spend: TurnSpend): Promise<EndedTurn> {
    if (this.cancellationController.isCancelled())
      return this.turnEndingService.endTurnAsCancelled(this.repository.notesWritten())
    const answer = await this.modelService.askModelWithToolsOff(spend.iterationCounter.budget())
    return this.turnEndingService.endTurnAsExhausted(
      answer,
      spend.iterationCounter.max(),
      this.repository.notesWritten(),
    )
  }

  private recordEndingAndGetResult(endedTurn: EndedTurn): TurnEnding {
    this.transcriptRepository.recordEnding(endedTurn.kind, this.modelService.getHistoryLength())
    this.turnEndingService.recordEnding(endedTurn.kind)
    return TurnEnding.ofEndedTurn(endedTurn)
  }

  private async runTurnStep(spend: TurnSpend): Promise<TurnStepOutcome> {
    if (this.cancellationController.isCancelled())
      return this.turnEndingService.endTurnAsCancelled(this.repository.notesWritten())

    const modelAnswer = await this.modelService.askModel(spend.iterationCounter.budget())

    // Whether an unfinished answer is a cancel or a failure is the ending
    // service's decision, so it comes back named rather than read a second time
    // off the same answer.
    if (!modelAnswer.succeeded())
      return this.turnEndingService.endTurnAsUnfinished(modelAnswer, this.repository.notesWritten())

    if (modelAnswer.value.isText()) return this.endTextReply(modelAnswer.value.content, spend)

    return this.executeToolCalls(modelAnswer.value.calls, spend, modelAnswer.value.content)
  }

  // The answer is read after the stuck check and before the keep-going it
  // replaces. The spend runs either way: the batch is charged for its calls.
  private async executeToolCalls(
    calls: ToolCall[],
    spend: TurnSpend,
    spokenContent: string,
  ): Promise<TurnStepOutcome> {
    const answer = await this.toolCallExecutor.executeToolCalls(
      calls,
      spend.repeatedRefusalCounter,
      spokenContent,
    )

    if (spend.repeatedRefusalCounter.isStuck())
      return TurnOutcomes.stuck(spend.repeatedRefusalCounter)

    this.spendOn(spend, calls.length)

    if (answer) return this.turnEndingService.endTurnWithAnswer(answer)

    return TurnStepOutcomes.keepGoing()
  }

  private spendOn(spend: TurnSpend, calls: number): void {
    spend.iterationCounter.spend(calls)
    this.recordCharge(spend)
    this.turnProgressPublisher.publishSpend(
      spend.iterationCounter.spent(),
      spend.iterationCounter.max(),
    )
    if (spend.iterationCounter.justRanLow())
      this.turnProgressPublisher.publishRunningLow(spend.iterationCounter.warning())
  }

  // Recorded where the charge is drawn rather than read at export, which would
  // give the whole session's total rather than this step's.
  private recordCharge(spend: TurnSpend): void {
    this.transcriptRepository.recordCharge(
      new StepCharge(
        spend.iterationCounter.chargeOfLastSpend(),
        spend.iterationCounter.spent(),
        spend.iterationCounter.max(),
      ),
    )
  }

  // A turn whose search found notes answers through the tool and cites what it
  // names, so a plain reply is sent back once rather than ending the turn. The
  // correction costs an iteration, since it is a step the turn spent.
  private endTextReply(summary: string, spend: TurnSpend): TurnStepOutcome {
    const replyCorrection = ReplyCorrection.onReply(
      summary,
      this.repository.pathsFoundBySearch,
      this.repository.notesWritten(),
    )
    if (!replyCorrection.needsCorrecting() || !spend.answerCorrectionsCounter.canCorrect())
      return this.endTurnWithModelUtterance(summary)
    spend.answerCorrectionsCounter.spend()
    this.modelService.correctAnswer(summary, replyCorrection.message())
    this.spendOn(spend, 1)
    return TurnStepOutcomes.keepGoing()
  }

  private endTurnWithModelUtterance(summary: string): EndedTurn {
    return this.turnEndingService.endTurnWithModelUtterance(
      summary,
      this.repository.targetNote(),
      this.repository.editEnd(),
    )
  }
}
