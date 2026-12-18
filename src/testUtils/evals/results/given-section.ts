import { format } from 'date-fns'
import { DeclaredCommand, EvalCase, ScriptedAnswerLists } from '../case/eval-case'

// The case's given as Markdown, a line for each field it sets, so a run log reads without the case file.
export class GivenSection {
  static build(evalCase: EvalCase): string[] {
    return [
      `- Today: ${format(evalCase.today, 'EEEE yyyy-MM-dd')}`,
      `- Target: ${evalCase.target ?? 'no note'}`,
      `- Open mode: ${evalCase.openMode}`,
      ...(evalCase.searchEnabled ? [] : ['- Search: off']),
      ...evalCase.commands.map((command) => GivenSection.describeCommand(command)),
      ...GivenSection.describeAnswers(evalCase.answers),
      ...GivenSection.fence('Editor text, unsaved', evalCase.editorText),
      ...[...evalCase.overlayNotes].flatMap(([path, text]) =>
        GivenSection.fence(`Note ${path}`, text),
      ),
    ]
  }

  private static describeCommand(command: DeclaredCommand): string {
    const effect = command.creates === null ? 'opens' : 'opens, creating if absent,'
    return `- Command ${command.name} (${command.id}) ${effect} ${command.opens}`
  }

  private static describeAnswers(answers: ScriptedAnswerLists): string[] {
    const choices = answers.chooseNote.map((choice) => choice ?? 'decline')
    return [
      ...(choices.length > 0 ? [`- Note choices answered, in order: ${choices.join(', ')}`] : []),
      ...(answers.askUser.length > 0
        ? [`- Questions answered, in order: ${answers.askUser.join(', ')}`]
        : []),
    ]
  }

  private static fence(label: string, text: string | null): string[] {
    if (text === null) return []
    return ['', `${label}:`, '', '```markdown', text.trimEnd(), '```']
  }
}
