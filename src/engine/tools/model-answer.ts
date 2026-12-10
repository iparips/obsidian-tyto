import { ToolCall } from '../../model/providers/models/tool-call'

const NOTE_EXTENSION = '.md'

// A value: the answer the model drew from the vault, and the notes it drew on.
// Holds no collaborator, so the panel renders it without reaching back.
export class ModelAnswer {
  constructor(
    readonly text: string,
    readonly sources: string[],
  ) {}

  static from(call: ToolCall): ModelAnswer {
    return new ModelAnswer(call.argument('answer'), call.stringsArgument('sources'))
  }

  // Sources naming no path the vault returned: a recalled path, or a misspelt one.
  findUnknownSources(returnedPaths: ReadonlySet<string>): string[] {
    return this.sources.filter(
      (source) => ModelAnswer.matchReturned(source, returnedPaths) === null,
    )
  }

  // Each source as the vault returned it. The wikilink form the answer asks for
  // drops the .md, and models carry that into sources, so a path lacking only
  // its extension gains it rather than being refused.
  withSourcesAsReturned(returnedPaths: ReadonlySet<string>): ModelAnswer {
    const sources = this.sources.map(
      (source) => ModelAnswer.matchReturned(source, returnedPaths) ?? source,
    )
    return new ModelAnswer(this.text, sources)
  }

  private static matchReturned(source: string, returnedPaths: ReadonlySet<string>): string | null {
    if (returnedPaths.has(source)) return source
    const withExtension = `${source}${NOTE_EXTENSION}`
    return returnedPaths.has(withExtension) ? withExtension : null
  }
}
