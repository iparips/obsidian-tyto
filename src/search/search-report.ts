import { GlobMatches } from './models/glob-matches'
import { GrepHits } from './grep/grep-hits'
import { GrepRequest } from './grep/grep-request'
import { ResultOrder } from './models/result-order'

const ASSUMED_YEAR =
  "These daily notes' names carry no year, so each was given the latest such day up to a " +
  'week from today. Tell the user the years were assumed.'
const NO_DATE_ORDER =
  'This vault dates no notes, because the Daily notes core plugin is off, so these are in path ' +
  'order, not by the day each records.'
const WORDS_NOT_TOPICS = 'Grep matches the words you give it, not what the notes are about'

// What the model reads back from a search. Specified here rather than left to
// each searcher, because the result string is what the model acts on.
export class SearchReport {
  static ofGlob(pattern: string, result: GlobMatches): string {
    if (result.total === 0) return SearchReport.noGlobMatch(pattern)
    return [...result.paths, ...SearchReport.trimmedLine(result.paths.length, result)].join('\n')
  }

  // A glob matches notes, never folders, so a pattern aimed at a folder always
  // matches nothing. Told only "no notes match", the model retries variants of
  // the same folder-shaped pattern until the cap stops it.
  private static noGlobMatch(pattern: string): string {
    const reason = SearchReport.whyItCannotMatch(pattern)
    if (reason) return `no notes match ${pattern}; ${reason}`
    return `no notes match ${pattern}`
  }

  // Ordered by how badly each misleads: a pattern wrong in its shape cannot
  // match whatever the rest of it says, so no rewording of the rest fixes it.
  private static whyItCannotMatch(pattern: string): string | null {
    if (SearchReport.hasUnclosedClass(pattern))
      return 'a character class opened with [ and did not close on the same folder name, so the [ matched itself — close it, as Week-3[5-8] does'
    if (SearchReport.looksLikeFolder(pattern))
      return 'this matches notes, not folders, and * stops at a / — to list what is inside, end the pattern with /* or use **'
    return null
  }

  // Read per segment, since a class never spans a /: an opening bracket with no
  // closing one after it in the same segment is the case that matched itself.
  private static hasUnclosedClass(pattern: string): boolean {
    return pattern
      .split('/')
      .some((segment) => segment.includes('[') && !segment.includes(']', segment.indexOf('[')))
  }

  // The last segment names a folder when it carries a prefix beside its
  // wildcard and no extension: "Week-*" is a folder name, where a bare "*" is a
  // correct listing of the folder above it.
  private static looksLikeFolder(pattern: string): boolean {
    const segment = pattern.slice(pattern.lastIndexOf('/') + 1)
    if (segment.includes('.')) return false
    return segment !== '*' && segment !== '**'
  }

  // The "nothing to read" case is grep's alone and is not the same as no match
  // (FR6c): a scope that admitted no note and a text that is absent are
  // different answers to different questions.
  // A narrowed grep that found nothing says so about the narrowing rather than
  // about the vault: "no notes contain X" reads as an answer to a question the
  // search never asked, and is what sends a model on to widen the pattern.
  static ofGrep(
    request: GrepRequest,
    requestedOrder: ResultOrder,
    hits: GrepHits,
    scope?: string,
  ): string {
    if (SearchReport.admittedNothing(request, hits)) return SearchReport.readNothing(scope)
    if (hits.total === 0)
      return SearchReport.foundNothing(request.pattern, hits.notesAdmitted, scope)
    return [
      ...(SearchReport.lostDateOrder(requestedOrder, hits) ? [NO_DATE_ORDER] : []),
      ...(hits.yearAssumed ? [ASSUMED_YEAR] : []),
      ...SearchReport.rows(request, hits),
      ...SearchReport.trimmedLine(hits.hits.length, hits),
    ].join('\n')
  }

  // Leads with the span, so the model knows how many days it searched. A span is
  // not a glob, so a span that admitted nothing skips the pattern diagnosis.
  static ofSpanGrep(
    request: GrepRequest,
    requestedOrder: ResultOrder,
    hits: GrepHits,
    scope: string,
  ): string {
    if (SearchReport.admittedNothing(request, hits))
      return `no daily notes are dated ${scope}, so nothing was read for the pattern`
    if (hits.total === 0) return SearchReport.ofGrep(request, requestedOrder, hits, scope)
    return [
      SearchReport.spanLine(hits.notesAdmitted, scope),
      SearchReport.ofGrep(request, requestedOrder, hits, scope),
    ].join('\n')
  }

  // A narrowing that admitted no note at all, which is not the same answer as
  // a text that is absent (FR6c). Reporting it as no match would tell the
  // model its text is missing when what is wrong is its scope.
  private static admittedNothing(request: GrepRequest, hits: GrepHits): boolean {
    return hits.notesAdmitted === 0 && request.narrows()
  }

  private static lostDateOrder(requestedOrder: ResultOrder, hits: GrepHits): boolean {
    return requestedOrder.ordersByNoteNameDate() && !hits.appliedOrder.ordersByNoteNameDate()
  }

  private static spanLine(notesAdmitted: number, scope: string): string {
    const notes = notesAdmitted === 1 ? 'daily note' : 'daily notes'
    return `searched the ${notesAdmitted} ${notes} dated ${scope}`
  }

  // The narrowing admitted no note, so nothing was read and the text was never
  // the question. Names the narrowing and, where its shape cannot match at all,
  // says so: the same diagnosis a glob gives, since both take the same pattern.
  private static readNothing(scope?: string): string {
    if (scope === undefined) return 'no notes to search: the narrowing matched none'
    const reason = SearchReport.whyItCannotMatch(scope)
    if (reason) return `no notes to search: ${scope} matched none; ${reason}`
    return `no notes to search: ${scope} matched none, so nothing was read for the pattern`
  }

  // Names how many notes were read, because a miss on a word the question used
  // is not a miss on what it asked: "highlights" is a judgement, not a word.
  private static foundNothing(pattern: string, notesAdmitted: number, scope?: string): string {
    if (scope === undefined)
      return (
        `no notes contain ${pattern}. ${WORDS_NOT_TOPICS}: grep once more for the words a ` +
        'note would use instead, as one alternation, or glob for the notes the question ' +
        'covers and read them'
      )
    return (
      `no notes in ${scope} contain ${pattern}; the search read ${notesAdmitted} ` +
      `${notesAdmitted === 1 ? 'note' : 'notes'} there and went no wider. ` +
      `${WORDS_NOT_TOPICS}: grep that span once more for the words a note would use ` +
      'instead, as one alternation, or read those notes with read_note'
    )
  }

  private static rows(request: GrepRequest, hits: GrepHits): string[] {
    if (request.pathsOnly) return hits.hits.map((hit) => hit.describePath())
    return hits.hits.map((hit) => hit.describe())
  }

  // Names the cap and the total, because a model told it saw everything answers
  // "are there others?" differently from one told it saw ten of forty (FR13).
  private static trimmedLine(shown: number, result: GlobMatches | GrepHits): string[] {
    if (!result.wasTrimmed()) return []
    return [`showing the first ${shown} of ${result.total}; narrow the pattern to see the rest`]
  }
}
