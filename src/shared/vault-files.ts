import { normalizePath, Vault } from 'obsidian'

// cachedRead rather than read: these files are read for their content and
// never written back, which is the case the cache exists for.
export class VaultFiles {
  // Null for a missing file or a failed read.
  static async readCached(vault: Vault, path: string): Promise<string | null> {
    const file = vault.getFileByPath(normalizePath(path))
    if (!file) return null
    try {
      return await vault.cachedRead(file)
    } catch {
      return null
    }
  }
}
