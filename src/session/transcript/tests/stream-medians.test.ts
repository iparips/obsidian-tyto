import { describe, expect, it } from 'vitest'
import { StreamMedians } from '../models/stream-medians'
import { ProviderCall } from '../models/record/provider-call'
import { TokenUsage } from '../../../model/providers/models/token-usage'
import { AnswerArrived, NoAnswerArrived } from '../../../model/providers/models/stream-timing'

const answeredAt = (firstAnswerMs: number, usage: TokenUsage | null = null) =>
  new ProviderCall(5000, usage, new AnswerArrived(0, firstAnswerMs, 1000))

describe('StreamMedians', () => {
  describe('of', () => {
    it('gives the middle first answer of an odd count', () => {
      const medians = StreamMedians.of([answeredAt(1000), answeredAt(4000), answeredAt(2000)])

      expect(medians.firstAnswerMs).toBe(2000)
    })

    it('gives the mean of the middle two of an even count', () => {
      const medians = StreamMedians.of([
        answeredAt(1000),
        answeredAt(2000),
        answeredAt(4000),
        answeredAt(8000),
      ])

      expect(medians.firstAnswerMs).toBe(3000)
    })

    it('leaves out a call that never reached an answer rather than counting it as zero', () => {
      const thinkingOnly = new ProviderCall(5000, null, new NoAnswerArrived(500, 900))

      const medians = StreamMedians.of([thinkingOnly, answeredAt(2000), answeredAt(4000)])

      expect(medians.firstAnswerMs).toBe(3000)
    })

    it('gives the median rate of the calls that have one', () => {
      const medians = StreamMedians.of([
        answeredAt(1000, new TokenUsage(100, 100)),
        answeredAt(1000, new TokenUsage(100, 300)),
        answeredAt(1000),
      ])

      expect(medians.outputTokensPerSecond).toBe(200)
    })

    it('gives both null when there are no calls', () => {
      const medians = StreamMedians.of([])

      expect([medians.firstAnswerMs, medians.outputTokensPerSecond]).toEqual([null, null])
    })
  })

  describe('describeFigures', () => {
    it('phrases both medians when calls reached both', () => {
      const medians = StreamMedians.of([answeredAt(2000, new TokenUsage(100, 150))])

      expect(medians.describeFigures()).toEqual(['first answer 2.0 s median', '150 tok/s median'])
    })

    it('leaves out the first answer when no call answered', () => {
      const thinkingOnly = new ProviderCall(
        5000,
        new TokenUsage(100, 150),
        new NoAnswerArrived(0, 1000),
      )

      expect(StreamMedians.of([thinkingOnly]).describeFigures()).toEqual(['150 tok/s median'])
    })

    it('returns nothing when no call streamed', () => {
      const buffered = new ProviderCall(5000, null)

      expect(StreamMedians.of([buffered]).describeFigures()).toEqual([])
    })
  })
})
