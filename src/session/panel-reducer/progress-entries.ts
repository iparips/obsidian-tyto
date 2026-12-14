import {
  PanelEntry,
  PanelState,
  ProgressLine,
  TurnSpendReport,
  TurnWaitReport,
} from '../models/panel-state'

type ProgressEntry = Extract<PanelEntry, { kind: 'progress' }>

// What lands on the open turn's progress entry: the lines it did, and the facts
// about the turn as a whole that the block's header names.
export class ProgressEntries {
  // Into the open turn's progress entry wherever it sits, rather than only when
  // it is last: a skill or command entry landing between two lines must not
  // split one turn's record into two lists.
  static withProgressLine(state: PanelState, line: ProgressLine): PanelState {
    return state.withOpenTurn((turn) => {
      const at = turn.entries.findLastIndex((entry) => entry.kind === 'progress')
      if (at === -1)
        return { ...turn, entries: [...turn.entries, { kind: 'progress', lines: [line] }] }
      // Spread, so the spend and the wait the entry already holds stay on it.
      const open = turn.entries[at] as ProgressEntry
      return {
        ...turn,
        entries: turn.entries.with(at, { ...open, lines: [...open.lines, line] }),
      }
    })
  }

  // Onto the open turn's progress entry, which is the block the summary heads.
  // A turn charged before it published any line opens the entry, so the spend
  // shows on a step that did its work in one model call and listed nothing.
  static withSpend(state: PanelState, spend: TurnSpendReport): PanelState {
    return state.withOpenTurn((turn) => {
      const at = turn.entries.findLastIndex((entry) => entry.kind === 'progress')
      if (at === -1)
        return { ...turn, entries: [...turn.entries, { kind: 'progress', lines: [], spend }] }
      const open = turn.entries[at] as { kind: 'progress'; lines: ProgressLine[] }
      return { ...turn, entries: turn.entries.with(at, { ...open, spend }) }
    })
  }

  // Onto the same entry as the spend, and opened by the first call where no
  // line came before it: a turn that failed on that call still names its wait.
  static withWait(state: PanelState, durationMs: number): PanelState {
    return state.withOpenTurn((turn) => {
      const at = turn.entries.findLastIndex((entry) => entry.kind === 'progress')
      if (at === -1) {
        const wait = ProgressEntries.buildWaitWithCall(undefined, durationMs)
        return { ...turn, entries: [...turn.entries, { kind: 'progress', lines: [], wait }] }
      }
      const open = turn.entries[at] as ProgressEntry
      const wait = ProgressEntries.buildWaitWithCall(open.wait, durationMs)
      return { ...turn, entries: turn.entries.with(at, { ...open, wait }) }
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
