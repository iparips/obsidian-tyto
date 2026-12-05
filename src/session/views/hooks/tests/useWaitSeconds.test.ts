import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { act, renderHook } from '@testing-library/preact'
import { useWaitSeconds } from '../useWaitSeconds'

describe('useWaitSeconds', () => {
  let nowMs: number

  beforeEach(() => {
    vi.useFakeTimers()
    nowMs = 0
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  const renderCount = (waitKey: string | null) =>
    renderHook(({ key }) => useWaitSeconds(key, () => nowMs), { initialProps: { key: waitKey } })

  const waitSeconds = (seconds: number) =>
    act(() => {
      nowMs += seconds * 1000
      vi.advanceTimersByTime(seconds * 1000)
    })

  describe('when there is no key', () => {
    it('returns null', () => {
      const { result } = renderCount(null)

      expect(result.current).toBeNull()
    })
  })

  describe('when a key is held for 12 seconds', () => {
    it('returns 12', () => {
      const { result } = renderCount('call 1')

      waitSeconds(12)

      expect(result.current).toBe(12)
    })
  })

  describe('when the key changes after 20 seconds', () => {
    it('returns 0, then counts from the change', () => {
      const { result, rerender } = renderCount('call 1')
      waitSeconds(20)

      rerender({ key: 'call 2' })
      const atChange = result.current
      waitSeconds(3)

      expect(atChange).toBe(0)
      expect(result.current).toBe(3)
    })
  })
})
