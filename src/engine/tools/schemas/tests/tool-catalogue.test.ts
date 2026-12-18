import { describe, expect, it } from 'vitest'
import { TOOL_SCHEMAS } from '../tool-schemas'
import { ASK_USER_SCHEMA } from '../ask-user-tool-schema'
import { ToolCatalogue } from '../tool-catalogue'
import { ModelCapabilities, ToolSchema } from '../../../../model'
import { AllowedObsidianCommand } from '../../../../commands/models/allowed-obsidian-command'
import { Skill } from '../../../../skills'

// One allowed command, so the command tools are offered as they were before.
const capabilitiesOf = (searchEnabled: boolean, skillsExist: boolean) =>
  new ModelCapabilities(
    [new AllowedObsidianCommand('daily-notes', 'Open today')],
    searchEnabled,
    skillsExist ? [new Skill('journal', 'Writes the daily note.', 'Skills/journal.md')] : [],
  )

const schemaFor = (name: string, skillsExist: boolean): ToolSchema =>
  ToolCatalogue.offer(capabilitiesOf(true, skillsExist)).schemas.find(
    (schema) => schema.name === name,
  ) as ToolSchema

const declaresSkills = (name: string, skillsExist: boolean) =>
  schemaFor(name, skillsExist).parameters.required.includes('applicable_skills')

const sortFieldsOf = (name: string): unknown =>
  (schemaFor(name, false).parameters.properties.sort as { enum: string[] }).enum

const namesOffered = (searchEnabled: boolean) =>
  ToolCatalogue.offer(capabilitiesOf(searchEnabled, false)).schemas.map((schema) => schema.name)

const askUserOffered = (capabilities: ModelCapabilities): ToolSchema | undefined =>
  ToolCatalogue.offer(capabilities).schemas.find((schema) => schema.name === 'ask_user')

describe('ToolCatalogue', () => {
  describe('when searching is on', () => {
    it('offers list_tags', () => {
      expect(namesOffered(true)).toContain('list_tags')
    })

    it("offers ask_user with today's description", () => {
      expect(askUserOffered(capabilitiesOf(true, false))?.description).toBe(
        ASK_USER_SCHEMA.description,
      )
    })

    it('offers note_name_date among the grep_notes sort fields', () => {
      expect(sortFieldsOf('grep_notes')).toEqual(['path', 'modified', 'matches', 'note_name_date'])
    })

    it('offers exclude_path_pattern on grep_notes', () => {
      expect(Object.keys(schemaFor('grep_notes', false).parameters.properties)).toContain(
        'exclude_path_pattern',
      )
    })

    it('offers glob_notes neither the date sort nor the exclusion', () => {
      const glob = schemaFor('glob_notes', false).parameters.properties

      expect([sortFieldsOf('glob_notes'), 'exclude_path_pattern' in glob]).toEqual([
        ['path', 'modified'],
        false,
      ])
    })
  })

  describe('read_note', () => {
    it('requires paths, a list of strings', () => {
      const parameters = schemaFor('read_note', false).parameters

      expect([parameters.required, parameters.properties.paths]).toEqual([
        ['paths'],
        expect.objectContaining({ type: 'array', items: { type: 'string' } }),
      ])
    })

    it('no longer declares path', () => {
      expect(Object.keys(schemaFor('read_note', false).parameters.properties)).toEqual(['paths'])
    })

    it('still requires applicable_skills beside paths when the vault defines skills', () => {
      expect(schemaFor('read_note', true).parameters.required).toEqual([
        'paths',
        'applicable_skills',
      ])
    })
  })

  describe('when searching is off', () => {
    it('omits list_tags, as it omits the other search tools', () => {
      expect(namesOffered(false)).not.toContain('list_tags')
    })

    describe('with commands allowed', () => {
      it('offers ask_user with a description naming neither search nor choose_note', () => {
        const description = askUserOffered(capabilitiesOf(false, false))?.description

        expect([
          /\bsearch\b/.test(description ?? ''),
          description?.includes('choose_note'),
        ]).toEqual([false, false])
      })

      it("keeps ask_user's parameters", () => {
        expect(askUserOffered(capabilitiesOf(false, false))?.parameters).toEqual(
          ASK_USER_SCHEMA.parameters,
        )
      })
    })

    describe('with no commands', () => {
      it('offers no ask_user', () => {
        expect(askUserOffered(new ModelCapabilities([], false, []))).toBeUndefined()
      })
    })
  })

  describe('when the vault defines skills', () => {
    it.each(['run_command', 'glob_notes', 'grep_notes', 'read_note'])(
      'requires applicable_skills on %s, which opens vault access',
      (name) => {
        expect(declaresSkills(name, true)).toBe(true)
      },
    )

    it.each(['replace_text', 'insert_text', 'insert_at'])(
      'requires applicable_skills on %s, which writes to the note',
      (name) => {
        expect(declaresSkills(name, true)).toBe(true)
      },
    )

    // The search that found its path was guarded already, so asking again would
    // spend a round trip on a question the turn has answered.
    it('leaves open_note without the argument, since the search that found its path was guarded', () => {
      expect(declaresSkills('open_note', true)).toBe(false)
    })

    // The phrase it reads is what tells the model which skill the turn needs, so
    // gating it would ask the question blind.
    it('leaves resolve_date without the argument, since it reaches no vault', () => {
      expect(declaresSkills('resolve_date', true)).toBe(false)
    })

    // It takes no path and covers the whole vault, so a skill has nothing to
    // say about it.
    it('leaves list_tags without the argument, since it reaches no path', () => {
      expect(declaresSkills('list_tags', true)).toBe(false)
    })

    it('describes the argument, so the model knows an empty list is an answer', () => {
      const property = schemaFor('insert_at', true).parameters.properties[
        'applicable_skills'
      ] as Record<string, unknown>

      expect(property.description).toContain('[] when none covers it')
    })
  })

  // A vault defining none is offered the release 3 schemas unchanged.
  describe('when the vault defines no skills', () => {
    it.each(['run_command', 'glob_notes', 'grep_notes', 'read_note', 'insert_at'])(
      'omits applicable_skills from %s',
      (name) => {
        expect(declaresSkills(name, false)).toBe(false)
      },
    )

    it('leaves the properties of a guarded tool untouched', () => {
      expect(Object.keys(schemaFor('insert_at', false).parameters.properties)).toEqual([
        'location',
        'content',
      ])
    })
  })

  describe('when the tools are offered with none callable', () => {
    it('carries the choice beside the same schemas', () => {
      const capabilities = capabilitiesOf(true, false)

      const offered = ToolCatalogue.offer(capabilities, 'none')

      expect([offered.schemas, offered.choice]).toEqual([
        ToolCatalogue.offer(capabilities).schemas,
        'none',
      ])
    })
  })
})

describe('TOOL_SCHEMAS', () => {
  it('lists the tools in the release order', () => {
    expect(TOOL_SCHEMAS.map((schema) => schema.name)).toEqual([
      'replace_text',
      'insert_text',
      'insert_at',
      'write_note',
      'load_skill',
      'run_command',
      'glob_notes',
      'grep_notes',
      'read_note',
      'answer_from_search',
      'open_note',
      'choose_note',
      'resolve_date',
      'list_tags',
      'ask_user',
    ])
  })
})
