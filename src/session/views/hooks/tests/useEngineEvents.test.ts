import { beforeEach, describe, expect, it, Mock, vi } from 'vitest'
import { act, renderHook } from '@testing-library/preact'
import { useEngineEvents } from '../useEngineEvents'
import { Listeners } from '../../../listeners'
import { ModelCallReport, ProgressLineReport } from '../../../session-listeners'
import { TurnSpendReport } from '../../../models/panel-state'
import { PanelAction } from '../../../models/panel-action'

describe('useEngineEvents', () => {
  let modelCalls: Listeners<ModelCallReport>
  let progressLines: Listeners<ProgressLineReport>
  let spends: Listeners<TurnSpendReport>
  let dispatch: Mock<(action: PanelAction) => void>

  beforeEach(() => {
    modelCalls = new Listeners<ModelCallReport>()
    progressLines = new Listeners<ProgressLineReport>()
    spends = new Listeners<TurnSpendReport>()
    dispatch = vi.fn()
    renderHook(() =>
      useEngineEvents(
        {
          onModelCall: (listenerFn) => modelCalls.subscribe(listenerFn),
          onProgressLine: (listenerFn) => progressLines.subscribe(listenerFn),
          onTurnSpent: (listenerFn) => spends.subscribe(listenerFn),
        },
        dispatch,
        () => undefined,
      ),
    )
  })

  describe('when a provider call reports', () => {
    it('dispatches nothing when a call starts', () => {
      act(() => modelCalls.publish({ inFlight: true, durationMs: null }))

      expect(dispatch).not.toHaveBeenCalled()
    })

    it('dispatches modelCallEnded with its duration when a call ends', () => {
      act(() => modelCalls.publish({ inFlight: false, durationMs: 4200 }))

      expect(dispatch).toHaveBeenCalledExactlyOnceWith({ type: 'modelCallEnded', durationMs: 4200 })
    })
  })

  describe('when a step is published', () => {
    it('dispatches progressLine with the step', () => {
      const step = {
        label: 'Edited',
        detail: 'todo.md',
        refused: false,
        note: 'Lists/todo.md',
        wroteDirect: true,
      }

      act(() => progressLines.publish(step))

      expect(dispatch).toHaveBeenCalledExactlyOnceWith({
        type: 'progressLine',
        label: 'Edited',
        detail: 'todo.md',
        refused: false,
        note: 'Lists/todo.md',
        wroteDirect: true,
      })
    })
  })

  describe('when a spend is published', () => {
    it('dispatches turnSpent with what was used of the budget', () => {
      act(() => spends.publish({ used: 3, budget: 20 }))

      expect(dispatch).toHaveBeenCalledExactlyOnceWith({ type: 'turnSpent', used: 3, budget: 20 })
    })
  })
})
