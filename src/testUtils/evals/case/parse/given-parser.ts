import { OpenMode } from '../../../../settings'
import { CaseFieldError } from './case-field-error'
import { CaseFields } from './case-fields'
import { GIVEN_KEYS } from './case-groups'
import { DeclaredCommand, ScriptedAnswerLists } from '../eval-case'

const ISO_DATE = /^(\d{4})-(\d{2})-(\d{2})$/
const PINNED_HOUR = 9
const DECLINE = 'decline'
const DAILY_NOTES = 'daily-notes'

interface ParsedGiven {
  today: Date
  target: string | null
  overlayNotes: ReadonlyMap<string, string>
  editorText: string | null
  commands: readonly DeclaredCommand[]
  answers: ScriptedAnswerLists
  openMode: OpenMode
  turnStepBudget: number | null
  searchEnabled: boolean
}

// The given group: the world a case runs in, and the user's scripted answers.
export class GivenParser {
  static parse(top: CaseFields): ParsedGiven {
    const given = top.readMapping('given', GIVEN_KEYS)
    if (!given) throw new CaseFieldError('given.today', 'is required')
    const target = given.readString('target')
    return {
      today: GivenParser.parseToday(given),
      target,
      overlayNotes: GivenParser.parseNotes(given),
      editorText: GivenParser.parseEditorText(given, target),
      commands: given
        .readList('commands')
        .map((entry, at) => GivenParser.parseCommand(given, entry, at)),
      answers: GivenParser.parseAnswers(given),
      openMode: GivenParser.parseOpenMode(given),
      turnStepBudget: given.has('turn_step_budget')
        ? given.readNumber('turn_step_budget', 0)
        : null,
      searchEnabled: GivenParser.parseSearchEnabled(given),
    }
  }

  // On when absent: CaseFields.readBoolean alone would read an absent key as false
  // and turn search off for every case that does not mention it.
  private static parseSearchEnabled(given: CaseFields): boolean {
    return given.has('search_enabled') ? given.readBoolean('search_enabled') : true
  }

  // Editor text stands in for the open note's unsaved buffer, so it needs a note to sit over.
  private static parseEditorText(given: CaseFields, target: string | null): string | null {
    const editorText = given.readString('editor')
    if (editorText !== null && target === null)
      throw new CaseFieldError('given.editor', 'needs a given.target')
    return editorText
  }

  // Local 09:00, so the zone cancels out of every date the turn derives.
  private static parseToday(given: CaseFields): Date {
    const match = ISO_DATE.exec(given.readRequiredString('today'))
    if (!match || !GivenParser.isCalendarDate(match))
      throw new CaseFieldError('given.today', 'must be a date written YYYY-MM-DD')
    return new Date(+match[1], +match[2] - 1, +match[3], PINNED_HOUR)
  }

  private static isCalendarDate(match: RegExpExecArray): boolean {
    const date = new Date(+match[1], +match[2] - 1, +match[3])
    return date.getMonth() === +match[2] - 1 && date.getDate() === +match[3]
  }

  private static parseNotes(given: CaseFields): Map<string, string> {
    return new Map(
      given.readEntries('notes').map(([path, content]) => {
        if (typeof content !== 'string')
          throw new CaseFieldError(`given.notes.${path}`, 'must be the note text')
        return [path, content]
      }),
    )
  }

  private static parseCommand(given: CaseFields, entry: unknown, at: number): DeclaredCommand {
    const command = CaseFields.of(entry, `given.commands.${at}`, ['id', 'name', 'opens', 'creates'])
    const id = command.readRequiredString('id')
    if (id === DAILY_NOTES)
      throw new CaseFieldError(command.fieldOf('id'), 'daily-notes is declared for every case')
    return {
      id,
      name: command.readRequiredString('name'),
      opens: command.readRequiredString('opens'),
      creates: command.readString('creates'),
    }
  }

  private static parseAnswers(given: CaseFields): ScriptedAnswerLists {
    const answers = given.readMapping('answers', ['choose_note', 'ask_user'])
    if (!answers) return { chooseNote: [], askUser: [] }
    return {
      chooseNote: answers
        .readStrings('choose_note')
        .map((path) => (path === DECLINE ? null : path)),
      askUser: answers.readStrings('ask_user'),
    }
  }

  private static parseOpenMode(given: CaseFields): OpenMode {
    const mode = given.readString('open_mode') ?? 'confirm'
    if (mode !== 'confirm' && mode !== 'auto')
      throw new CaseFieldError('given.open_mode', 'must be confirm or auto')
    return mode
  }
}
