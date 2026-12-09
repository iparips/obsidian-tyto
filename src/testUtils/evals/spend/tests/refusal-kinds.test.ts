import { describe, expect, it } from 'vitest'
import { RefusalKinds } from '../refusal-kinds'
import { SkillDeclarationNotSatisfied } from '../../../../engine/skill-gating/skill-declaration-outcome'
import { NoteOpenedByObsidianCommand } from '../../../../commands/models/note-opened-by-obsidian-command'

const reasonOf = (refusal: SkillDeclarationNotSatisfied) => refusal.refusalOrNull() ?? ''

describe('RefusalKinds', () => {
  describe('getKindOf', () => {
    describe('when the reason is a skills refusal', () => {
      it('sorts a missing applicable_skills as skills', () => {
        const reason = reasonOf(SkillDeclarationNotSatisfied.missingApplicableSkillsInInput())

        expect(RefusalKinds.getKindOf(reason)).toBe('skills')
      })

      it('sorts a skill the vault does not define as skills', () => {
        const reason = reasonOf(
          SkillDeclarationNotSatisfied.requestedSkillsNotDefinedByVault(['gardening'], ['todo']),
        )

        expect(RefusalKinds.getKindOf(reason)).toBe('skills')
      })

      it('sorts a skill not loaded this session as skills', () => {
        const reason = reasonOf(
          SkillDeclarationNotSatisfied.someApplicableSkillsNotInSession(['todo']),
        )

        expect(RefusalKinds.getKindOf(reason)).toBe('skills')
      })
    })

    // The literal edit-engine-model-chosen.test.ts pins.
    it('sorts an open of a note the user did not choose as noteNotChosen', () => {
      const reason =
        'Lists/Todo.md was not chosen by the user this turn; call choose_note with it now, then open it. Do not ask the user in prose'

      expect(RefusalKinds.getKindOf(reason)).toBe('noteNotChosen')
    })

    // The literal conversation-turn-runner-endings.test.ts pins.
    it('sorts a repeated lookup as repeatedLookup', () => {
      const reason =
        'You sent this call already this turn, and nothing has been written since, so ' +
        'it would return what it returned then.'

      expect(RefusalKinds.getKindOf(reason)).toBe('repeatedLookup')
    })

    // The literals edit-engine.test.ts pins.
    describe('when the reason is an anchor refusal', () => {
      it('sorts an anchor not found as anchor', () => {
        const reason = 'anchor "missing" not found in note.md, the note this edit reached'

        expect(RefusalKinds.getKindOf(reason)).toBe('anchor')
      })

      it('sorts an anchor matching several places as anchor', () => {
        const reason = 'anchor "d" matches multiple places in note.md; use a longer anchor'

        expect(RefusalKinds.getKindOf(reason)).toBe('anchor')
      })
    })

    describe('when the reason is anything else', () => {
      it('sorts it as other', () => {
        const reasons = [
          'no tool named "x"; the tools you may call are read_note',
          NoteOpenedByObsidianCommand.openedNothing('daily-notes').descriptionForModel(true),
          'invalid arguments: anchor_text is required',
        ]

        expect(reasons.map((reason) => RefusalKinds.getKindOf(reason))).toEqual([
          'other',
          'other',
          'other',
        ])
      })
    })
  })

  describe('describe', () => {
    it('names each of the five kinds in words', () => {
      const kinds = ['skills', 'noteNotChosen', 'repeatedLookup', 'anchor', 'other'] as const

      expect(kinds.map((kind) => RefusalKinds.describe(kind))).toEqual([
        'skills',
        'note not chosen',
        'repeated lookup',
        'anchor',
        'other',
      ])
    })
  })
})
