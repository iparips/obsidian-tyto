import { describe, expect, it } from 'vitest'
import { UrlState } from '../url-state.mjs'

const data = {
  categories: [{ id: 'complexity' }, { id: 'changes' }],
  windows: [{ name: 'month' }, { name: 'year' }],
}

describe('UrlState', () => {
  describe('read', () => {
    it('reads every choice and the path', () => {
      const search = '?path=src/engine&colourBy=changes&hatchBy=complexity&window=year&scope=all'

      expect(UrlState.read(search, data)).toEqual({
        choices: {
          colourBy: 'changes',
          hatchBy: 'complexity',
          window: 'year',
          scope: 'all',
        },
        path: 'src/engine',
      })
    })

    it('reads hatchBy none as no hatching', () => {
      expect(UrlState.read('?hatchBy=none', data)).toEqual({
        choices: { hatchBy: null },
        path: 'src',
      })
    })

    it('drops values the page does not know', () => {
      const search = '?colourBy=speed&hatchBy=x&window=decade&scope=maybe'

      expect(UrlState.read(search, data)).toEqual({ choices: {}, path: 'src' })
    })
  })

  describe('write', () => {
    it('writes no hatching as none, with slashes in the path left literal', () => {
      const state = {
        selected: 'src/main.ts',
        colourBy: 'complexity',
        hatchBy: null,
        window: 'month',
        scope: 'source',
      }

      expect(UrlState.write(state)).toBe(
        'path=src/main.ts&colourBy=complexity&hatchBy=none&window=month&scope=source',
      )
    })
  })
})
