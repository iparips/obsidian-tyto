// Pinned apart from DEFAULT_SETTINGS, so moving the settings default does not move the suite (D4).
// MODEL_VARIABLE overrides it for one run, to compare models without a commit.
export const EVAL_MODEL = 'deepseek-v4-1-flash-1017'
// Low passed 8 of 9 cases in under two minutes; none looped on date phrases.
// REASONING_VARIABLE overrides it for one run.
export const EVAL_REASONING_EFFORT = 'low'
// Where the sample vault keeps its skills, fixed for every case like the model.
export const EVAL_SKILLS_PATH = '0 - Meta/Skills'
export const API_KEY_VARIABLE = 'MISTRAL_API_KEY'
export const RESULTS_FOLDER = 'evals/results'
export const RETRY_DELAYS_MS = [2000, 4000, 8000]
export const DEFAULT_RUNS = 5
export const DEFAULT_PASS_RATE = 0.8
export const EVAL_MAX_TURN_STEPS = 20
// A trial run before a full one: case ids, comma-separated, and a run count for each.
export const CASE_FILTER_VARIABLE = 'EVAL_CASE'
export const RUNS_VARIABLE = 'EVAL_RUNS'
export const MODEL_VARIABLE = 'EVAL_MODEL'
export const REASONING_VARIABLE = 'EVAL_REASONING'
// The order the report lists groups in; a group not named here follows, alphabetically.
export const EVAL_GROUP_ORDER = [
  'questions-about-my-notes',
  'working-with-lists',
  'editing-a-note',
  'following-up',
]
// Set by bun run evals --report: keep the results folder for a single case too, which otherwise prints.
export const REPORT_VARIABLE = 'EVAL_REPORT'
// A run past this is cancelled and counted as errored, so one hang costs a run rather than its case.
export const RUN_TIMEOUT_MS = 5 * 60 * 1000
// Account failures in a row before the suite stops calling the provider: credit spent or a key revoked.
export const ACCOUNT_FAILURES_TO_STOP = 3

export interface ModelPrice {
  promptUsdPerMillion: number
  completionUsdPerMillion: number
}
// USD per million tokens on Mistral, as docs/user/7-choosing-a-model.md lists them.
export const MODEL_PRICES: Readonly<Record<string, ModelPrice>> = {
  'deepseek-v4-1-flash-1017': { promptUsdPerMillion: 0.3, completionUsdPerMillion: 1.2 },
  'zai-glm-5-3-flash': { promptUsdPerMillion: 0.15, completionUsdPerMillion: 0.5 },
  'zai-glm-5-3': { promptUsdPerMillion: 1.4, completionUsdPerMillion: 4.4 },
  'zai-glm-5-4': { promptUsdPerMillion: 1.4, completionUsdPerMillion: 4.4 },
  'mistral-medium-latest': { promptUsdPerMillion: 1.5, completionUsdPerMillion: 7.5 },
  'mistral-large-4': { promptUsdPerMillion: 0.7, completionUsdPerMillion: 2.1 },
}
