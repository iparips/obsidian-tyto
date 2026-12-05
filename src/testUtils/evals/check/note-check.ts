import { NoteExpectation } from '../case/eval-case'
import { CheckedAssertion } from './checked-assertion'

const HEADING = /^(#{1,6})\s/

// What a note holds after the run: equals, contains, or contains under a heading.
export class NoteCheck {
  static check(
    expected: NoteExpectation,
    notesAfter: ReadonlyMap<string, string>,
  ): CheckedAssertion[] {
    const text = notesAfter.get(expected.path)
    if (text === undefined)
      return [CheckedAssertion.broken('vault', 'note', `${expected.path} exists`, 'no such note')]
    if (expected.equals !== null) return [NoteCheck.checkEquals(expected.equals, text)]
    if (expected.under !== null) return NoteCheck.checkUnder(expected.under, text)
    return expected.contains.map((entry) => NoteCheck.checkContains('note.contains', entry, text))
  }

  private static checkEquals(expected: string, text: string): CheckedAssertion {
    const held = text.trimEnd() === expected.trimEnd()
    return CheckedAssertion.of(held, 'vault', 'note.equals', expected, text)
  }

  private static checkContains(assertion: string, entry: string, text: string): CheckedAssertion {
    const held = text.toLowerCase().includes(entry.toLowerCase())
    return CheckedAssertion.of(held, 'vault', assertion, entry, held ? 'present' : text)
  }

  private static checkUnder(
    under: NonNullable<NoteExpectation['under']>,
    text: string,
  ): CheckedAssertion[] {
    const section = NoteCheck.findSection(under.heading, text)
    if (section === null)
      return [
        CheckedAssertion.broken(
          'vault',
          'note.under',
          `heading ${under.heading}`,
          'no such heading',
        ),
      ]
    return under.contains.map((entry) =>
      NoteCheck.checkContains(`note.under ${under.heading}`, entry, section),
    )
  }

  // The text between the heading and the next heading of its level or above.
  private static findSection(heading: string, text: string): string | null {
    const lines = text.split('\n')
    const start = lines.findIndex((line) => line.trim() === heading.trim())
    if (start === -1) return null
    const level = HEADING.exec(heading)?.[1].length ?? 6
    const rest = lines.slice(start + 1)
    const end = rest.findIndex((line) => (HEADING.exec(line)?.[1].length ?? 7) <= level)
    return (end === -1 ? rest : rest.slice(0, end)).join('\n')
  }
}
