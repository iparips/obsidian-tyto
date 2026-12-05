import { describe, expect, it, vi } from 'vitest'
import { FakeCommandRegistry } from '../fake-command-registry'

describe('FakeCommandRegistry', () => {
  describe('withCommandEffect', () => {
    it('runs the effect once when the command runs', () => {
      const effectFn = vi.fn()
      const registry = new FakeCommandRegistry().withCommandEffect('a:open', 'Open', effectFn)

      registry.executeCommandById('a:open')

      expect(effectFn).toHaveBeenCalledTimes(1)
    })

    it('lists the command like any other', () => {
      const registry = new FakeCommandRegistry().withCommandEffect('a:open', 'Open', vi.fn())

      expect(registry.listCommands()).toEqual([{ id: 'a:open', name: 'Open' }])
    })

    it('does not run the effect when another command runs', () => {
      const effectFn = vi.fn()
      const registry = new FakeCommandRegistry()
        .withCommandEffect('a:open', 'Open', effectFn)
        .withCommand('b:other', 'Other')

      registry.executeCommandById('b:other')

      expect(effectFn).not.toHaveBeenCalled()
    })
  })
})
