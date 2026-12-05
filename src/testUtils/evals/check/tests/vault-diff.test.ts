import { describe, expect, it } from 'vitest'
import { VaultDiff } from '../vault-diff'

describe('VaultDiff', () => {
  describe('between', () => {
    it('has no changed paths and an empty patch for unchanged maps', () => {
      const diff = VaultDiff.between(new Map([['a.md', 'x']]), new Map([['a.md', 'x']]))

      expect([diff.getChangedPaths(), diff.buildPatch()]).toEqual([[], ''])
    })

    it('lists an edited note and patches its changed lines', () => {
      const diff = VaultDiff.between(new Map([['a.md', 'one\n']]), new Map([['a.md', 'two\n']]))

      expect([diff.getChangedPaths(), diff.buildPatch().includes('-one\n+two')]).toEqual([
        ['a.md'],
        true,
      ])
    })

    it('lists an added and a removed note', () => {
      const diff = VaultDiff.between(new Map([['gone.md', 'x']]), new Map([['new.md', 'y']]))

      expect(diff.getChangedPaths()).toEqual(['gone.md', 'new.md'])
    })
  })
})
