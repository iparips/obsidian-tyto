import { AskedEntries } from './asked-entries'
import { EndingAction, PanelAction } from '../models/panel-action'
import { PanelState } from '../models/panel-state'

const ENDINGS = {
  summary: true,
  turnExhausted: true,
  failed: true,
  turnAnswered: true,
  turnCancelled: true,
} satisfies Record<EndingAction['type'], true>

type FailedAction = Extract<EndingAction, { type: 'failed' }>

// However a turn ends, it settles the entries it asked the user about first, so
// an ending added later cannot leave a live control behind.
export class TurnEndings {
  static handles(action: PanelAction): action is EndingAction {
    return action.type in ENDINGS
  }

  static reduce(state: PanelState, action: EndingAction): PanelState {
    const ended = AskedEntries.turnEnded(state)
    switch (action.type) {
      case 'summary':
        return ended.withEntry('idle', { kind: 'assistant', text: action.text })
      case 'failed':
        return TurnEndings.withFailedEnding(ended, action)
      case 'turnExhausted':
        return TurnEndings.withExhaustedEnding(ended, action.summary, action.message)
      // The summary case minus the entry: publishing the answer mid-turn left
      // the phase where it was, so the ending is what moves it.
      case 'turnAnswered':
        return ended.withPhase('idle')
      case 'turnCancelled':
        return ended.withEntry('idle', {
          kind: 'cancelled',
          text: TurnEndings.cancelledText(action.notesWritten),
        })
    }
  }

  private static withFailedEnding(ended: PanelState, failure: FailedAction): PanelState {
    return ended.withEntry('idle', {
      kind: 'error',
      step: failure.step,
      text: failure.message,
      retryable: failure.retryable,
      transcriptionMs: failure.transcriptionMs,
    })
  }

  // The summary reads as the model's reply, and the harness line below it as
  // the error it is: the turn was stopped, not finished.
  private static withExhaustedEnding(
    ended: PanelState,
    summary: string | null,
    message: string,
  ): PanelState {
    const summarised =
      summary === null ? ended : ended.withEntry('idle', { kind: 'assistant', text: summary })
    return summarised.withEntry('idle', { kind: 'error', step: 'chat', text: message })
  }

  // Naming the notes is the whole of what a cancel owes the user: nothing is
  // reverted, so the panel says where to look.
  private static cancelledText(notesWritten: readonly string[]): string {
    if (notesWritten.length === 0) return 'Stopped. Nothing was changed.'
    return `Stopped. Already changed: ${notesWritten.join(', ')}`
  }
}
