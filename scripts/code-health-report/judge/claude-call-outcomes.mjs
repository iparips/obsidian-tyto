// What one claude call comes to. init is the first stream-json line's fields, for the log, or null.
export class ClaudeCallOutcomes {
  static ofAnswer({ findings, model, contextTokens, seconds, init }) {
    return { answered: true, findings, model, contextTokens, seconds, init }
  }

  // detail is what the log shows beside the reason: the result text and stderr's tail.
  static ofFailure({ reason, detail, seconds, init = null }) {
    return { answered: false, reason, detail, seconds, init }
  }
}
