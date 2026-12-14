// Obsidian bundles moment and exports it; this mock stands in for that export.
export { default as moment } from 'moment'
export * from './obsidian/files'
export * from './obsidian/markdown-view'
export * from './obsidian/plugin'
export * from './obsidian/item-view'
export * from './obsidian/plugin-setting-tab'
export * from './obsidian/modal'
export * from './obsidian/notice'
export * from './obsidian/setting'
export * from './obsidian/metadata-cache'
export * from './obsidian/app'

// What a test reads back, since a registered icon has no other handle.
export const REGISTERED_ICONS = new Map<string, string>()

export function addIcon(iconId: string, svgContent: string): void {
  REGISTERED_ICONS.set(iconId, svgContent)
}
