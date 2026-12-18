import { TytoSettings } from '../../../settings'
import { EvalCase } from '../case/eval-case'
import { EVAL_MAX_TURN_STEPS, EVAL_SKILLS_PATH } from '../eval-config'

const DAILY_NOTES = 'daily-notes'

// The settings a run's PluginScope holds: fixed for the suite, but for the model
// the run was started with, and open mode and the commands a case declares.
export class EvalSettings {
  static build(evalCase: EvalCase, model: string, reasoningEffort = ''): TytoSettings {
    return {
      provider: 'mistral',
      // The suite hands EngineFactory its provider, so no setting carries the key.
      mistralApiKey: '',
      editModel: model,
      skillsPath: EVAL_SKILLS_PATH,
      commandAllowList: [DAILY_NOTES, ...evalCase.commands.map((command) => command.id)],
      searchEnabled: evalCase.searchEnabled,
      openMode: evalCase.openMode,
      transcriptCopyEnabled: false,
      maxTurnSteps: evalCase.turnStepBudget ?? EVAL_MAX_TURN_STEPS,
      reasoningEffort,
    }
  }
}
