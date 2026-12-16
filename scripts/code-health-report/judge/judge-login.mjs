export const JUDGE_TOKEN_VARIABLE = 'JUDGE_CLAUDE_OAUTH_TOKEN'

// The Build issue agent's shell has no CLAUDE_CODE_OAUTH_TOKEN though its step sets one, so the token reaches it under this name.
export class JudgeLogin {
  // The environment a judge call runs with: JUDGE_CLAUDE_OAUTH_TOKEN, where set, as claude's own token.
  static buildEnv(env) {
    const token = env[JUDGE_TOKEN_VARIABLE]
    if (!token) return env
    return { ...env, CLAUDE_CODE_OAUTH_TOKEN: token }
  }
}
