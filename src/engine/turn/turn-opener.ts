import { Attempt, Outcomes } from '../../shared/models/outcome'
import { SkillRepository, SkillsReadRepository } from '../../skills'
import { DailyNoteFormat, DailyNoteFormatReader } from '../../search'
import { TargetNoteResolver } from '../note-binding/target-note-resolver'
import { CurrentTurnRepository } from './repositories/current-turn-repository'
import { PathsReturnedByVaultRepository } from './repositories/paths-returned-by-vault-repository'

// What a turn opens on, read before the loop exists. Session-scoped, since it
// holds the two repositories that outlive a turn.
export class TurnOpener {
  // Session-scoped, so a note found in one turn can still be opened in the
  // next. A path that has gone stale fails loudly on the read, which is a
  // better answer than refusing one the user watched the model find.
  private readonly pathsReturnedByVault = new PathsReturnedByVaultRepository()

  // Session-scoped for the same reason: the body a turn read is still in the
  // chat history, so refusing the next turn for not having checked would refuse
  // what the conversation can see.
  private readonly skillsRead = new SkillsReadRepository()

  constructor(
    private targetNoteResolver: TargetNoteResolver,
    private skillRepository: SkillRepository,
    // Read once per turn, and only with search on. Null dates no note.
    private dailyNoteFormatReader: DailyNoteFormatReader | null,
    private searchEnabledFn: () => boolean,
  ) {}

  async open(turnNumber: number): Promise<Attempt<CurrentTurnRepository>> {
    const resolution = await this.targetNoteResolver.resolve()
    // The one caller that tells the three states apart: a path no editor could
    // ever show refuses the turn so the message reaches the user, where an
    // unbound session opens one that searches and answers without writing. A
    // note with no editor is neither: it resolves and writes through the vault.
    if (resolution.hasFailed()) return Outcomes.failure('apply', resolution.reason)
    const skills = await this.skillRepository.listSkills()
    const dailyNoteFormat = await this.readDailyNoteFormat()
    return Outcomes.success(
      new CurrentTurnRepository(
        resolution,
        skills,
        this.pathsReturnedByVault,
        this.skillsRead,
        turnNumber,
        dailyNoteFormat,
      ),
    )
  }

  // A vault with search off is offered neither tool that dates a note, so it reads no file.
  private async readDailyNoteFormat(): Promise<DailyNoteFormat | null> {
    if (this.dailyNoteFormatReader === null || !this.searchEnabledFn()) return null
    return this.dailyNoteFormatReader.read()
  }
}
