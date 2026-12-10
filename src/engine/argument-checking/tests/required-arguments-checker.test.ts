import { describe, expect, it } from 'vitest'
import { RequiredArgumentsChecker } from '../required-arguments-checker'
import { aToolCall } from '../../../testUtils/builders'
import { ToolCall } from '../../../model/providers/models/tool-call'

const OFFERED = ['grep_notes', 'choose_note', 'answer_from_search', 'list_tags']

const reasonFor = (name: string, args: Record<string, unknown>): string | null =>
  new RequiredArgumentsChecker(OFFERED).findRefusalReason(aToolCall(name, args))

describe('RequiredArgumentsChecker', () => {
  describe('findRefusalReason', () => {
    describe('when the tool is not offered this turn', () => {
      it('returns null for a grep_notes with no pattern', () => {
        const checker = new RequiredArgumentsChecker(['list_tags'])

        expect(checker.findRefusalReason(aToolCall('grep_notes', {}))).toBeNull()
      })
    })

    describe('when the tool is offered', () => {
      describe('and every required argument is present and typed', () => {
        it('returns null for a grep_notes with a pattern', () => {
          expect(reasonFor('grep_notes', { pattern: 'jon' })).toBeNull()
        })

        it('returns null for an answer_from_search whose sources is one string, since lists are checked for presence only', () => {
          expect(
            reasonFor('answer_from_search', { answer: 'Tuesday', sources: 'a.md, b.md' }),
          ).toBeNull()
        })
      })

      describe('and its arguments could not be read', () => {
        it('says the arguments were not a JSON object, rather than naming a missing argument', () => {
          const call = new ToolCall('call-1', 'grep_notes', {}, true)

          expect(new RequiredArgumentsChecker(OFFERED).findRefusalReason(call)).toBe(
            'grep_notes was not run: its arguments were not a valid JSON object, so none could be read. It may have been cut off or have an unescaped quote. Send it again as one JSON object.',
          )
        })

        it('refuses a tool with no required arguments too, since an optional one may be lost', () => {
          const call = new ToolCall('call-1', 'list_tags', {}, true)

          expect(new RequiredArgumentsChecker(OFFERED).findRefusalReason(call)).not.toBeNull()
        })
      })

      describe('and a required argument is missing', () => {
        it('names grep_notes and pattern for a grep with paths and no pattern', () => {
          expect(reasonFor('grep_notes', { paths: ['a.md'] })).toBe(
            'grep_notes was not run: pattern is missing. Send it again with every required argument.',
          )
        })

        it('names paths and purpose, in schema order, for a choose_note with neither', () => {
          expect(reasonFor('choose_note', {})).toBe(
            'choose_note was not run: paths is missing; purpose is missing. Send it again with every required argument.',
          )
        })

        it('reads a null pattern as missing', () => {
          expect(reasonFor('grep_notes', { pattern: null })).toBe(
            'grep_notes was not run: pattern is missing. Send it again with every required argument.',
          )
        })
      })

      describe('and a required argument has the wrong type', () => {
        it('names pattern, string and number for a pattern sent as 3', () => {
          expect(reasonFor('grep_notes', { pattern: 3 })).toBe(
            'grep_notes was not run: pattern must be a string, not a number. Send it again with every required argument.',
          )
        })

        it('names a list sent where a string is required', () => {
          expect(reasonFor('grep_notes', { pattern: ['jon'] })).toBe(
            'grep_notes was not run: pattern must be a string, not a list. Send it again with every required argument.',
          )
        })

        it('names an object sent where a string is required', () => {
          expect(reasonFor('grep_notes', { pattern: { text: 'jon' } })).toBe(
            'grep_notes was not run: pattern must be a string, not an object. Send it again with every required argument.',
          )
        })

        it('reports a missing and a mistyped argument in one reason', () => {
          expect(reasonFor('choose_note', { purpose: 3 })).toBe(
            'choose_note was not run: paths is missing; purpose must be a string, not a number. Send it again with every required argument.',
          )
        })
      })

      describe('and the tool requires nothing', () => {
        it('returns null for a list_tags with no arguments', () => {
          expect(reasonFor('list_tags', {})).toBeNull()
        })
      })

      describe('and the same incomplete call is sent with different optional arguments', () => {
        it('returns the same reason both times', () => {
          const first = reasonFor('grep_notes', { paths: ['a.md'] })

          const second = reasonFor('grep_notes', { paths: ['b.md'], paths_only: true })

          expect(second).toBe(first)
        })
      })
    })
  })
})
