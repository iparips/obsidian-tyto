import { describe, expect, it } from 'vitest'
import { aProgressPublisher } from '../progress-publisher-builder'

describe('aProgressPublisher', () => {
  describe('with an override for one event', () => {
    it('calls the override for that event', () => {
      const spends: number[] = []
      const publisher = aProgressPublisher({ publishSpend: (used) => spends.push(used) })

      publisher.publishSpend(3, 20)

      expect(spends).toEqual([3])
    })

    it('ignores every other event', () => {
      const publisher = aProgressPublisher({ publishSpend: () => undefined })

      expect(publisher.publishRunningLow('nearly out')).toBeUndefined()
    })
  })
})
