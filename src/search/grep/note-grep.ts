import { TFile, Vault } from 'obsidian'
import { RE2JS } from 're2js'
import { Attempt, Outcomes } from '../../shared/models/outcome'
import { AdmittedPaths } from './admitted-paths'
import { GrepRequest } from './grep-request'
import { GrepHits } from './grep-hits'
import { ResultOrder, SortKeys } from '../models/result-order'
import { SearchHit } from './search-hit'
import { NoteExcerpt } from './note-excerpt'
import { MatchTally } from './match-tally'
import { NoteDate } from '../daily-notes/note-date'
import { SearchPattern } from '../search-pattern'

// Ten with excerpts, because a row carries a 200-character one; fifty without,
// because the rows are paths again.
const MAX_HITS = 10
const MAX_PATHS = 50
// A month of daily notes, since a span grep is usually a question about one.
const MAX_SPAN_HITS = 30

// The hit beside the note it came from, so the modification time is sortable
// without SearchHit growing a field only the ordering reads.
interface DatedHit {
  hit: SearchHit
  modified: number
}

const SORT_KEYS: SortKeys<DatedHit> = {
  path: (dated) => dated.hit.path,
  modified: (dated) => dated.modified,
  matches: (dated) => dated.hit.tally.count,
  noteNameDate: (dated) => dated.hit.date?.isoDate ?? null,
}

// The path filter runs before the read, so narrowing a grep to a folder costs
// one pass over paths rather than a read of every note in the vault.
export class NoteGrep {
  constructor(private vault: Vault) {}

  async find(request: GrepRequest, order: ResultOrder): Promise<Attempt<GrepHits>> {
    const compiled = SearchPattern.compile(request.pattern)
    if (compiled.hasFailed()) return Outcomes.failure(compiled.step, compiled.message)
    const expression = compiled.value
    const files = this.vault.getMarkdownFiles()
    const selection = request.selectAdmitted(files.map((file) => file.path))
    const admitted = files.filter((file) => selection.includes(file.path))
    if (admitted.length === 0) return Outcomes.success(NoteGrep.nothingAdmitted(order))
    const result = await this.searched(admitted, expression, request, order, selection)
    return Outcomes.success(result)
  }

  private static nothingAdmitted(order: ResultOrder): GrepHits {
    return new GrepHits([], 0, 0, false, order)
  }

  // eslint-disable-next-line max-params, max-lines-per-function -- They pass GrepHits' facts through
  private async searched(
    files: readonly TFile[],
    expression: RE2JS,
    request: GrepRequest,
    order: ResultOrder,
    selection: AdmittedPaths,
  ): Promise<GrepHits> {
    const scanned = await Promise.all(
      files.map((file) => this.scan(file, expression, request, selection.getDateOf(file.path))),
    )
    const found = scanned.filter((dated): dated is DatedHit => dated !== null)
    const sorted = order.sorted(found, SORT_KEYS)
    return NoteGrep.capped(
      sorted,
      found.length,
      request,
      files.length,
      selection.yearAssumed,
      NoteGrep.appliedOrderOf(request, order),
    )
  }

  // A note_name_date sort in a vault that dates no notes leaves the rows in path order.
  private static appliedOrderOf(request: GrepRequest, order: ResultOrder): ResultOrder {
    if (order.ordersByNoteNameDate() && !request.datesNotes()) return ResultOrder.of('path')
    return order
  }

  // The expression runs against the note's full text rather than line by line:
  // a sentence wraps, and a pattern that must match within one line would miss
  // what the user is looking for.
  private async scan(
    file: TFile,
    expression: RE2JS,
    request: GrepRequest,
    date: NoteDate | null,
  ): Promise<DatedHit | null> {
    const content = await this.vault.cachedRead(file)
    const matches = [...expression.matchAll(content)]
    if (matches.length === 0) return null
    const excerpt = NoteGrep.excerpt(content, matches, request)
    const outside = request.pathsOnly ? 0 : NoteExcerpt.countMatchesOutside(content, matches)
    const hit = new SearchHit(file.path, new MatchTally(matches.length, outside), excerpt, date)
    return { hit, modified: file.stat.mtime }
  }

  // One excerpt per note rather than per match: the count is what sorting
  // wants, and every offset would unbound the payload a hit costs.
  private static excerpt(
    content: string,
    matches: RegExpMatchArray[],
    request: GrepRequest,
  ): string {
    if (request.pathsOnly) return ''
    return NoteExcerpt.around(content, matches[0].index ?? 0)
  }

  // eslint-disable-next-line max-params -- They pass GrepHits' facts through
  private static capped(
    found: DatedHit[],
    total: number,
    request: GrepRequest,
    notesAdmitted: number,
    spanAssumedAYear: boolean,
    appliedOrder: ResultOrder,
  ): GrepHits {
    const shown = found.slice(0, NoteGrep.capOf(request)).map((dated) => dated.hit)
    const yearAssumed = spanAssumedAYear || shown.some((hit) => hit.date?.yearAssumed === true)
    return new GrepHits(shown, total, notesAdmitted, yearAssumed, appliedOrder)
  }

  private static capOf(request: GrepRequest): number {
    if (request.pathsOnly) return MAX_PATHS
    return request.searchesASpan() ? MAX_SPAN_HITS : MAX_HITS
  }
}
