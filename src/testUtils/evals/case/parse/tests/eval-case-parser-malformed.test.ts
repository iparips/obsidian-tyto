import { describe, expect, it } from 'vitest'
import { PATH, TARGET, failureOf, minimal, withGiven, withThen } from './case-documents'

describe('EvalCaseParser', () => {
  describe('parse', () => {
    describe('when the case is malformed', () => {
      it('fails naming the file for YAML that does not parse', () => {
        expect(failureOf('given: [unclosed')).toMatch(/^editing-a-note\/grandma-visit.yaml: yaml:/)
      })

      it('fails naming missing utterances', () => {
        expect(failureOf({ ...minimal(), when: { utterances: null } })).toBe(
          `${PATH}: when.utterances: is required`,
        )
      })

      it('fails naming an utterances entry that is not text', () => {
        expect(failureOf({ ...minimal(), when: { utterances: ['a', 3] } })).toBe(
          `${PATH}: when.utterances.1: must be text`,
        )
      })

      it('fails naming a reply holding another key', () => {
        expect(failureOf(withThen({ conversation: { reply: { sources: 'a.md' } } }))).toBe(
          `${PATH}: then.conversation.reply.sources: is not a known key`,
        )
      })

      it('fails naming a rationale that is blank', () => {
        expect(failureOf({ ...minimal(), rationale: '  \n' })).toBe(`${PATH}: rationale: is blank`)
      })

      it('fails naming a turn_step_budget that is not a number', () => {
        expect(failureOf(withGiven({ turn_step_budget: 'five' }))).toBe(
          `${PATH}: given.turn_step_budget: must be a number`,
        )
      })

      it('fails naming a search_enabled that is not true or false', () => {
        expect(failureOf(withGiven({ search_enabled: 'off' }))).toBe(
          `${PATH}: given.search_enabled: must be true or false`,
        )
      })

      it('fails naming a today that is not a date', () => {
        expect(failureOf(withGiven({ today: '2026-02-30' }))).toBe(
          `${PATH}: given.today: must be a date written YYYY-MM-DD`,
        )
      })

      it('fails naming a pass_rate outside 0 to 1', () => {
        expect(failureOf(withThen({ pass_rate: 1.5, tool_calls: { no_edit: true } }))).toBe(
          `${PATH}: then.pass_rate: must be 0 to 1`,
        )
      })

      it('fails naming editor text with no target', () => {
        expect(failureOf(withGiven({ editor: 'text' }))).toBe(
          `${PATH}: given.editor: needs a given.target`,
        )
      })

      it('fails naming a note expectation giving both equals and contains', () => {
        const document = {
          ...withGiven({ target: TARGET }),
          then: { vault: { note: { equals: 'a', contains: 'b' } } },
        }

        expect(failureOf(document)).toBe(
          `${PATH}: then.vault.note: takes exactly one of equals, contains and under`,
        )
      })

      it('fails naming an unknown tool name', () => {
        expect(failureOf(withThen({ tool_calls: { before: [['load_skill', 'edit_note']] } }))).toBe(
          `${PATH}: then.tool_calls.before.0: edit_note is not a tool`,
        )
      })

      it('fails naming a command with the id daily-notes', () => {
        const commands = [{ id: 'daily-notes', name: 'Daily', opens: 'a.md' }]

        expect(failureOf(withGiven({ commands }))).toBe(
          `${PATH}: given.commands.0.id: daily-notes is declared for every case`,
        )
      })

      it('fails naming an unknown key at any level', () => {
        expect(failureOf(withThen({ tool_calls: { not_caled: ['ask_user'] } }))).toBe(
          `${PATH}: then.tool_calls.not_caled: is not a known key`,
        )
      })

      it('fails for a then naming no section', () => {
        expect(failureOf(withThen({ runs: 3 }))).toBe(
          `${PATH}: then: must name vault, tool_calls, conversation or a turn`,
        )
      })

      it('fails for an empty section', () => {
        expect(failureOf(withThen({ tool_calls: {} }))).toBe(`${PATH}: then.tool_calls: is empty`)
      })

      it('fails naming the group a misplaced field belongs in', () => {
        expect(failureOf(withGiven({ utterances: ['add'] }))).toBe(
          `${PATH}: given.utterances: belongs in when`,
        )
      })
    })
  })
})
