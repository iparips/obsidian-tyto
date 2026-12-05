import { describe, expect, it } from 'vitest'
import { ModelAnswer } from '../model-answer'

const RETURNED = new Set(['Journal/11-14-Sat.md', 'Journal/11-15-Sun.md'])

describe('ModelAnswer', () => {
  describe('findUnknownSources', () => {
    it('names only the sources matching no returned path, with or without the .md', () => {
      const answer = new ModelAnswer('a', [
        'Journal/11-14-Sat.md',
        'Journal/11-15-Sun',
        'journal/11-14-Sat.md',
      ])

      expect(answer.findUnknownSources(RETURNED)).toEqual(['journal/11-14-Sat.md'])
    })
  })

  describe('withSourcesAsReturned', () => {
    it('adds the .md to a source lacking only that, and keeps the rest as given', () => {
      const answer = new ModelAnswer('a', ['Journal/11-14-Sat.md', 'Journal/11-15-Sun'])

      expect(answer.withSourcesAsReturned(RETURNED)).toEqual(
        new ModelAnswer('a', ['Journal/11-14-Sat.md', 'Journal/11-15-Sun.md']),
      )
    })
  })
})
