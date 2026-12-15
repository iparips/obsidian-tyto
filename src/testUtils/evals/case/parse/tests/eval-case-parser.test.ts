import { describe, expect, it } from 'vitest'
import { stringify } from 'yaml'
import { EvalCaseParser } from '../eval-case-parser'
import { EvalCase } from '../../eval-case'
import { TurnEndingKind } from '../../../../../model/history/turn-ending-kind'

const PATH = 'editing-a-note/grandma-visit.yaml'
const TARGET = '1 - Journal/Weekly/Week-47/11-19-Thu.md'

const minimal = (): Record<string, unknown> => ({
  test_intent: 'A heading lands in today note',
  rationale: '- Only the target holds the heading',
  given: { today: '2026-11-19' },
  when: { utterances: ['add a heading'] },
  then: { conversation: { ending: 'replied' } },
})

const parsed = (document: Record<string, unknown>, path = PATH): EvalCase => {
  const attempt = EvalCaseParser.parse(path, stringify(document))
  if (attempt.hasFailed()) throw new Error(attempt.message)
  return attempt.value
}

const failureOf = (document: Record<string, unknown> | string): string => {
  const source = typeof document === 'string' ? document : stringify(document)
  const attempt = EvalCaseParser.parse(PATH, source)
  return attempt.hasFailed() ? attempt.message : 'parsed'
}

const withThen = (then: Record<string, unknown>) => ({ ...minimal(), then })
const withGiven = (given: Record<string, unknown>) => ({
  ...minimal(),
  given: { today: '2026-11-19', ...given },
})

