import { describe, expect, it } from 'vitest'
import { JudgeLogin } from '../judge-login.mjs'

describe('JudgeLogin', () => {
  describe('buildEnv', () => {
    it('gives JUDGE_CLAUDE_OAUTH_TOKEN to claude as CLAUDE_CODE_OAUTH_TOKEN when it is set', () => {
      const env = JudgeLogin.buildEnv({ PATH: '/bin', JUDGE_CLAUDE_OAUTH_TOKEN: 'judge-token' })

      expect(env).toEqual({
        PATH: '/bin',
        JUDGE_CLAUDE_OAUTH_TOKEN: 'judge-token',
        CLAUDE_CODE_OAUTH_TOKEN: 'judge-token',
      })
    })

    it('returns the environment unchanged when JUDGE_CLAUDE_OAUTH_TOKEN is unset', () => {
      const env = { PATH: '/bin', CLAUDE_CODE_OAUTH_TOKEN: 'ci-token' }

      expect(JudgeLogin.buildEnv(env)).toBe(env)
    })
  })
})
