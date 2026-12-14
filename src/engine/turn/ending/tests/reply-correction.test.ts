import { describe, expect, it } from 'vitest'
import { PathsReturnedByVaultRepository } from '../../repositories/paths-returned-by-vault-repository'
import { ReplyCorrection } from '../reply-correction'

const FOUND = '1 - Journal/Weekly/Week-35/04-09-Fri.md'

const pathsHolding = (...paths: string[]): PathsReturnedByVaultRepository => {
  const repository = new PathsReturnedByVaultRepository()
  repository.recordPaths(paths)
  return repository
}

describe('ReplyCorrection', () => {
  describe('when no search returned a path', () => {
    it('needs no correcting, so a turn with nothing to cite still ends in text', () => {
      const replyCorrection = ReplyCorrection.onReply('Nothing matched', pathsHolding(), [])

      expect(replyCorrection.needsCorrecting()).toBe(false)
    })
  })

  describe('when a search returned a path and the reply names it uncited', () => {
    it('needs correcting', () => {
      const replyCorrection = ReplyCorrection.onReply(
        'The note is 1 - Journal/Weekly/Week-35/04-09-Fri.md',
        pathsHolding(FOUND),
        [],
      )

      expect(replyCorrection.needsCorrecting()).toBe(true)
    })

    it('asks for the wikilink, since the citation is the smaller of the two mistakes', () => {
      const replyCorrection = ReplyCorrection.onReply(
        'The note is 1 - Journal/Weekly/Week-35/04-09-Fri.md',
        pathsHolding(FOUND),
        [],
      )

      expect(replyCorrection.message()).toContain('without linking them')
    })
  })

  describe('when a search returned a path and the reply cites it correctly', () => {
    it('needs correcting, because the answer still went out as text', () => {
      const replyCorrection = ReplyCorrection.onReply(
        'The note is [[1 - Journal/Weekly/Week-35/04-09-Fri|04-09-Fri]]',
        pathsHolding(FOUND),
        [],
      )

      expect(replyCorrection.needsCorrecting()).toBe(true)
    })

    it('asks for the tool rather than for a citation it already has', () => {
      const replyCorrection = ReplyCorrection.onReply(
        'The note is [[1 - Journal/Weekly/Week-35/04-09-Fri|04-09-Fri]]',
        pathsHolding(FOUND),
        [],
      )

      expect(replyCorrection.message()).toContain('goes through answer_from_search')
    })
  })

  describe('when a search returned a path the reply never names', () => {
    it('needs correcting, since an answer about the vault goes through the tool', () => {
      const replyCorrection = ReplyCorrection.onReply('I could not tell', pathsHolding(FOUND), [])

      expect(replyCorrection.needsCorrecting()).toBe(true)
    })
  })

  describe('when a note was written this turn', () => {
    const WRITTEN = ['1 - Journal/Daily/2026-12-05.md']

    it('needs no correcting when a search found paths and the reply cites them', () => {
      const replyCorrection = ReplyCorrection.onReply(
        'Logged it, see [[1 - Journal/Weekly/Week-35/04-09-Fri|04-09-Fri]]',
        pathsHolding(FOUND),
        WRITTEN,
      )

      expect(replyCorrection.needsCorrecting()).toBe(false)
    })

    it('needs no correcting when a search found paths and the reply names one uncited', () => {
      const replyCorrection = ReplyCorrection.onReply(
        'Logged it, as in 1 - Journal/Weekly/Week-35/04-09-Fri.md',
        pathsHolding(FOUND),
        WRITTEN,
      )

      expect(replyCorrection.needsCorrecting()).toBe(false)
    })

    it('corrects with the spoken-call message when the reply is a tool call written as text', () => {
      const reply = 'grep_notes{"pattern": "roofing"}'

      const replyCorrection = ReplyCorrection.onReply(reply, pathsHolding(FOUND), WRITTEN)

      expect(replyCorrection.message()).toContain('grep_notes written as text')
    })
  })
})
