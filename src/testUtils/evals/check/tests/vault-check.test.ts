import { describe, expect, it } from 'vitest'
import { VaultCheck } from '../vault-check'
import { CheckedAssertion } from '../checked-assertion'
import { anEvalCase } from '../../eval-case-builder'
import { aRunRecord } from '../../run-record-builder'
import { NoteExpectation, VaultExpectations } from '../../case/eval-case'

const TARGET = 'Journal/11-19-Thu.md'
const LIST = 'Shopping list.md'
const BEFORE = new Map([
  [TARGET, '# Today\n\n## Log\n'],
  [LIST, '# List\n'],
])

const aNote = (fields: Partial<NoteExpectation>): NoteExpectation => ({
  path: TARGET,
  equals: null,
  contains: [],
  under: null,
  ...fields,
})

const checkAfter = (
  after: Record<string, string>,
  vault: Partial<VaultExpectations> | null = null,
  createdByCommands: string[] = [],
) =>
  VaultCheck.check(
    anEvalCase({
      target: TARGET,
      expectations: {
        vault: vault ? { note: null, changedOnly: null, ...vault } : null,
        toolCalls: null,
        conversation: null,
        turns: new Map(),
      },
    }),
    aRunRecord({
      notesBefore: BEFORE,
      notesAfter: new Map([...BEFORE, ...Object.entries(after)]),
      createdByCommands,
    }),
  )

const noteAssertions = (assertions: CheckedAssertion[]) =>
  assertions.filter((assertion) => assertion.assertion !== 'changed_only')

describe('VaultCheck', () => {
  describe('note', () => {
    it('holds equals ignoring a trailing newline', () => {
      const [equals] = checkAfter({ [TARGET]: 'new\n' }, { note: aNote({ equals: 'new' }) })

      expect(equals.held).toBe(true)
    })

    it('holds contains as a case-insensitive substring', () => {
      const [contains] = checkAfter(
        { [TARGET]: '- Bring MILK' },
        { note: aNote({ contains: ['bring milk'] }) },
      )

      expect(contains.held).toBe(true)
    })

    it('breaks contains when one entry of a list is absent', () => {
      const assertions = noteAssertions(
        checkAfter({ [TARGET]: 'milk' }, { note: aNote({ contains: ['milk', 'bread'] }) }),
      )

      expect(assertions.map((assertion) => assertion.held)).toEqual([true, false])
    })

    it('holds under for text before the next heading of its level or above', () => {
      const text =
        '## Grandma visit\n### Packing\n- [ ] bring milk\n## Reflection\n- unpack bedroom'
      const assertions = noteAssertions(
        checkAfter(
          { [TARGET]: text },
          {
            note: aNote({
              under: { heading: '## Grandma visit', contains: ['bring milk', 'unpack bedroom'] },
            }),
          },
        ),
      )

      expect(assertions.map((assertion) => assertion.held)).toEqual([true, false])
    })

    it('breaks under naming a heading that is absent', () => {
      const [under] = checkAfter(
        {},
        { note: aNote({ under: { heading: '## Missing', contains: ['x'] } }) },
      )

      expect(under).toEqual(
        CheckedAssertion.broken('vault', 'note.under', 'heading ## Missing', 'no such heading'),
      )
    })

    it('breaks naming the path of a missing note', () => {
      const [note] = checkAfter({}, { note: aNote({ path: 'Gone.md', contains: ['x'] }) })

      expect(note).toEqual(
        CheckedAssertion.broken('vault', 'note', 'Gone.md exists', 'no such note'),
      )
    })
  })

  describe('changed_only', () => {
    it('holds a change to the target alone when the case has no vault section', () => {
      expect(checkAfter({ [TARGET]: 'edited' })).toEqual([
        CheckedAssertion.held(
          'vault',
          'changed_only',
          `only ${TARGET} changed`,
          `changed ${TARGET}`,
        ),
      ])
    })

    it('breaks naming a change outside the target', () => {
      expect(checkAfter({ [LIST]: 'edited' })).toEqual([
        CheckedAssertion.broken(
          'vault',
          'changed_only',
          `only ${TARGET} changed`,
          `changed ${LIST}`,
        ),
      ])
    })

    it('allows a note a command created', () => {
      const [changedOnly] = checkAfter({ 'Journal/11-20-Fri.md': 'new' }, null, [
        'Journal/11-20-Fri.md',
      ])

      expect(changedOnly.held).toBe(true)
    })

    it('breaks on any change when empty', () => {
      const [changedOnly] = checkAfter({ [TARGET]: 'edited' }, { changedOnly: [] })

      expect(changedOnly.held).toBe(false)
    })
  })
})
