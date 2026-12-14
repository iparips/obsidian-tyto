import { useEffect } from 'preact/hooks'
import { PanelAction } from '../../models/panel-action'
import { AnswerReport, RetargetReport, ProgressLineReport } from '../../session-listeners'
import { TurnSpendReport } from '../../models/panel-state'
import { ModelCallPorts } from './useModelCalls'

// What the engine reports as a turn runs. Each is a subscription returning its
// own unsubscribe, so the panel holds none of them.
export interface EngineEventPorts extends ModelCallPorts {
  onObsidianBackgrounded?(listener: () => void): () => void
  // The plugin owns the subscription, so the engine reports a resolved chain
  // without knowing the panel.
  onInstructions?(listener: (text: string) => void): () => void
  // Said once as a turn nears its cap, so a user watching can stop it rather
  // than waiting for it to fail.
  onWarning?(listener: (text: string) => void): () => void
  // Every step the turn takes, collected into one collapsed entry, so a turn
  // that goes nowhere can still be inspected.
  onProgressLine?(listener: (step: ProgressLineReport) => void): () => void
  // What the turn has spent, each time it is charged, so the summary shows the
  // total climbing while the turn is still stoppable (D7).
  onTurnSpent?(listener: (report: TurnSpendReport) => void): () => void
  onAnswer?(listener: (report: AnswerReport) => void): () => void
  // A tool's move sets the open turn's target. The user's own move belongs to
  // no turn and the turn's target says what it used to, so nothing shows it.
  onTargetNoteChanged?(listener: (report: RetargetReport) => void): () => void
}

// Eight subscriptions the panel only forwards to the reducer, wired once. They
// share a shape, so listing them here leaves the component holding the state
// and the markup rather than the plumbing.
export const useEngineEvents = (
  ports: EngineEventPorts,
  dispatchFn: (action: PanelAction) => void,
  endRecordingFn: () => void,
): void => {
  useEffect(() => ports.onObsidianBackgrounded?.(endRecordingFn), [])

  useEffect(() => ports.onInstructions?.((text) => dispatchFn({ type: 'instructions', text })), [])

  useEffect(() => ports.onWarning?.((text) => dispatchFn({ type: 'warned', text })), [])

  useEffect(
    () =>
      ports.onProgressLine?.((step) =>
        dispatchFn({
          type: 'progressLine',
          label: step.label,
          detail: step.detail,
          refused: step.refused,
          note: step.note,
          wroteDirect: step.wroteDirect,
        }),
      ),
    [],
  )

  useEffect(
    () =>
      ports.onTurnSpent?.((report) =>
        dispatchFn({ type: 'turnSpent', used: report.used, budget: report.budget }),
      ),
    [],
  )

  // The start carries no duration and joins nothing: the pending line counts it.
  useEffect(
    () =>
      ports.onModelCall?.((report) => {
        if (report.durationMs === null) return
        dispatchFn({ type: 'modelCallEnded', durationMs: report.durationMs })
      }),
    [],
  )

  useEffect(
    () =>
      ports.onAnswer?.((report) =>
        dispatchFn({ type: 'answer', text: report.text, sources: report.sources }),
      ),
    [],
  )

  useEffect(
    () =>
      ports.onTargetNoteChanged?.((report) => {
        // A session move sets where the next turn starts, which useTargetNote
        // reads off the channel. Only a turn move belongs to the open turn.
        if (!report.movesTurn) return
        dispatchFn({ type: 'targetMoved', path: report.path })
      }),
    [],
  )
}
