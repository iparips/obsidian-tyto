import { useEffect, useState } from 'preact/hooks'

// Whole seconds since waitKey last changed, null while it is null. Recomputed
// from the start each tick, so a throttled timer jumps rather than undercounts.
export const useWaitSeconds = (
  waitKey: string | null,
  nowMsFn: () => number = () => performance.now(),
): number | null => {
  // Paired with its key, so the render that brings a new key shows no count
  // rather than the last one's until the effect resets it.
  const [counted, setCounted] = useState<[string, number] | null>(null)

  useEffect(() => {
    if (waitKey === null) return
    const startedAtMs = nowMsFn()
    const tick = () => setCounted([waitKey, Math.floor((nowMsFn() - startedAtMs) / 1000)])
    tick()
    const timer = window.setInterval(tick, 1000)
    return () => window.clearInterval(timer)
  }, [waitKey])

  return counted?.[0] === waitKey ? counted[1] : null
}
