import { ToolCall } from '../../model/providers/types'
import { Attempt } from '../../shared/models/outcome'
import { NoteGlob } from '../../search/note-glob'
import { NoteGrep } from '../../search/note-grep'
import { SearchReport } from '../../search/search-report'
import { TagReader } from '../../search/tag-reader'
import { TagReport } from '../../search/tag-report'
import { GrepRequest } from '../../search/models/grep-request'
import { GrepResult } from '../../search/models/grep-result'
import { ResultOrder } from '../../search/models/result-order'
import { TagListResult } from '../../search/models/tag-list-result'
import { HarnessResult, Refusal, TurnState } from './harness-result'
import { TextResult } from './harness-results'
import { ProgressLine } from '../progress-line'
import { SkillsFolder } from '../../skills/skills-folder'
import { DailyNoteSpan } from '../../search/daily-notes/daily-note-span'
import { DailyNoteDating } from '../../search/daily-notes/daily-note-dating'

// The two ways the model reaches a note it cannot name: a glob over paths and a
// grep over content. Both record what they found, or open_note refuses
// everything they offered.
export class SearchToolsService {
  constructor(
    private noteGlob: NoteGlob,
    private noteGrep: NoteGrep,
    private tagReader: TagReader,
    // Read per call, since the user edits the setting live. Defaults to skills off.
    private skillsPathFn: () => string = () => '',
    // The turn's today, which a span without to runs up to and the year rules read.
    private nowFn: () => Date = () => new Date(),
  ) {}

  glob(call: ToolCall, turn: TurnState): HarnessResult {
    const pattern = call.argument('pattern')
    const result = this.noteGlob.find(pattern, SearchToolsService.orderOf(call))
    turn.pathsReturnedByVault.recordPaths(result.paths)
    turn.pathsFoundBySearch.recordPaths(
      SearchToolsService.getPathsOutside(SkillsFolder.at(this.skillsPathFn()), result.paths),
    )
    return new TextResult(
      SearchReport.ofGlob(pattern, result),
      ProgressLine.globbed(pattern, result.total),
    )
  }

  async grep(call: ToolCall, turn: TurnState): Promise<HarnessResult> {
    const today = this.nowFn()
    const span = SearchToolsService.spanOf(call, turn, today)
    if (span.hasFailed()) return Refusal.of(span.message)
    const dating = DailyNoteDating.of(turn.dailyNoteFormat, today)
    const request = SearchToolsService.requestOf(call, span.value, dating)
    const outcome = await this.noteGrep.find(request, SearchToolsService.grepOrderOf(call))
    if (outcome.hasFailed()) return Refusal.of(outcome.message)
    const tags = this.tagReader.findTagsMatching(request.pattern)
    const skillsFolder = SkillsFolder.at(this.skillsPathFn())
    return SearchToolsService.reported(request, outcome.value, tags, turn, skillsFolder)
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
  listTags(call: ToolCall): HarnessResult {
    const filter = call.optionalArgument('filter') ?? null
    const result = this.tagReader.findTags(filter)
    return new TextResult(
      TagReport.buildReport(filter, result),
      ProgressLine.listedTags(filter, result.total),
    )
  }

  private static reported(
    request: GrepRequest,
    result: GrepResult,
    tags: TagListResult,
    turn: TurnState,
    skillsFolder: SkillsFolder,
  ): HarnessResult {
    const paths = result.hits.map((hit) => hit.path)
    turn.pathsReturnedByVault.recordPaths(paths)
    turn.pathsFoundBySearch.recordPaths(SearchToolsService.getPathsOutside(skillsFolder, paths))
    const scope = request.scopeDescription()
    return new TextResult(
      `${SearchToolsService.reportOf(request, result, scope)}\n${TagReport.buildMatchingBlock(tags)}`,
      ProgressLine.grepped(request.pattern, scope, result.total),
    )
  }

  private static reportOf(request: GrepRequest, result: GrepResult, scope: string): string {
    if (request.searchesASpan()) return SearchReport.ofSpanGrep(request.pattern, result, scope)
    return SearchReport.ofGrep(request.pattern, result, request.narrows() ? scope : undefined)
  }

  // A skill reading its own references is following instructions, not finding
  // an answer, so those hits stay openable but are not the turn's search results.
  private static getPathsOutside(skillsFolder: SkillsFolder, paths: readonly string[]): string[] {
    return paths.filter((path) => !skillsFolder.contains(path))
  }

  private static requestOf(
    call: ToolCall,
    span: DailyNoteSpan | null,
    dating: DailyNoteDating | null,
  ): GrepRequest {
    return new GrepRequest(
      call.argument('pattern'),
      call.optionalArgument('path_pattern') ?? null,
      call.stringsArgument('paths'),
      call.booleanArgument('paths_only'),
      span,
      dating,
      call.optionalArgument('exclude_path_pattern') ?? null,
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
