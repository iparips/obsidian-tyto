import { describe, expect, it } from 'vitest'
import { Asker } from '../asker'

describe('Asker', () => {
  describe('when the panel has unsubscribed', () => {
    it('answers with the fallback', async () => {
      const asker = new Asker<string, string>('no answer')
      const unsubscribe = asker.subscribe(() => Promise.resolve('from the panel'))

      unsubscribe()

      expect(await asker.ask('which note?')).toBe('no answer')
    })
  })
})
