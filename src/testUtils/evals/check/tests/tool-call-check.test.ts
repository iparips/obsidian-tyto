import { describe, expect, it } from 'vitest'
import { ToolCallCheck } from '../tool-call-check'
import { CheckedAssertion } from '../checked-assertion'
import { ToolCallExpectations } from '../../case/eval-case'
import { aRecordedCall, aTurnRecord } from '../../run-record-builder'
import { RecordedToolCall } from '../../run/run-record'

const expecting = (fields: Partial<ToolCallExpectations>): ToolCallExpectations => ({
  called: [],
  notCalled: [],
  before: [],
  oneOf: [],
  calledWith: [],
  noEdit: false,
  maxTurnSteps: null,
  ...fields,
})

const check = (fields: Partial<ToolCallExpectations>, calls: RecordedToolCall[], turnSteps = 1) =>
  ToolCallCheck.check(expecting(fields), aTurnRecord({ calls, turnSteps }))

describe('ToolCallCheck', () => {
  it('breaks called naming a listed tool that is absent', () => {
    expect(check({ called: ['resolve_date'] }, [aRecordedCall('glob_notes')])).toEqual([
      CheckedAssertion.broken('tool_calls', 'called', 'resolve_date called', 'glob_notes'),
    ])
  })

  it('breaks not_called naming a forbidden tool that is present', () => {
    expect(check({ notCalled: ['ask_user'] }, [aRecordedCall('ask_user')])).toEqual([
      CheckedAssertion.broken(
        'tool_calls',
        'not_called',
        'ask_user not called',
        'ask_user at call 1',
      ),
    ])
  })

  describe('before', () => {
    it('holds when the first of a precedes the first of b, with edit matching any writing tool', () => {
      const [before] = check({ before: [['load_skill', 'edit']] }, [
        aRecordedCall('load_skill'),
        aRecordedCall('insert_text'),
      ])

      expect(before.held).toBe(true)
    })

    it('breaks when b comes first', () => {
      const [before] = check({ before: [['resolve_date', 'glob_notes']] }, [
        aRecordedCall('glob_notes'),
        aRecordedCall('resolve_date'),
      ])

      expect(before).toEqual(
        CheckedAssertion.broken(
          'tool_calls',
          'before',
          'resolve_date before glob_notes',
          'resolve_date at call 2, glob_notes at call 1',
        ),
      )
    })

    it('breaks when either is absent', () => {
      const [before] = check({ before: [['resolve_date', 'glob_notes']] }, [
        aRecordedCall('resolve_date'),
      ])

      expect(before.held).toBe(false)
    })
  })

  describe('one_of', () => {
    it('holds when exactly one of the pair was called', () => {
      const [oneOf] = check({ oneOf: [['glob_notes', 'grep_notes']] }, [
        aRecordedCall('grep_notes'),
      ])

      expect(oneOf.held).toBe(true)
    })

    it('breaks when both were called', () => {
      const [oneOf] = check({ oneOf: [['glob_notes', 'grep_notes']] }, [
        aRecordedCall('grep_notes'),
        aRecordedCall('glob_notes'),
      ])

      expect(oneOf.held).toBe(false)
    })

    it('breaks when neither was called', () => {
      const [oneOf] = check({ oneOf: [['glob_notes', 'grep_notes']] }, [])

      expect(oneOf.actual).toBe('neither called')
    })
  })

  describe('called_with', () => {
    it('matches a string by substring and an array by inclusion', () => {
      const [calledWith] = check(
        { calledWith: [{ tool: 'grep_notes', args: { pattern: 'mornington', paths: ['a.md'] } }] },
        [aRecordedCall('grep_notes', { pattern: 'Mornington|walk', paths: ['a.md', 'b.md'] })],
      )

      expect(calledWith.held).toBe(true)
    })

    it('breaks when no call to the tool has the arguments', () => {
      const [calledWith] = check(
        { calledWith: [{ tool: 'load_skill', args: { name: 'lists' } }] },
        [aRecordedCall('load_skill', { name: 'journal' })],
      )

      expect(calledWith.held).toBe(false)
    })
  })

  it('breaks no_edit for an edit tool call, even a refused one', () => {
    expect(
      check({ noEdit: true }, [aRecordedCall('replace_text', {}, 'Refused: anchor not found')]),
    ).toEqual([
      CheckedAssertion.broken('tool_calls', 'no_edit', 'edit not called', 'replace_text at call 1'),
    ])
  })

  it('breaks max_turn_steps naming both numbers', () => {
    expect(check({ maxTurnSteps: 3 }, [], 4)).toEqual([
      CheckedAssertion.broken('tool_calls', 'max_turn_steps', 'at most 3 steps', '4 steps'),
    ])
  })

  it('passes any run for a null section', () => {
    expect(ToolCallCheck.check(null, aTurnRecord({ calls: [aRecordedCall('ask_user')] }))).toEqual(
      [],
    )
  })
})
