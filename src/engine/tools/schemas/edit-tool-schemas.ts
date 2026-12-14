import { ToolSchema } from '../../../model'
import {
  INSERT_AT,
  INSERT_TEXT,
  REPLACE_TEXT,
  WRITE_NOTE,
} from '../../../model/providers/models/tool-call'

const ANCHOR_DESCRIPTION =
  'Exact text currently in the note. Must match exactly once. Include enough surrounding text to be unique.'

// Lengthening the anchor is how a replace disambiguates, since the whole match
// is rewritten. An insert splices at the anchor's edge instead, so the same move
// carries the insertion point into the middle of a sentence.
const INSERT_ANCHOR_DESCRIPTION =
  'Exact text currently in the note. Must match exactly once. Keep it to the line your content ' +
  'goes before or after: unlike a replace, a longer anchor moves where the content lands rather ' +
  'than only making the match unique. Where a short anchor is not unique, anchor on the nearest ' +
  'line that is, or use replace_text to rewrite the line and its new neighbour together.'

export const EDIT_TOOL_SCHEMAS: ToolSchema[] = [
  {
    name: REPLACE_TEXT,
    description: 'Replace one exact, unique occurrence of anchor_text with replacement.',
    parameters: {
      type: 'object',
      properties: {
        anchor_text: { type: 'string', description: ANCHOR_DESCRIPTION },
        replacement: { type: 'string' },
      },
      required: ['anchor_text', 'replacement'],
    },
  },
  {
    name: INSERT_TEXT,
    description:
      'Insert content immediately before or after one exact, unique occurrence of anchor_text. ' +
      'The content lands at the end of the anchor, so the anchor is the line you want to write ' +
      'after and nothing more: extending it to reach further into the note carries the insertion ' +
      'point along with it and splices your content mid-sentence.',
    parameters: {
      type: 'object',
      properties: {
        anchor_text: { type: 'string', description: INSERT_ANCHOR_DESCRIPTION },
        position: { type: 'string', enum: ['before', 'after'] },
        content: { type: 'string' },
      },
      required: ['anchor_text', 'position', 'content'],
    },
  },
  {
    name: INSERT_AT,
    description: 'Insert content at a fixed location in the note.',
    parameters: {
      type: 'object',
      properties: {
        location: { type: 'string', enum: ['note_start', 'note_end', 'cursor'] },
        content: { type: 'string' },
      },
      required: ['location', 'content'],
    },
  },
  {
    name: WRITE_NOTE,
    description:
      'Replace the whole note with content. Use this for an edit touching several places at once, such as archiving a list, where anchored edits would need one call per place. Requires read_note on this note earlier in this turn, and the user confirms before it lands.',
    parameters: {
      type: 'object',
      properties: {
        content: { type: 'string', description: 'The complete new text of the note.' },
      },
      required: ['content'],
    },
  },
]
