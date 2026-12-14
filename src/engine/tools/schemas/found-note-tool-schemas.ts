import { ToolSchema } from '../../../model'
import {
  ANSWER_FROM_SEARCH,
  CHOOSE_NOTE,
  OPEN_NOTE,
} from '../../../model/providers/models/tool-call'

export const FOUND_NOTE_TOOL_SCHEMAS: ToolSchema[] = [
  {
    name: ANSWER_FROM_SEARCH,
    description:
      'Answer a question from what a search found. The answer reaches the user as a copyable block and is never written into a note.',
    parameters: {
      type: 'object',
      properties: {
        answer: {
          type: 'string',
          description:
            'The answer, in markdown. Cite the note a claim came from inline, as a wikilink the reader can click: [[4 - Archive/2026/Q3-jul-aug-sep/Week-36/09-05-sat-breakup|09-05-sat-breakup]]. Use the whole path a search returned, since a name such as 09-04-Fri exists in every week folder and a bare [[09-04-Fri]] opens whichever one the vault picks. Drop the .md. Put the link where the claim is, so a point resting on three notes names all three, and leave a claim drawn from everything you read uncited rather than listing every path after it.',
        },
        sources: {
          type: 'array',
          items: { type: 'string' },
          description:
            'Every note path the answer drew on, whether or not it is cited inline, each as the whole path a tool returned with its .md. This is the whole accounting, shown to the user as a count they can open.',
        },
      },
      required: ['answer', 'sources'],
    },
  },
  {
    name: OPEN_NOTE,
    description:
      'Open an existing note by a path a search returned, making it the note the edit tools write to. Use this only when no listed command opens the note the user named.',
    parameters: {
      type: 'object',
      properties: {
        path: { type: 'string', description: 'The note path exactly as a search returned it.' },
      },
      required: ['path'],
    },
  },
  {
    name: CHOOSE_NOTE,
    description:
      'Ask the user which note you mean, from paths a search returned. Their pick is both which note and permission to write to it. Call this before open_note, always: even one candidate is theirs to confirm.',
    parameters: {
      type: 'object',
      properties: {
        paths: {
          type: 'array',
          items: { type: 'string' },
          description:
            'The note paths to offer, exactly as a search returned them. Offer every note that plausibly matches; the user picks.',
        },
        purpose: {
          type: 'string',
          description:
            'What you will do with the note they pick, in one short phrase. Shown above the list so the user knows what they are agreeing to.',
        },
      },
      required: ['paths', 'purpose'],
    },
  },
]
