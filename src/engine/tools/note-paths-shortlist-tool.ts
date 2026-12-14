import { ToolCall } from '../../model/providers/models/tool-call'
import { HarnessToolOutcome, Refusal, TurnState } from './outcomes/harness-tool-outcome'
import { ChoiceOffered } from './outcomes/harness-tool-outcomes'
import { ChoiceRequest } from '../waiting/choice-request'
import { ProgressLine } from '../progress-line'

// Eight, because that is what a person reads without scrolling a phone drawer.
// Over it the call refuses rather than truncating: silently dropping the note
// the user wanted is the failure this replaces (FR15).
const MAX_CANDIDATES = 8

// What the model offers the user, checked before they see it. The choice itself
// belongs to the loop: this builds the shortlist and refuses the ones that
// cannot be offered.
export class NotePathsShortlistTool {
  // Filtered before the user sees it, so the model cannot route around the
  // seen-path guard by shortlisting a path it invented and having the pick
  // stand in as consent.
  static offerPaths(call: ToolCall, turn: TurnState): HarnessToolOutcome {
    const pathsToOffer = call.stringsArgument('paths')
    if (pathsToOffer.length === 0) return Refusal.of('offer at least one path a search returned')
    const pathsThatHaveBeenSeenInThisSession = pathsToOffer.filter((path) =>
      turn.pathsReturnedByVault.includes(path),
    )
    if (pathsThatHaveBeenSeenInThisSession.length === 0)
      return Refusal.of(NotePathsShortlistTool.doNotOfferUnseenPathsMessage(pathsToOffer))
    if (pathsThatHaveBeenSeenInThisSession.length > MAX_CANDIDATES)
      return Refusal.of(NotePathsShortlistTool.capMessage())
    return NotePathsShortlistTool.pathsOffering(
      pathsThatHaveBeenSeenInThisSession,
      call.argument('purpose'),
    )
  }

  // An unseen path is dropped rather than refusing the whole call, because a
  // model that shortlists four notes and misremembers one should still get its
  // pick.
  private static pathsOffering(candidates: readonly string[], purpose: string): HarnessToolOutcome {
    return new ChoiceOffered(
      'offered the notes to the user; their choice follows',
      new ChoiceRequest(candidates, purpose),
      ProgressLine.offered(candidates.length),
    )
  }

  private static doNotOfferUnseenPathsMessage(paths: readonly string[]): string {
    return `no search returned ${paths.join(', ')}; search before offering them`
  }

  private static capMessage(): string {
    return `offer at most ${MAX_CANDIDATES} notes; narrow your search first`
  }
}
