import { ToolSchema } from '../../../model'
import { LIST_TAGS, RESOLVE_DATE } from '../../../model/providers/models/tool-call'

export const DATE_AND_TAG_TOOL_SCHEMAS: ToolSchema[] = [
  {
    name: RESOLVE_DATE,
    description:
      'Turn a date the user said in words into a calendar date or a span of dates. Call this before searching for any note whose date the user gave relatively. A day comes back with its daily notes by path; search a span with grep_notes from and to. Never work the date out yourself.',
    parameters: {
      type: 'object',
      properties: {
        phrase: {
          type: 'string',
          description:
            'The date phrase in the user\'s own words, such as "last Friday", "3 days ago" or "the past two weeks". Send what they said, not a date you worked out from it. Surrounding words are fine. A length with no direction, such as "three weeks", resolves to nothing: "three weeks ago" is a day, and "the past three weeks" is the span back to today.',
        },
      },
      required: ['phrase'],
    },
  },
  {
    name: LIST_TAGS,
    description:
      "List the tags this vault already uses, most-used first, with the number of notes carrying each. Call this before suggesting any tag: a tag you invented splits the vault's vocabulary into near-duplicates no search reaches.",
    parameters: {
      type: 'object',
      properties: {
        filter: {
          type: 'string',
          description:
            'Only list tags whose name contains this text, matched without regard to case. Omit it to see the whole vocabulary.',
        },
      },
      required: [],
    },
  },
]
