import { ToolSchema } from '../../../model'
import { GLOB_NOTES, GREP_NOTES, READ_NOTE } from '../../../model/providers/models/tool-call'

export const SEARCH_TOOL_SCHEMAS: ToolSchema[] = [
  {
    name: GLOB_NOTES,
    description:
      'List the notes whose path matches a pattern. Use this before guessing a filename: a folder listing shows the naming convention. Returns paths only. Your first call for a note should end in * so it lists the whole folder, because you cannot know how this vault spells a date or a title until you have seen one. When you already know a date or a name, match the file itself with **/*NAME* rather than guessing which folder holds it.',
    parameters: {
      type: 'object',
      properties: {
        pattern: {
          type: 'string',
          description:
            'A path pattern from the vault root, in full shell glob syntax. * matches within one folder, ** across folders, ? one character, [...] one character from a set, as Week-3[5-8] covers weeks 35 to 38 and [!5] excludes one. A brace list is read: {Week-35,Week-36}/*.md covers both folders, Week-3{5,6} both weeks, *.{md,canvas} both extensions, and Week-{30..40} a numeric range. So are the extglobs @(a|b) for one of the alternatives, +(...) and *(...) for repeats, ?(...) for an optional group, and !(a) to exclude. No wildcard crosses a /. Example: 1 - Journal/Weekly/Week-35/*.md. Prefer a trailing * over a spelled-out filename: nothing matched means your pattern was wrong, so widen it rather than reordering the parts.',
        },
        sort: { type: 'string', enum: ['path', 'modified'] },
        order: { type: 'string', enum: ['ascending', 'descending'] },
      },
      required: ['pattern'],
    },
  },
  {
    name: GREP_NOTES,
    description:
      'Find notes whose contents match a regular expression, with an excerpt around each match. To search the daily notes for a span of days, send from and to: one call covers every daily note dated in the span, wherever it is filed. Narrow it with path_pattern when you know roughly where to look, or with paths when a listing already showed you which notes matter. Every result ends with the vault tags whose names the pattern matches.',
    parameters: {
      type: 'object',
      properties: {
        pattern: {
          type: 'string',
          description:
            'A JavaScript regular expression, matched case-insensitively across the whole note. Plain text works: most searches need no special characters. Supported: alternation such as Jon|John, character classes, quantifiers, groups, anchors and \\b, and nested quantifiers run quickly. Refused: backreferences such as \\1, lookaheads such as (?=x) and (?!x), lookbehinds, and repeat counts above 1000, including nested ones that multiply past it. A refused pattern returns its reason, so rewrite it without the refused part.',
        },
        path_pattern: {
          type: 'string',
          description: 'Only read notes whose path matches this glob. Same syntax as glob_notes.',
        },
        exclude_path_pattern: {
          type: 'string',
          description:
            "Leave out notes whose path matches this glob, in path_pattern's syntax. To leave out a folder, end it with /**, such as Meta/**.",
        },
        paths: {
          type: 'array',
          items: { type: 'string' },
          description:
            'Only read these exact notes, as a previous call returned them. Use it to look inside the few a listing showed were relevant.',
        },
        paths_only: {
          type: 'boolean',
          description:
            'Return paths without excerpts, when the answer is which note rather than what it says.',
        },
        from: {
          type: 'string',
          description:
            'The first day of the span, YYYY-MM-DD, as resolve_date gives it. Omit it to search every dated note up to to.',
        },
        to: {
          type: 'string',
          description:
            'The last day of the span, YYYY-MM-DD, included. Omit it to search up to today.',
        },
        sort: {
          type: 'string',
          enum: ['path', 'modified', 'matches', 'note_name_date'],
          description:
            'modified, newest first, when omitted. note_name_date orders by the day each daily note records, newest first, with notes that record no day after every one that does.',
        },
        order: { type: 'string', enum: ['ascending', 'descending'] },
      },
      required: ['pattern'],
    },
  },
  {
    name: READ_NOTE,
    description:
      'Read notes in full, by paths a search returned. Send every note you mean to read in one call, up to 30: each comes back under a line naming it. This does not change the note the edit tools write to.',
    parameters: {
      type: 'object',
      properties: {
        paths: {
          type: 'array',
          items: { type: 'string' },
          description:
            'The note paths exactly as a search returned them, at most 30. In a read of several, a note over 20,000 characters is skipped and named; read it on its own to get it whole.',
        },
      },
      required: ['paths'],
    },
  },
]
