import { Skill } from '../../../skills'

// How a skill works and which ones exist, together: the rules mean nothing
// without the names, and the names are what an utterance is matched against.
export class SkillSection {
  // Omitted entirely when the vault defines none, so a vault without skills
  // produces the three-section prompt byte for byte (FR38).
  static build(skills: readonly Skill[], searchEnabled: boolean): string[] {
    if (skills.length === 0) return []
    return [[SkillSection.rules(searchEnabled), ...SkillSection.catalogue(skills)].join('\n')]
  }

  // eslint-disable-next-line max-lines-per-function -- One subject, each paragraph building on the last
  static rules(searchEnabled: boolean): string {
    return [
      'This vault defines the skills listed below. When an utterance',
      'matches one, follow its workflow rather than improvising.',
      "Call load_skill to read a skill's steps before following it; the line below is only a summary.",
      'A tool whose schema declares applicable_skills is refused without it, so read the',
      'schema rather than guessing: the tools that declare it require it, and the rest',
      'neither need it nor take it. Name in it the skills covering the utterance.',
      'An empty list says none covers it. A skill you name',
      'must be read first, and the refusal says which to load.',
      'A refused declaration names the skill you have not read. Call load_skill with it',
      'and then repeat the call you made; retrying that call first is refused again.',
      'Loading the skill is half of it. The refused call has not run, so make it again',
      'before anything else: a refused run_command opened no note, and the edit you make',
      'instead lands in whatever note the session was already on.',
      ...(searchEnabled ? SkillSection.searchNoteRules() : SkillSection.searchOffNoteRules()),
      'You decide which applies; the tools refuse until you have said. The summary',
      'says when a skill applies, never how to carry it out, so editing without loading',
      'it skips steps silently.',
      'Reaching the right note is not the same as doing the work. If a skill matched,',
      'follow its steps even when a command has already opened the note it names.',
      'A skill that says it MUST load for a kind of file is not a judgement call: load',
      'it whenever you are about to write to a file of that kind. When a skill lists a',
      'folder or a kind of note, the note you are about to edit being one of them is a',
      'match, whatever words the user used.',
      ...SkillSection.reachRules(),
    ].join('\n')
  }

  private static searchNoteRules(): string[] {
    return [
      'A skill knows where its notes live and how they are named, so a',
      'search you run before loading it is a search built on a guess.',
      'The skill names the note it wants. Reach it with a listed command where one',
      'opens it, and search only where none does. A command opens the note on its',
      'own, where a path you found by searching is refused until the user picks it:',
      'searching for a note a command reaches asks them to confirm what they asked',
      'for.',
    ]
  }

  private static searchOffNoteRules(): string[] {
    return [
      'The skill names the note it wants. Reach it with a listed command where one',
      'opens it. Where none does, reaching it needs search, which is turned off: give',
      'the search-off reply above.',
    ]
  }

  // What reaches another note is the tool list, not this text: the schemas omit
  // open_note where nothing can open one, and modelsRole already states the
  // single-note limit. So this says what to do rather than what is possible,
  // which is the part no tool enforces.
  private static reachRules(): string[] {
    return [
      'When a skill names a note other than the open one, open it before editing.',
      'If nothing you can do reaches that note, name the skill, say so, and make no',
      'partial edit.',
    ]
  }

  // Name and one-line summary, which is all the model needs to match an
  // utterance; load_skill is what fetches the steps.
  private static catalogue(skills: readonly Skill[]): string[] {
    return [
      '',
      'Match the user against these before you act:',
      ...skills.map((skill) => `${skill.name} - ${skill.description}`),
    ]
  }
}
