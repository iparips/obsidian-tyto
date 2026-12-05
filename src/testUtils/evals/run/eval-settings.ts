import { TytoSettings } from '../../../settings/settings'
import { EvalCase } from '../case/eval-case'
import { EVAL_MAX_TURN_STEPS, EVAL_MODEL, EVAL_SKILLS_PATH } from '../eval-config'

const DAILY_NOTES = 'daily-notes'

// The settings a run's PluginScope holds: fixed for the suite, like the model,
// but for open mode and the commands a case declares.
export class EvalSettings {
  static build(evalCase: EvalCase): TytoSettings {
    return {
      provider: 'mistral',
      // The suite hands EngineFactory its provider, so no setting carries the key.
      mistralApiKey: '',
      editModel: EVAL_MODEL,
      skillsPath: EVAL_SKILLS_PATH,
      commandAllowList: [DAILY_NOTES, ...evalCase.commands.map((command) => command.id)],
      searchEnabled: true,
      openMode: evalCase.openMode,
      transcriptCopyEnabled: false,
      maxTurnSteps: EVAL_MAX_TURN_STEPS,
    }
  }
}
