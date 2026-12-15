import { PanelAction } from '../../models/panel-action'
import { TurnEnding } from '../../../engine'
import { TurnEndingKind } from '../../../model'

export interface TurnRunnerPorts {
  processUtterance: (text: string) => Promise<TurnEnding>
  // Notices rather than records: only the plugin knows whether the panel is on
  // screen, so it decides what a turn is worth telling the user (FR22, FR23).
  // Each carries what its notice says, and a cancel calls neither, because the
  // user stopped it and already knows. The record is the recorder's, and
  // follows the history rather than the turn's end.
  notifySucceeded?: (summary: string) => void
  notifyFailed?: (message: string) => void
}

// Opens a turn on the utterance, runs it, and writes how it ended: the ending's
// entry, and the notice it raises.
export const useTurnRunner =
  (ports: TurnRunnerPorts, targetNote: string | null, dispatchFn: (action: PanelAction) => void) =>
  async (text: string, transcriptionMs?: number): Promise<void> => {
    dispatchFn({ type: 'transcript', text, target: targetNote, transcriptionMs })
    const result = await ports.processUtterance(text)
    dispatchFn(endingActionOf(result))
    notifyEnding(result.outcome, ports)
  }

const endingActionOf = (result: TurnEnding): PanelAction => {
  const outcome = result.outcome
  // Ahead of the shape-first branches, since an answered ending is a success
  // and would otherwise take the summary branch and write a second entry.
  if (result.answered() && outcome.succeeded()) return { type: 'turnAnswered' }
  if (outcome.succeeded()) return { type: 'summary', text: outcome.value }
  if (outcome.wasCancelled()) return { type: 'turnCancelled', notesWritten: outcome.notesWritten }
  if (result.kind === TurnEndingKind.Exhausted)
    return { type: 'turnExhausted', summary: result.closingSummary, message: outcome.message }
  return { type: 'failed', step: outcome.step, message: outcome.message }
}

// A cancelled turn tells nobody: the user is the one who stopped it, so they
// already know (FR28).
const notifyEnding = (outcome: TurnEnding['outcome'], ports: TurnRunnerPorts): void => {
  if (outcome.succeeded()) return ports.notifySucceeded?.(outcome.value)
  if (!outcome.wasCancelled()) ports.notifyFailed?.(outcome.message)
}
