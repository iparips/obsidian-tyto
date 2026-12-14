import { describe, expect, it, vi } from 'vitest'
import { VaultFiles } from '../vault-files'
import { FakeVault } from '../../testUtils/obsidian/fake-vault'

const PATH = 'Notes/a.md'

describe('VaultFiles.readCached', () => {
  describe('when a file is at the path', () => {
    it('returns its contents', async () => {
      const vault = new FakeVault().withNote(PATH, 'the contents').asVault()

      await expect(VaultFiles.readCached(vault, PATH)).resolves.toBe('the contents')
    })
  })

  describe('when no file is at the path', () => {
    it('returns null', async () => {
      const vault = new FakeVault().asVault()

      await expect(VaultFiles.readCached(vault, PATH)).resolves.toBeNull()
    })
  })

  describe('when the read fails', () => {
    it('returns null', async () => {
      const vault = new FakeVault().withNote(PATH, 'the contents').asVault()
      vi.spyOn(vault, 'cachedRead').mockRejectedValue(new Error('unreadable'))

      await expect(VaultFiles.readCached(vault, PATH)).resolves.toBeNull()
    })
  })
})
