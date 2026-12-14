import { describe, expect, it } from 'vitest'
import { OfferedTools } from '../models/offered-tools'
import { ToolSchema } from '../types'

const SCHEMAS: ToolSchema[] = [
  {
    name: 'insert_at',
    description: 'Inserts text',
    parameters: { type: 'object', properties: {}, required: [] },
  },
]

describe('OfferedTools.of', () => {
  describe('when no choice is given', () => {
    it('offers the schemas as callable', () => {
      const offered = OfferedTools.of(SCHEMAS)

      expect([offered.schemas, offered.choice]).toEqual([SCHEMAS, 'auto'])
    })
  })

  describe('when none is given', () => {
    it('lists the schemas with none callable', () => {
      const offered = OfferedTools.of(SCHEMAS, 'none')

      expect([offered.schemas, offered.choice]).toEqual([SCHEMAS, 'none'])
    })
  })
})
