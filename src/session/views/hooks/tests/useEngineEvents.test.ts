import { beforeEach, describe, expect, it, Mock, vi } from 'vitest'
import { act, renderHook } from '@testing-library/preact'
import { useEngineEvents } from '../useEngineEvents'
import { Listeners } from '../../../listeners'
import { ModelCallReport } from '../../../session-listeners'
import { PanelAction } from '../../../models/panel-action'

describe('useEngineEvents', () => {
  let modelCalls: Listeners<ModelCallReport>
  let dispatch: Mock<(action: PanelAction) => void>

  beforeEach(() => {
    modelCalls = new Listeners<ModelCallReport>()
    dispatch = vi.fn()
    renderHook(() =>
      useEngineEvents(
        { onModelCall: (listenerFn) => modelCalls.subscribe(listenerFn) },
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
})
