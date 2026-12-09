import { Vault } from 'obsidian'
import { DailyNoteFormat } from './daily-note-format'

const PLUGIN_ID = 'daily-notes'

// Reads the core daily-notes plugin's settings from the files Obsidian writes,
// since the plugin's live options are not in the public API (D1).
export class DailyNoteFormatReader {
  constructor(private vault: Vault) {}

  // Null where the vault dates no notes: the plugin is off or unlisted, or a file is not JSON.
  async read(): Promise<DailyNoteFormat | null> {
    const plugins = await this.readJson('core-plugins.json')
    if (!DailyNoteFormatReader.isDailyNotesOn(plugins)) return null
    const settings = await this.readJson('daily-notes.json')
    if (settings === undefined) return new DailyNoteFormat(DailyNoteFormat.DEFAULT)
    if (settings === null) return null
    return new DailyNoteFormat(DailyNoteFormatReader.getFormat(settings))
  }

  // Undefined for a missing file, null for one that is not JSON.
  private async readJson(name: string): Promise<unknown> {
    let source: string
    try {
      source = await this.vault.adapter.read(`${this.vault.configDir}/${name}`)
    } catch {
      return undefined
    }
    return DailyNoteFormatReader.parse(source)
  }

  private static parse(source: string): unknown {
    try {
      return JSON.parse(source) as unknown
    } catch {
      return null
    }
  }

  // An object of plugin ids to booleans, or the older list of enabled ids.
  private static isDailyNotesOn(plugins: unknown): boolean {
    if (Array.isArray(plugins)) return plugins.includes(PLUGIN_ID)
    return DailyNoteFormatReader.isObject(plugins) && plugins[PLUGIN_ID] === true
  }

  private static getFormat(settings: unknown): string {
    const format = DailyNoteFormatReader.isObject(settings) ? settings.format : undefined
    return typeof format === 'string' && format !== '' ? format : DailyNoteFormat.DEFAULT
  }

  private static isObject(value: unknown): value is Record<string, unknown> {
    return typeof value === 'object' && value !== null
  }
}
