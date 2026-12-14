import { beforeEach, describe, expect, it } from 'vitest'
import { act, renderHook } from '@testing-library/preact'
import { useModelCalls } from '../useModelCalls'
import { Listeners } from '../../../listeners'
import { ModelCallReport } from '../../../session-listeners'

describe('useModelCalls', () => {
  let modelCalls: Listeners<ModelCallReport>

  beforeEach(() => {
    modelCalls = new Listeners<ModelCallReport>()
  })

  const renderSeen = () =>
    renderHook(() =>
      useModelCalls({ onModelCall: (listenerFn) => modelCalls.subscribe(listenerFn) }),
    )

  const report = (inFlight: boolean) =>
    act(() => modelCalls.publish({ inFlight, durationMs: inFlight ? null : 1000 }))

  describe('before any report', () => {
    it('holds no call in flight and none started', () => {
      const { result } = renderSeen()

      expect(result.current).toEqual({ started: 0, inFlight: false })
    })
  })

  describe('when a call starts', () => {
    it('holds it in flight as call 1', () => {
      const { result } = renderSeen()

      report(true)

      expect(result.current).toEqual({ started: 1, inFlight: true })
    })
  })

  describe('when the call ends', () => {
    it('holds no call in flight, still call 1', () => {
      const { result } = renderSeen()
      report(true)

      report(false)

      expect(result.current).toEqual({ started: 1, inFlight: false })
    })
  })

  describe('when a second call starts', () => {
    it('holds it in flight as call 2', () => {
      const { result } = renderSeen()
      report(true)
      report(false)

      report(true)

      expect(result.current).toEqual({ started: 2, inFlight: true })
    })
  })
})
