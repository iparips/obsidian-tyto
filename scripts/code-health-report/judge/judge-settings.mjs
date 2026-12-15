export const JUDGE_DEFAULTS = {
  judgeModel: 'claude-opus-5-5',
  judgeMaxFiles: 30,
  judgeSkipRules: [],
}

export const JUDGE_CHECKS = {
  judgeModel: (value) => JudgeSettings.checkModel(value),
  judgeMaxFiles: (value) => JudgeSettings.checkMaxFiles(value),
  judgeSkipRules: (value) => JudgeSettings.checkSkipRules(value),
}

// report.config.mjs's judge settings: their defaults, and the checks that each return their problems.
export class JudgeSettings {
  static checkModel(value) {
    return typeof value === 'string' && value.trim() !== ''
      ? []
      : ['judgeModel must be a non-empty string']
  }

  static checkMaxFiles(value) {
    return Number.isInteger(value) && value >= 1
      ? []
      : ['judgeMaxFiles must be a whole number, 1 or more']
  }

  static checkSkipRules(value) {
    const isStrings = Array.isArray(value) && value.every((rule) => typeof rule === 'string')
    return isStrings ? [] : ['judgeSkipRules must be an array of strings']
  }
}
