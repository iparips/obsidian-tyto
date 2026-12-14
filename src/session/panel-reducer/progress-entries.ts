import {
  PanelEntry,
  PanelState,
  ProgressLine,
  TurnSpendReport,
  TurnWaitReport,
} from '../models/panel-state'
import { PanelAction, ProgressAction } from '../models/panel-action'

type ProgressEntry = Extract<PanelEntry, { kind: 'progress' }>

const PROGRESS = {
  progressLine: true,
  turnSpent: true,
  modelCallEnded: true,
} satisfies Record<ProgressAction['type'], true>

// What lands on the open turn's progress entry: the lines it did, and the facts
// about the turn as a whole that the block's header names.
export class ProgressEntries {
  static handles(action: PanelAction): action is ProgressAction {
    return action.type in PROGRESS
  }

  static reduce(state: PanelState, action: ProgressAction): PanelState {
    switch (action.type) {
      case 'progressLine':
        return ProgressEntries.withProgressLine(state, {
          label: action.label,
          detail: action.detail,
          refused: action.refused,
          note: action.note,
          wroteDirect: action.wroteDirect,
        })
      case 'turnSpent':
        return ProgressEntries.withSpend(state, { used: action.used, budget: action.budget })
      case 'modelCallEnded':
        return ProgressEntries.withWait(state, action.durationMs)
    }
  }

  // Into the open turn's progress entry wherever it sits, rather than only when
  // it is last: a skill or command entry landing between two lines must not
  // split one turn's record into two lists.
  private static withProgressLine(state: PanelState, line: ProgressLine): PanelState {
    // Spread, so the spend and the wait the entry already holds stay on it.
    return ProgressEntries.withOpenProgress(state, (open) => ({
      ...open,
      lines: [...open.lines, line],
    }))
  }

  // Onto the open turn's progress entry, which is the block the summary heads.
  // A turn charged before it published any line opens the entry, so the spend
  // shows on a step that did its work in one model call and listed nothing.
  private static withSpend(state: PanelState, spend: TurnSpendReport): PanelState {
    return ProgressEntries.withOpenProgress(state, (open) => ({ ...open, spend }))
  }

  // Onto the same entry as the spend, and opened by the first call where no
  // line came before it: a turn that failed on that call still names its wait.
  private static withWait(state: PanelState, durationMs: number): PanelState {
    return ProgressEntries.withOpenProgress(state, (open) => ({
      ...open,
      wait: ProgressEntries.buildWaitWithCall(open.wait, durationMs),
    }))
  }

  private static withOpenProgress(
    state: PanelState,
    changeFn: (entry: ProgressEntry) => ProgressEntry,
  ): PanelState {
    return state.withOpenTurn((turn) => {
      const at = turn.entries.findLastIndex((entry) => entry.kind === 'progress')
      if (at === -1)
        return { ...turn, entries: [...turn.entries, changeFn({ kind: 'progress', lines: [] })] }
      const open = turn.entries[at] as ProgressEntry
      return { ...turn, entries: turn.entries.with(at, changeFn(open)) }
    })
  }

  private static buildWaitWithCall(
    wait: TurnWaitReport | undefined,
    durationMs: number,
  ): TurnWaitReport {
    if (!wait) return { calls: 1, waitedMs: durationMs }
    return { calls: wait.calls + 1, waitedMs: wait.waitedMs + durationMs }
  }
}
