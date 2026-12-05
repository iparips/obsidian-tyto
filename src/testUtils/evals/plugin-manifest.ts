/// <reference types="vite/client" />

// The released version, which heads every transcript the suite writes.
export class PluginManifest {
  static getVersion(): string {
    const manifests = import.meta.glob<{ version: string }>('/manifest.json', {
      import: 'default',
      eager: true,
    })
    return Object.values(manifests)[0]?.version ?? 'unknown'
  }
}
