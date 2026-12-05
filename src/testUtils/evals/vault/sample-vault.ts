/// <reference types="vite/client" />
import { parse } from 'yaml'
import { Attempt, Outcomes } from '../../../shared/models/outcome'
import { EvalCase } from '../case/eval-case'
import { DailyNotesSettings } from './daily-notes-settings'

const VAULT_PREFIX = /^.*evals\/vault\//
const DAILY_NOTES_FILE = '.obsidian/daily-notes.json'
const MODIFIED_FILE = '/evals/modified.yaml'

export interface SampleNote {
  content: string
  mtime: number
}

// The invented vault every case runs against, held as a snapshot: each run
// copies it, so no run sees another's edits.
export class SampleVault {
  private constructor(
    private readonly notes: ReadonlyMap<string, SampleNote>,
    private readonly dailyNotes: DailyNotesSettings,
  ) {}

  // evals/vault, .obsidian/daily-notes.json included, and evals/modified.yaml.
  static load(): Attempt<SampleVault> {
    const files = import.meta.glob<string>(
      ['/evals/vault/**/*.md', '/evals/vault/.obsidian/daily-notes.json', '/evals/modified.yaml'],
      { query: '?raw', import: 'default', eager: true },
    )
    const { [MODIFIED_FILE]: modified, ...vault } = files
    return SampleVault.fromFiles(vault, modified ?? '')
  }

  static fromFiles(files: Record<string, string>, modifiedSource: string): Attempt<SampleVault> {
    const byPath = new Map(
      Object.entries(files).map(([path, text]) => [path.replace(VAULT_PREFIX, ''), text]),
    )
    const settings = DailyNotesSettings.parse(byPath.get(DAILY_NOTES_FILE) ?? '')
    if (settings.hasFailed()) return Outcomes.failure('apply', settings.message)
    byPath.delete(DAILY_NOTES_FILE)
    const modified = SampleVault.parseModified(modifiedSource)
    const mismatch = SampleVault.findMismatches([...byPath.keys()], modified)
    if (mismatch) return Outcomes.failure('apply', mismatch)
    const notes = new Map(
      [...byPath].map(([path, content]) => [
        path,
        { content, mtime: modified.get(path) as number },
      ]),
    )
    return Outcomes.success(new SampleVault(notes, settings.value))
  }

  // Each note's modification time, since git keeps none.
  private static parseModified(source: string): Map<string, number> {
    const entries = Object.entries((parse(source) ?? {}) as Record<string, string>)
    return new Map(entries.map(([path, written]) => [path, new Date(written).getTime()]))
  }

  private static findMismatches(
    paths: readonly string[],
    modified: ReadonlyMap<string, number>,
  ): string | null {
    const unlisted = paths.filter((path) => !modified.has(path))
    const missing = [...modified.keys()].filter((path) => !paths.includes(path))
    const problems = [
      ...unlisted.map((path) => `${path} has no modified time`),
      ...missing.map((path) => `${path} is listed in modified.yaml but is not in the vault`),
    ]
    return problems.length > 0 ? problems.join('; ') : null
  }

  // A copy per call, with each overlay note added or replaced at the case's instant.
  getNotesFor(evalCase: EvalCase): ReadonlyMap<string, SampleNote> {
    const notes = new Map(this.notes)
    evalCase.overlayNotes.forEach((content, path) =>
      notes.set(path, { content, mtime: evalCase.today.getTime() }),
    )
    return notes
  }

  getDailyNotesSettings(): DailyNotesSettings {
    return this.dailyNotes
  }
}
