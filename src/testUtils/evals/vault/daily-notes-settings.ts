import { format } from 'date-fns'
import { Attempt, Outcomes } from '../../../shared/models/outcome'

// The Moment tokens the sample vault's format uses, and their date-fns spelling.
// Any other token fails, so a changed format fails loudly rather than rendering
// a different path.
const MOMENT_TO_DATE_FNS: Record<string, string> = {
  YYYY: 'yyyy',
  MM: 'MM',
  DD: 'dd',
  ddd: 'EEE',
  WW: 'II',
}
// A literal, a run of one letter, or anything between: Moment tokens repeat one letter.
const FORMAT_PART = /\[[^\]]*\]|([A-Za-z])\1*|[^A-Za-z[]+/g
const LETTERS = /^[A-Za-z]+$/
const OBSIDIAN_DEFAULT_FORMAT = 'YYYY-MM-DD'

interface DailyNotesFile {
  folder?: string
  format?: string
  template?: string
}

// What Obsidian's Daily notes settings say about where today's note lives and
// what it starts as. A key the file leaves out takes Obsidian's default.
export class DailyNotesSettings {
  private constructor(
    private readonly folder: string,
    private readonly parts: readonly string[],
    private readonly template: string | null,
  ) {}

  static parse(source: string): Attempt<DailyNotesSettings> {
    try {
      const file = (source.trim() === '' ? {} : JSON.parse(source)) as DailyNotesFile
      const parts = (file.format || OBSIDIAN_DEFAULT_FORMAT).match(FORMAT_PART) ?? []
      const unknown = parts.find((part) => LETTERS.test(part) && !(part in MOMENT_TO_DATE_FNS))
      // eslint-disable-next-line max-depth -- The token check stays inside the try, which a bad format can throw in
      if (unknown)
        return Outcomes.failure('apply', `daily notes format token ${unknown} is not mapped`)
      return Outcomes.success(
        new DailyNotesSettings(file.folder ?? '', parts, file.template || null),
      )
    } catch (error) {
      return Outcomes.failure('apply', `daily notes settings: ${(error as Error).message}`)
    }
  }

  getNotePathFor(today: Date): string {
    const name = this.parts.map((part) => DailyNotesSettings.render(part, today)).join('')
    return this.folder === '' ? `${name}.md` : `${this.folder}/${name}.md`
  }

  getTemplatePath(): string | null {
    if (this.template === null) return null
    return this.template.endsWith('.md') ? this.template : `${this.template}.md`
  }

  // Only {{title}}: the sample template uses no other variable.
  buildNoteText(templateText: string, noteName: string): string {
    return templateText.replaceAll('{{title}}', noteName)
  }

  private static render(part: string, today: Date): string {
    if (part.startsWith('[')) return part.slice(1, -1)
    const token = MOMENT_TO_DATE_FNS[part]
    return token ? format(today, token) : part
  }
}
