import { describe, expect, it } from 'vitest'
import { DailyNotesSettings } from '../daily-notes-settings'

const SAMPLE = JSON.stringify({
  folder: '1 - Journal/Weekly',
  format: '[Week-]WW/MM-DD-ddd',
  template: '0 - Meta/Templates/Daily note',
})

const settingsOf = (source: string): DailyNotesSettings => {
  const attempt = DailyNotesSettings.parse(source)
  if (attempt.hasFailed()) throw new Error(attempt.message)
  return attempt.value
}

const failureOf = (source: string): string => {
  const attempt = DailyNotesSettings.parse(source)
  return attempt.hasFailed() ? attempt.message : 'parsed'
}

describe('DailyNotesSettings', () => {
  it('puts 2026-11-19 in the sample vault week folder', () => {
    expect(settingsOf(SAMPLE).getNotePathFor(new Date(2026, 10, 19, 9))).toBe(
      '1 - Journal/Weekly/Week-47/11-19-Thu.md',
    )
  })

  it('takes the ISO week for a Monday after a year boundary', () => {
    expect(settingsOf(SAMPLE).getNotePathFor(new Date(2027, 0, 4, 9))).toBe(
      '1 - Journal/Weekly/Week-01/01-04-Mon.md',
    )
  })

  it('takes Obsidian defaults for an empty file', () => {
    const settings = settingsOf('')

    expect([
      settings.getNotePathFor(new Date(2026, 10, 19, 9)),
      settings.getTemplatePath(),
    ]).toEqual(['2026-11-19.md', null])
  })

  it('answers the template path with its extension', () => {
    expect(settingsOf(SAMPLE).getTemplatePath()).toBe('0 - Meta/Templates/Daily note.md')
  })

  it('fails for a file that is not JSON', () => {
    expect(failureOf('{folder')).toMatch(/^daily notes settings: /)
  })

  it('fails naming a Moment token outside the mapped set', () => {
    expect(failureOf(JSON.stringify({ format: 'YYYY-MMM-DD' }))).toBe(
      'daily notes format token MMM is not mapped',
    )
  })

  it('replaces {{title}} with the note name and leaves other variables as written', () => {
    expect(settingsOf(SAMPLE).buildNoteText('# {{title}}\n{{date}}', '11-19-Thu')).toBe(
      '# 11-19-Thu\n{{date}}',
    )
  })
})
