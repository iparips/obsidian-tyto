import { ToolCall } from '../../model/providers/models/tool-call'
import { Attempt } from '../../shared/models/outcome'
import {
  NoteGlob,
  NoteGrep,
  SearchReport,
  TagReader,
  TagReport,
  DailyNoteSpan,
  DailyNoteDating,
  GrepNarrowing,
  GrepRequest,
  GrepHits,
} from '../../search'
import { ResultOrder } from '../../search/models/result-order'
import { TagListing } from '../../search/models/tag-listing'
import { HarnessToolOutcome, Refusal, TurnState } from './outcomes/harness-tool-outcome'
import { TextReturned } from './outcomes/harness-tool-outcomes'
import { ProgressLine } from '../progress-line'
import { SkillsFolder } from '../../skills'

// The two ways the model reaches a note it cannot name: a glob over paths and a
// grep over content. Both record what they found, or open_note refuses
// everything they offered.
export class SearchToolsService {
  // eslint-disable-next-line max-params -- Three readers and two inputs read per call
  constructor(
    private noteGlob: NoteGlob,
    private noteGrep: NoteGrep,
    private tagReader: TagReader,
    // Read per call, since the user edits the setting live.
    private skillsPathFn: () => string,
    // The turn's today, which a span without to runs up to and the year rules read.
    private nowFn: () => Date,
  ) {}

  glob(call: ToolCall, turn: TurnState): HarnessToolOutcome {
    const pattern = call.argument('pattern')
    const result = this.noteGlob.find(pattern, SearchToolsService.orderOf(call))
    this.recordFoundPaths(turn, result.paths)
    return new TextReturned(
      SearchReport.ofGlob(pattern, result),
      ProgressLine.globbed(pattern, result.total),
    )
  }

  async grep(call: ToolCall, turn: TurnState): Promise<HarnessToolOutcome> {
    const today = this.nowFn()
    const span = SearchToolsService.spanOf(call, turn, today)
    if (span.hasFailed()) return Refusal.of(span.message)
    const dating = DailyNoteDating.of(turn.dailyNoteFormat, today)
    const request = SearchToolsService.requestOf(call, span.value, dating)
    const order = SearchToolsService.grepOrderOf(call)
    const outcome = await this.noteGrep.find(request, order)
    if (outcome.hasFailed()) return Refusal.of(outcome.message)
    this.recordFoundPaths(
      turn,
      outcome.value.hits.map((hit) => hit.path),
    )
    const tags = this.tagReader.findTagsMatching(request.pattern)
    return SearchToolsService.reported(request, order, outcome.value, tags)
  }

  // Every path is openable, but a skill reading its own references is following
  // instructions rather than finding an answer, so those are not search results.
  private recordFoundPaths(turn: TurnState, paths: readonly string[]): void {
    turn.pathsReturnedByVault.recordPaths(paths)
    const skillsFolder = SkillsFolder.at(this.skillsPathFn())
    turn.pathsFoundBySearch.recordPaths(paths.filter((path) => !skillsFolder.contains(path)))
  }

  private static spanOf(
    call: ToolCall,
    turn: TurnState,
    today: Date,
  ): Attempt<DailyNoteSpan | null> {
    const from = call.optionalArgument('from')
    const to = call.optionalArgument('to')
    return DailyNoteSpan.of(from, to, turn.dailyNoteFormat, today)
  }

  // No TurnState, unlike glob and grep: nothing it returns is a path, so
  // nothing it returned becomes a note the model may open.
  listTags(call: ToolCall): HarnessToolOutcome {
    const filter = call.optionalArgument('filter') ?? null
    const result = this.tagReader.findTags(filter)
    return new TextReturned(
      TagReport.buildReport(filter, result),
      ProgressLine.listedTags(filter, result.total),
    )
  }

  private static reported(
    request: GrepRequest,
    order: ResultOrder,
    result: GrepHits,
    tags: TagListing,
  ): HarnessToolOutcome {
    const scope = request.scopeDescription()
    return new TextReturned(
      `${SearchToolsService.reportOf(request, order, result)}\n${TagReport.buildMatchingBlock(tags)}`,
      ProgressLine.grepped(request.pattern, scope, result.total),
    )
  }

  private static reportOf(request: GrepRequest, order: ResultOrder, result: GrepHits): string {
    const scope = request.scopeDescription()
    if (request.searchesASpan()) return SearchReport.ofSpanGrep(request, order, result, scope)
    return SearchReport.ofGrep(request, order, result, request.narrows() ? scope : undefined)
  }

  private static requestOf(
    call: ToolCall,
    span: DailyNoteSpan | null,
    dating: DailyNoteDating | null,
  ): GrepRequest {
    const narrowing = new GrepNarrowing(
      call.optionalArgument('path_pattern') ?? null,
      call.stringsArgument('paths'),
      call.optionalArgument('exclude_path_pattern') ?? null,
      span,
    )
    return new GrepRequest(
      call.argument('pattern'),
      narrowing,
      call.booleanArgument('paths_only'),
      dating,
    )
  }

  private static orderOf(call: ToolCall): ResultOrder {
    return ResultOrder.of(call.optionalArgument('sort'), call.optionalArgument('order'))
  }

  // Modified when no sort is sent, since a grep is usually after what the user wrote lately.
  private static grepOrderOf(call: ToolCall): ResultOrder {
    return ResultOrder.of(call.optionalArgument('sort'), call.optionalArgument('order'), 'modified')
  }
}
