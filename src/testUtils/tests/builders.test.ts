import { describe, expect, it } from 'vitest'
import { aClock } from '../builders'

describe('aClock', () => {
  it('returns its readings in order', () => {
    const clock = aClock(0, 1800, 4400)

    expect([clock(), clock(), clock()]).toEqual([0, 1800, 4400])
  })

  it('returns the last reading again when read past it', () => {
    const clock = aClock(0, 1800)
    clock()
    clock()

    expect(clock()).toBe(1800)
  })
})
