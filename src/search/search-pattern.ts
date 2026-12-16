import { RE2JS, RE2JSSyntaxException } from 're2js'
import { Attempt, Outcomes } from '../shared/models/outcome'

const UNSUPPORTED_SHAPES =
  'Search refuses backreferences such as \\1, lookaheads such as (?=x), lookbehinds, and repeat counts above 1000, including nested ones that multiply past it. Rewrite the pattern without them.'

// The model's pattern compiled by RE2, which matches in time linear in the text,
// so no pattern can hold Obsidian's UI thread.
export class SearchPattern {
  // Case-insensitive because prose varies. Compiled from a RegExp rather than the
  // string, so . and \s keep their JavaScript meaning.
  static compile(pattern: string): Attempt<RE2JS> {
    const native = SearchPattern.parseAsJavaScript(pattern)
    if (native === null)
      return Outcomes.failure('apply', `${pattern} is not a valid regular expression`)
    const compiled = SearchPattern.compileWithRE2(native)
    if (compiled instanceof RE2JSSyntaxException) {
      return Outcomes.failure('apply', SearchPattern.buildUnsupportedText(pattern, compiled))
    }
    return Outcomes.success(compiled)
  }

  private static parseAsJavaScript(pattern: string): RegExp | null {
    try {
      return new RegExp(pattern, 'i')
    } catch {
      return null
    }
  }

  // A syntax error is RE2 refusing the pattern; any other error is a bug, so it propagates.
  private static compileWithRE2(native: RegExp): RE2JS | RE2JSSyntaxException {
    try {
      return RE2JS.compile(RE2JS.translateRegExp(native))
    } catch (error) {
      return SearchPattern.asRefusal(error)
    }
  }

  private static asRefusal(error: unknown): RE2JSSyntaxException {
    if (error instanceof RE2JSSyntaxException) return error
    throw error
  }

  // re2js's message names the construct but not its kind, so the fixed sentence names the kinds.
  private static buildUnsupportedText(pattern: string, error: RE2JSSyntaxException): string {
    return `${pattern} is a pattern search cannot run (${error.message}). ${UNSUPPORTED_SHAPES}`
  }
}
