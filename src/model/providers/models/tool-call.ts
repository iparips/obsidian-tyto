export const LOAD_SKILL = 'load_skill'
export const RUN_COMMAND = 'run_command'
export const GLOB_NOTES = 'glob_notes'
export const GREP_NOTES = 'grep_notes'
export const READ_NOTE = 'read_note'
export const ANSWER_FROM_SEARCH = 'answer_from_search'
export const OPEN_NOTE = 'open_note'
export const CHOOSE_NOTE = 'choose_note'
export const ASK_USER = 'ask_user'
export const RESOLVE_DATE = 'resolve_date'
export const LIST_TAGS = 'list_tags'
export const REPLACE_TEXT = 'replace_text'
export const INSERT_TEXT = 'insert_text'
export const INSERT_AT = 'insert_at'
export const WRITE_NOTE = 'write_note'
export const APPLICABLE_SKILLS = 'applicable_skills'

// One tool call the model asked for. It classifies itself, so callers dispatch
// on a method rather than comparing the raw name at each site.
export class ToolCall {
  constructor(
    readonly id: string,
    readonly name: string,
    readonly args: Record<string, unknown>,
    // True when the provider's arguments were not a JSON object, so args is empty
    // because nothing could be read rather than because the model sent nothing.
    readonly argumentsUnreadable: boolean = false,
  ) {}

  isLoadSkill(): boolean {
    return this.name === LOAD_SKILL
  }

  isRunObsidianCommand(): boolean {
    return this.name === RUN_COMMAND
  }

  isGlobNotes(): boolean {
    return this.name === GLOB_NOTES
  }

  isGrepNotes(): boolean {
    return this.name === GREP_NOTES
  }

  isReadNote(): boolean {
    return this.name === READ_NOTE
  }

  isAnswerFromSearch(): boolean {
    return this.name === ANSWER_FROM_SEARCH
  }

  isOpenNote(): boolean {
    return this.name === OPEN_NOTE
  }

  isChooseNote(): boolean {
    return this.name === CHOOSE_NOTE
  }

  isAskUser(): boolean {
    return this.name === ASK_USER
  }

  isResolveDate(): boolean {
    return this.name === RESOLVE_DATE
  }

  isListTags(): boolean {
    return this.name === LIST_TAGS
  }

  // The tools that reach the vault or the command registry. Asking and
  // answering are dispatched before this, since neither touches either.
  // resolve_date reaches neither, but it is refused with the search tools when
  // search is off, so it routes with them rather than being a second exception.
  isHarnessTool(): boolean {
    return (
      this.isRunObsidianCommand() ||
      this.isGlobNotes() ||
      this.isGrepNotes() ||
      this.isReadNote() ||
      this.isOpenNote() ||
      this.isChooseNote() ||
      this.isResolveDate() ||
      this.isListTags()
    )
  }

  // The calls that can be the first thing a turn does to the vault, which is
  // where the skill question has to be settled: a skill knows where its notes
  // live and how they are named. choose_note and open_note are absent because
  // one of these produced the path they take, so the gate has already held
  // there; resolve_date because it reaches no vault, and reading the user's own
  // words is what tells the model which skill the turn needs.
  requiresVaultAccess(): boolean {
    return (
      this.isRunObsidianCommand() || this.isGlobNotes() || this.isGrepNotes() || this.isReadNote()
    )
  }

  // write_note counts, which is what puts it under the step boundary: a batch
  // holding it and an anchored edit refuses the second like any other pair.
  isEditTool(): boolean {
    return (
      this.name === REPLACE_TEXT ||
      this.name === INSERT_TEXT ||
      this.name === INSERT_AT ||
      this.name === WRITE_NOTE
    )
  }

  // The calls that only read: with nothing written in between, sending one
  // again returns what it returned the first time.
  isLookup(): boolean {
    return (
      this.isGlobNotes() ||
      this.isGrepNotes() ||
      this.isReadNote() ||
      this.isResolveDate() ||
      this.isListTags()
    )
  }

  isWriteNote(): boolean {
    return this.name === WRITE_NOTE
  }

  // The calls that carry applicable_skills: the four that open vault access,
  // plus the three that write. open_note is absent because the search that
  // found its path was guarded already, and resolve_date because it reaches no
  // vault and the phrase it reads is what tells the model which skill it needs.
  requiresApplicableSkillsAttribute(): boolean {
    return this.requiresVaultAccess() || this.isEditTool()
  }

  // Whether the argument was sent at all, which a declared [] and an omitted
  // argument both read as empty through stringsArgument. They are different
  // claims: one says no skill covers this, the other says nothing.
  declaresArgument(key: string): boolean {
    return Array.isArray(this.args[key])
  }

  // A list holding only strings. A nested list or a list written out as one
  // JSON string otherwise reads as empty through stringsArgument.
  declaresStringsArgument(key: string): boolean {
    const value = this.args[key]
    return Array.isArray(value) && value.every((entry) => typeof entry === 'string')
  }

  argument(key: string): string {
    const value = this.args[key]
    return typeof value === 'string' ? value : String(value)
  }

  // Absent rather than the string "undefined", so an optional argument the
  // model omitted reads as omitted at the call site.
  optionalArgument(key: string): string | undefined {
    const value = this.args[key]
    return typeof value === 'string' ? value : undefined
  }

  booleanArgument(key: string): boolean {
    return this.args[key] === true
  }

  numberArgument(key: string): number | undefined {
    const value = this.args[key]
    return typeof value === 'number' ? value : undefined
  }

  stringsArgument(key: string): string[] {
    const value = this.args[key]
    if (!Array.isArray(value)) return []
    return value.filter((entry): entry is string => typeof entry === 'string')
  }
}
