import { describe, expect, it } from 'vitest'
import { Seconds } from '../models/seconds'

describe('Seconds', () => {
  it('reads a duration in seconds to one decimal place', () => {
    expect(Seconds.of(3400)).toBe('3.4 s')
  })

  it('keeps the decimal on a whole number of seconds', () => {
    expect(Seconds.of(12000)).toBe('12.0 s')
  })

  it('reads a duration under 50 ms as 0.0 s', () => {
    expect(Seconds.of(40)).toBe('0.0 s')
  })
})
