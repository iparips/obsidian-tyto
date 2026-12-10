import { ToolParameters, ToolSchema } from '../../model'
import {
  ANSWER_FROM_SEARCH,
  APPLICABLE_SKILLS,
  ASK_USER,
  CHOOSE_NOTE,
  GLOB_NOTES,
  GREP_NOTES,
  INSERT_AT,
  INSERT_TEXT,
  LIST_TAGS,
  LOAD_SKILL,
  OPEN_NOTE,
  READ_NOTE,
  REPLACE_TEXT,
  RESOLVE_DATE,
  RUN_COMMAND,
  WRITE_NOTE,
} from '../../model/providers/models/tool-call'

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

export const TOOL_SCHEMAS: ToolSchema[] = [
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
  {
    name: LOAD_SKILL,
    description:
      'Read the full instructions of one vault skill listed above. Call this before following a skill, so you work from its steps rather than its summary.',
    parameters: {
      type: 'object',
      properties: {
        name: { type: 'string', description: 'The skill name exactly as listed.' },
      },
      required: ['name'],
    },
  },
  {
    name: RUN_COMMAND,
    description:
      'Run one Obsidian command from the list above. Use this to open the note an instruction names, then edit that note with the anchor tools.',
    parameters: {
      type: 'object',
      properties: {
        command_id: {
          type: 'string',
          description:
            'The command id only: the part of its line before the first " - ". Never send the whole line, or the name that follows the dash. An id may or may not contain a colon; copy it exactly as it appears.',
        },
      },
      required: ['command_id'],
    },
  },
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
            'A JavaScript regular expression, matched case-insensitively across the whole note. Plain text works: most searches need no special characters.',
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
  {
    name: ASK_USER,
    description:
      'Ask the user one question and act on their answer in this same turn. Use it only when a search found nothing, or the instruction itself is unclear. Never use it to ask which of several notes they meant: search, then offer them with choose_note.',
    parameters: {
      type: 'object',
      properties: {
        question: { type: 'string', description: "One question, in the user's own terms." },
        suggestions: {
          type: 'array',
          items: { type: 'string' },
          description: 'Answers the user can pick without typing. Omit when none fit.',
        },
      },
      required: ['question'],
    },
  },
]

// The two flows are independent, so each set is offered only where it can act:
// a vault allowing no commands and disabling search is offered the release 3
// tools exactly (NFR8).
export class ToolCatalogue {
  static forCapabilities(
    commandsAllowed: boolean,
    searchEnabled: boolean,
    // Auto mode opens the first note the model offers, so the tool that asks is
    // absent rather than answering itself (FR13).
    choiceOffered = true,
    // What decides whether the guarded schemas carry applicable_skills, so a
    // vault defining none sees the release 3 schemas unchanged. Which tools are
    // offered no longer turns on it.
    skillsExist = false,
  ): ToolSchema[] {
    return TOOL_SCHEMAS.filter((schema) =>
      ToolCatalogue.isOffered(schema.name, commandsAllowed, searchEnabled, choiceOffered),
    ).map((schema) => (skillsExist ? ToolCatalogue.buildSchemaDeclaringSkills(schema) : schema))
  }

  // Added only where the vault defines skills, so a vault defining none is
  // offered the release 3 schemas unchanged. Required rather than optional: an
  // omitted argument is what the gate refuses, and an optional one would read
  // to the model as a question it may skip.
  private static buildSchemaDeclaringSkills(schema: ToolSchema): ToolSchema {
    if (!GUARDED_TOOLS.includes(schema.name)) return schema
    return { ...schema, parameters: ToolCatalogue.buildParametersWithSkills(schema.parameters) }
  }

  private static buildParametersWithSkills(parameters: ToolParameters): ToolParameters {
    return {
      ...parameters,
      properties: { ...parameters.properties, [APPLICABLE_SKILLS]: APPLICABLE_SKILLS_PROPERTY },
      required: [...parameters.required, APPLICABLE_SKILLS],
    }
  }

  private static isOffered(
    name: string,
    commandsAllowed: boolean,
    searchEnabled: boolean,
    choiceOffered: boolean,
  ): boolean {
    if (name === RUN_COMMAND) return commandsAllowed
    if (name === CHOOSE_NOTE) return searchEnabled && choiceOffered
    if (SEARCH_TOOLS.includes(name)) return searchEnabled
    // Asking is what is left once the routes are exhausted, so a vault with no
    // route to exhaust is offered the release 3 tools exactly (NFR7).
    if (name === ASK_USER) return commandsAllowed || searchEnabled
    return true
  }
}

// open_note joins them because a search hit is the only source of a path it
// accepts, so a vault with search off can never offer it one (NFR4).
// resolve_date joins them because the date it returns has nowhere to go but a
// glob, so a vault with search off has no use for it and release 3's tool list
// is unchanged.
// The calls the skill gate holds: the four that open vault access, and the
// four that write. It mirrors ToolCall.requiresApplicableSkillsAttribute,
// which is what decides the same set at the gate.
const GUARDED_TOOLS: string[] = [
  RUN_COMMAND,
  GLOB_NOTES,
  GREP_NOTES,
  READ_NOTE,
  REPLACE_TEXT,
  INSERT_TEXT,
  INSERT_AT,
  WRITE_NOTE,
]

const APPLICABLE_SKILLS_PROPERTY = {
  type: 'array',
  items: { type: 'string' },
  description:
    'The skills listed above that cover this utterance, named exactly as listed. Send [] when none covers it. Read a skill with load_skill before naming it here.',
}

const SEARCH_TOOLS: string[] = [
  GLOB_NOTES,
  GREP_NOTES,
  READ_NOTE,
  ANSWER_FROM_SEARCH,
  OPEN_NOTE,
  RESOLVE_DATE,
  // It reaches outside the open note, which is what the setting governs, so it
  // is gated with the readers rather than offered beside ask_user.
  LIST_TAGS,
]
