import { describe, expect, it } from 'vitest'
import { ReplyStopwatch } from '../reply-stopwatch'
import {
  AnswerArrived,
  NoAnswerArrived,
  NoChunkArrived,
} from '../../../model/providers/models/stream-timing'
import { aClock } from '../../../testUtils/builders'

describe('ReplyStopwatch', () => {
  describe('getTiming', () => {
    it('gives NoChunkArrived when nothing was marked', () => {
      expect(new ReplyStopwatch(aClock(0)).getTiming()).toEqual(new NoChunkArrived())
    })

    it('gives NoChunkArrived when only the request was marked', () => {
      const stopwatch = new ReplyStopwatch(aClock(1000))

      stopwatch.markRequestSent()

      expect(stopwatch.getTiming()).toEqual(new NoChunkArrived())
    })

    it('gives NoAnswerArrived from the first chunk to the last when no chunk carried an answer', () => {
      const stopwatch = new ReplyStopwatch(aClock(1000, 1300, 2500))
      stopwatch.markRequestSent()

      stopwatch.markChunkArrived('other')
      stopwatch.markChunkArrived('other')

      expect(stopwatch.getTiming()).toEqual(new NoAnswerArrived(300, 1500))
    })

    it('gives a first answer equal to the first token when the first chunk is an answer', () => {
      const stopwatch = new ReplyStopwatch(aClock(1000, 1400, 4400))
      stopwatch.markRequestSent()

      stopwatch.markChunkArrived('answer')
      stopwatch.markChunkArrived('answer')

      expect(stopwatch.getTiming()).toEqual(new AnswerArrived(400, 400, 3400))
    })

    // The requirements' reasoning model: 6 s of thinking before the first text.
    it('keeps the first answer at the first answer chunk when thinking came first', () => {
      const stopwatch = new ReplyStopwatch(aClock(0, 600, 6000, 6500, 9000))
      stopwatch.markRequestSent()

      stopwatch.markChunkArrived('other')
      stopwatch.markChunkArrived('answer')
      stopwatch.markChunkArrived('answer')
      stopwatch.markChunkArrived('other')

      expect(stopwatch.getTiming()).toEqual(new AnswerArrived(600, 6000, 9000))
    })

    it('measures from the second mark when the request is marked twice, as a retry does', () => {
      const stopwatch = new ReplyStopwatch(aClock(0, 8000, 8500))
      stopwatch.markRequestSent()

      stopwatch.markRequestSent()
      stopwatch.markChunkArrived('answer')

      expect(stopwatch.getTiming()).toEqual(new AnswerArrived(500, 500, 500))
    })
  })
})
