import { describe, expect, it } from 'vitest'
import { AgentsMdChain } from '../../agents'
import { ProgressLine } from '../progress-line'
import { SilentTurnProgressPublisher } from '../silent-turn-progress-publisher'
import { TurnProgressPublisher } from '../turn-progress-publisher'

describe('SilentTurnProgressPublisher', () => {
  describe('every event', () => {
    it('is accepted without effect', () => {
      const publisher: TurnProgressPublisher = new SilentTurnProgressPublisher()

      const publishAll = () => {
        publisher.publishModelAnswer('It came to 12k.', ['Projects/roof.md'])
        publisher.publishSessionRetargeted('note.md')
        publisher.publishInstructionsResolved(new AgentsMdChain())
        publisher.publishSkillLoaded('journal')
        publisher.publishTurnRetargeted(null)
        publisher.publishRunningLow('two steps left')
        publisher.publishProgressLine(ProgressLine.opened('note.md'))
        publisher.publishSpend(1, 10)
        publisher.publishModelCallStarted()
        publisher.publishModelCallEnded(120)
      }

      expect(publishAll).not.toThrow()
    })
  })
})
