import { describe, expect, it } from 'vitest'
import { ProviderCall } from '../provider-call'
import { TokenUsage } from '../../../../../model/providers/models/token-usage'
import {
  AnswerArrived,
  NoAnswerArrived,
  NoChunkArrived,
} from '../../../../../model/providers/models/stream-timing'

describe('ProviderCall', () => {
  describe('when the call reached an answer with usage', () => {
    const call = new ProviderCall(
      3400,
      new TokenUsage(5200, 440),
      new AnswerArrived(400, 1200, 3400),
    )

    it('gives the first answer', () => {
      expect(call.getFirstAnswerMs()).toBe(1200)
    })

    it('gives completion tokens per second from the first token to the last chunk', () => {
      expect(call.getOutputTokensPerSecond()).toBeCloseTo(146.67, 2)
    })
  })

  describe('when no chunk carried an answer', () => {
    const call = new ProviderCall(3400, new TokenUsage(5200, 300), new NoAnswerArrived(400, 3400))

    it('gives no first answer', () => {
      expect(call.getFirstAnswerMs()).toBeNull()
    })

    it('still gives a rate, since thinking tokens were written', () => {
      expect(call.getOutputTokensPerSecond()).toBe(100)
    })
  })

  describe('when a cancel left an answer but no usage', () => {
    it('gives no rate', () => {
      const call = new ProviderCall(5000, null, new AnswerArrived(2000, 2000, 2000))

      expect(call.getOutputTokensPerSecond()).toBeNull()
    })
  })

  describe('when no chunk arrived', () => {
    it('gives no rate even with usage', () => {
      const call = new ProviderCall(3400, new TokenUsage(5200, 440), new NoChunkArrived())

      expect(call.getOutputTokensPerSecond()).toBeNull()
    })
  })

  describe('when every chunk arrived at once, as a buffered body gives', () => {
    it('gives no rate rather than infinity', () => {
      const call = new ProviderCall(
        3400,
        new TokenUsage(5200, 440),
        new AnswerArrived(3400, 3400, 3400),
      )

      expect(call.getOutputTokensPerSecond()).toBeNull()
    })
  })
})
