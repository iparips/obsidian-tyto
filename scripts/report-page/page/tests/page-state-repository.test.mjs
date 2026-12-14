import { describe, expect, it } from 'vitest'
import { PageStateRepository } from '../page-state-repository.mjs'

describe('PageStateRepository', () => {
  it('merges the change and keeps the rest on update', () => {
    const repository = new PageStateRepository({ colourBy: 'eslint', zoom: 'src' })

    repository.update({ zoom: 'src/engine' })

    expect(repository.get()).toEqual({ colourBy: 'eslint', zoom: 'src/engine' })
  })

  it('tells every subscriber each update with the new state', () => {
    const repository = new PageStateRepository({ zoom: 'src' })
    const heard = []
    repository.subscribe((state) => heard.push(['first', state.zoom]))
    repository.subscribe((state) => heard.push(['second', state.zoom]))

    repository.update({ zoom: 'src/a' })
    repository.update({ zoom: 'src/b' })

    expect(heard).toEqual([
      ['first', 'src/a'],
      ['second', 'src/a'],
      ['first', 'src/b'],
      ['second', 'src/b'],
    ])
  })
  describe('toggleExpanded', () => {
    it('closes an open folder', () => {
      const repository = new PageStateRepository({ expanded: new Set(['src', 'src/a']) })

      repository.toggleExpanded('src/a')

      expect(repository.get().expanded).toEqual(new Set(['src']))
    })

    it('opens a closed folder', () => {
      const repository = new PageStateRepository({ expanded: new Set(['src']) })

      repository.toggleExpanded('src/a')

      expect(repository.get().expanded).toEqual(new Set(['src', 'src/a']))
    })
  })

  describe('select', () => {
    const anyState = () => ({ selected: 'src', zoom: 'src', expanded: new Set(['src']) })

    it('selects and zooms into a folder, opening it and its ancestors', () => {
      const repository = new PageStateRepository(anyState())

      repository.select('src/engine/turn', true)

      expect(repository.get()).toEqual({
        selected: 'src/engine/turn',
        zoom: 'src/engine/turn',
        expanded: new Set(['src', 'src/engine', 'src/engine/turn']),
      })
    })

    it('selects a file and opens its ancestors, leaving zoom', () => {
      const repository = new PageStateRepository(anyState())

      repository.select('src/engine/one.ts', false)

      expect(repository.get()).toEqual({
        selected: 'src/engine/one.ts',
        zoom: 'src',
        expanded: new Set(['src', 'src/engine']),
      })
    })
  })
})
