import { describe, expect, it, vi } from 'vitest'
import { App } from 'obsidian'
import { SettingsTabOpener } from '../settings-tab-opener'

describe('SettingsTabOpener', () => {
  describe('open', () => {
    describe('when the app exposes setting', () => {
      it('opens the settings window, then selects the tab with the plugin id', () => {
        const calls: string[] = []
        const setting = {
          open: () => calls.push('open'),
          openTabById: (id: string) => calls.push(`openTabById:${id}`),
        }

        SettingsTabOpener.open({ setting } as unknown as App, 'tyto')

        expect(calls).toEqual(['open', 'openTabById:tyto'])
      })
    })

    describe('when the app has no setting', () => {
      it('does nothing and throws nothing', () => {
        expect(() => SettingsTabOpener.open({} as App, 'tyto')).not.toThrow()
      })
    })

    describe('when setting lacks openTabById', () => {
      it('does nothing and throws nothing', () => {
        const open = vi.fn()

        SettingsTabOpener.open({ setting: { open } } as unknown as App, 'tyto')

        expect(open).not.toHaveBeenCalled()
      })
    })
  })
})
