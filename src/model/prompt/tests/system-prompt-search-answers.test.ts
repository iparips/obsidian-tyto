import { describe, expect, it } from 'vitest'
import { withSearch } from '../../../testUtils/model/system-prompt-texts'

describe('the prompt messages', () => {
  describe('when search is enabled', () => {
    describe('the answer rules', () => {
      it('speak to the user as you and to others by name', () => {
        expect(withSearch()).toContain(
          'Speak to the user as you, and to the people in their notes by name',
        )
      })

      it("keep a note's own voice in text written into it", () => {
        expect(withSearch()).toContain(
          'text\nyou write into a note keeps the voice the note is written in.',
        )
      })
    })
  })
})
