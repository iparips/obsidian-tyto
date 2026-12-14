import { describe, expect, it, vi } from 'vitest'
import { TurnEndingKind } from '../../model'
import { Success } from '../../shared/models/outcome'
import { TurnResult } from '../turn/ending/turn-result'
import { UtteranceQueue } from '../utterance-queue'

const ANSWERED = TurnResult.of(TurnEndingKind.Answered, new Success('done'))

describe('UtteranceQueue', () => {
  describe('when the first utterance run rejects', () => {
    const failingFirst = () =>
      vi
        .fn<(text: string) => Promise<TurnResult>>()
        .mockRejectedValueOnce(new Error('offline'))
        .mockResolvedValue(ANSWERED)

    it('rejects that utterance promise', async () => {
      const queue = new UtteranceQueue(failingFirst())

      await expect(queue.enqueue('first')).rejects.toThrow('offline')
    })

    it('still runs the utterance queued behind it', async () => {
      const runFn = failingFirst()
      const queue = new UtteranceQueue(runFn)
      queue.enqueue('first').catch(() => undefined)

      const second = await queue.enqueue('second')

      expect(runFn.mock.calls).toEqual([['first'], ['second']])
      expect(second).toBe(ANSWERED)
    })
  })
})