describe('EvalCaseParser', () => {
  describe('parse', () => {
    it('parses every field of a complete case', () => {
      const evalCase = parsed({
        test_intent: 'Adds oat milk to the list',
        rationale: '- The list has a Dairy section.\n',
        given: {
          today: '2026-11-19',
          target: TARGET,
          open_mode: 'auto',
          notes: { 'Inbox.md': 'new inbox' },
          editor: 'unsaved text',
          commands: [{ id: 'app:open-inbox', name: 'Open inbox', opens: 'Inbox.md', creates: 'x' }],
          answers: { choose_note: ['Shopping list.md', 'decline'], ask_user: ['yes'] },
          turn_step_budget: 5,
        },
        when: { utterances: ['add oat milk'] },
        then: {
          runs: 10,
          pass_rate: 0.9,
          vault: {
            note: {
              path: 'Shopping list.md',
              under: { heading: '## Dairy', contains: 'oat milk' },
            },
            changed_only: ['Shopping list.md'],
          },
          tool_calls: {
            called: ['load_skill'],
            not_called: ['ask_user'],
            before: [['load_skill', 'edit']],
            one_of: [['glob_notes', 'grep_notes']],
            called_with: [{ tool: 'load_skill', args: { name: 'lists' } }],
            no_edit: false,
            max_turn_steps: 8,
          },
          conversation: { ending: 'answered', answer: { contains: 'milk', sources: ['a.md'] } },
        },
      })

      expect(evalCase).toEqual({
        id: 'grandma-visit',
        group: 'editing-a-note',
        testIntent: 'Adds oat milk to the list',
        rationale: '- The list has a Dairy section.',
        utterances: ['add oat milk'],
        today: new Date(2026, 10, 19, 9),
        target: TARGET,
        overlayNotes: new Map([['Inbox.md', 'new inbox']]),
        editorText: 'unsaved text',
        commands: [{ id: 'app:open-inbox', name: 'Open inbox', opens: 'Inbox.md', creates: 'x' }],
        answers: { chooseNote: ['Shopping list.md', null], askUser: ['yes'] },
        expectations: {
          vault: {
            note: {
              path: 'Shopping list.md',
              equals: null,
              contains: [],
              under: { heading: '## Dairy', contains: ['oat milk'] },
            },
            changedOnly: ['Shopping list.md'],
          },
          toolCalls: {
            called: ['load_skill'],
            notCalled: ['ask_user'],
            before: [['load_skill', 'edit']],
            oneOf: [['glob_notes', 'grep_notes']],
            calledWith: [{ tool: 'load_skill', args: { name: 'lists' } }],
            noEdit: false,
            maxTurnSteps: 8,
          },
          conversation: {
            ending: TurnEndingKind.Answered,
            answer: { contains: ['milk'], sources: ['a.md'] },
            reply: null,
          },
          turns: new Map(),
        },
        runs: 10,
        passRate: 0.9,
        openMode: 'auto',
        turnStepBudget: 5,
      })
    })

    it('takes every default for a case giving only the required fields', () => {
      const evalCase = parsed(minimal())

      expect([
        evalCase.runs,
        evalCase.passRate,
        evalCase.openMode,
        evalCase.target,
        evalCase.turnStepBudget,
      ]).toEqual([5, 0.8, 'confirm', null, null])
      expect(evalCase.expectations).toEqual({
        vault: null,
        toolCalls: null,
        conversation: { ending: TurnEndingKind.Replied, answer: null, reply: null },
        turns: new Map(),
      })
    })

    it('defaults a note expectation path to the target', () => {
      const evalCase = parsed({
        ...withGiven({ target: TARGET }),
        then: { vault: { note: { contains: 'milk' } } },
      })

      expect(evalCase.expectations.vault?.note?.path).toBe(TARGET)
    })

    it('reads an empty changed_only as nothing may change', () => {
      expect(parsed(withThen({ vault: { changed_only: [] } })).expectations.vault).toEqual({
        note: null,
        changedOnly: [],
      })
    })

    it('accepts edit in a tool list as the four writing tools', () => {
      const evalCase = parsed(withThen({ tool_calls: { not_called: ['edit'] } }))

      expect(evalCase.expectations.toolCalls?.notCalled).toEqual(['edit'])
    })

    it('reads contains given as one string as a list of one', () => {
      const evalCase = parsed({
        ...withGiven({ target: TARGET }),
        then: { vault: { note: { contains: 'milk' } } },
      })

      expect(evalCase.expectations.vault?.note?.contains).toEqual(['milk'])
    })

    it('reads reply.contains as a list', () => {
      const evalCase = parsed(withThen({ conversation: { reply: { contains: 'evening' } } }))

      expect(evalCase.expectations.conversation?.reply).toEqual({ contains: ['evening'] })
    })

    describe('when the case gives several utterances', () => {
      const severalUtterances = (then: Record<string, unknown>) => ({
        ...minimal(),
        when: { utterances: ['what was hard', 'tell me more'] },
        then,
      })

      it('reads the utterances in order', () => {
        const evalCase = parsed(severalUtterances({ 'turn 2': { tool_calls: { no_edit: true } } }))

        expect(evalCase.utterances).toEqual(['what was hard', 'tell me more'])
      })

      it('reads turn 2 checks against turn 2', () => {
        const evalCase = parsed(
          severalUtterances({ 'turn 2': { conversation: { reply: { contains: 'evening' } } } }),
        )

        expect(evalCase.expectations.turns).toEqual(
          new Map([
            [
              2,
              {
                toolCalls: null,
                conversation: { ending: null, answer: null, reply: { contains: ['evening'] } },
              },
            ],
          ]),
        )
      })

      it('fails naming turn 3 in a two-utterance case as not a known key', () => {
        expect(failureOf(severalUtterances({ 'turn 3': { tool_calls: { no_edit: true } } }))).toBe(
          `${PATH}: then.turn 3: is not a known key`,
        )
      })

      it('fails naming the turn N form for a top-level conversation', () => {
        expect(failureOf(severalUtterances({ conversation: { ending: 'replied' } }))).toBe(
          `${PATH}: then.conversation: must sit under turn N with several utterances`,
        )
      })

      it('fails naming a key in a turn outside tool_calls and conversation', () => {
        expect(failureOf(severalUtterances({ 'turn 1': { runs: 3 } }))).toBe(
          `${PATH}: then.turn 1.runs: belongs in then`,
        )
      })

      it('fails for a turn section left empty', () => {
        expect(failureOf(severalUtterances({ 'turn 1': {} }))).toBe(
          `${PATH}: then.turn 1: is empty`,
        )
      })
    })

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

  describe('parseAll', () => {
    it('fails naming both paths for two cases with one id in different groups', () => {
      const source = stringify(minimal())
      const attempt = EvalCaseParser.parseAll(
        new Map([
          ['a/same.yaml', source],
          ['b/same.yaml', source],
        ]),
      )

      expect(attempt.hasFailed() && attempt.message).toBe(
        'a/same.yaml and b/same.yaml: both have the id same',
      )
    })

    it("fails with the malformed file's message when a set holds one after a valid one", () => {
      const attempt = EvalCaseParser.parseAll(
        new Map([
          ['a/valid.yaml', stringify(minimal())],
          ['b/broken.yaml', 'given: [unclosed'],
        ]),
      )

      expect(attempt.hasFailed() && attempt.message).toMatch(/^b\/broken.yaml: yaml:/)
    })
  })
})
