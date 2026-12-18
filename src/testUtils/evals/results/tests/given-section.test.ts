import { describe, expect, it } from 'vitest'
import { GivenSection } from '../given-section'
import { anEvalCase } from '../../eval-case-builder'

describe('GivenSection', () => {
  describe('build', () => {
    it('gives the date, target and open mode of a case setting nothing else', () => {
      expect(GivenSection.build(anEvalCase())).toEqual([
        '- Today: Thursday 2026-11-19',
        '- Target: no note',
        '- Open mode: confirm',
      ])
    })

    it('prints that search is off after the open mode for a case turning it off', () => {
      expect(GivenSection.build(anEvalCase({ searchEnabled: false }))).toEqual([
        '- Today: Thursday 2026-11-19',
        '- Target: no note',
        '- Open mode: confirm',
        '- Search: off',
      ])
    })

    // eslint-disable-next-line tests/max-lines-per-function -- The function's length is the literal it asserts or arranges, kept beside the act it belongs to
    it('adds every command, scripted answer, editor text and overlay note the case sets', () => {
      const evalCase = anEvalCase({
        target: 'Inbox.md',
        commands: [
          { id: 'app:open-inbox', name: 'Open inbox', opens: 'Inbox.md', creates: null },
          { id: 'app:new-log', name: 'New log', opens: 'Log.md', creates: '# Log' },
        ],
        answers: { chooseNote: ['Shopping list.md', null], askUser: ['yes'] },
        editorText: 'unsaved\n',
        overlayNotes: new Map([['Inbox.md', '- [ ] post\n']]),
      })

      expect(GivenSection.build(evalCase)).toEqual([
        '- Today: Thursday 2026-11-19',
        '- Target: Inbox.md',
        '- Open mode: confirm',
        '- Command Open inbox (app:open-inbox) opens Inbox.md',
        '- Command New log (app:new-log) opens, creating if absent, Log.md',
        '- Note choices answered, in order: Shopping list.md, decline',
        '- Questions answered, in order: yes',
        '',
        'Editor text, unsaved:',
        '',
        '```markdown',
        'unsaved',
        '```',
        '',
        'Note Inbox.md:',
        '',
        '```markdown',
        '- [ ] post',
        '```',
      ])
    })
  })
})
