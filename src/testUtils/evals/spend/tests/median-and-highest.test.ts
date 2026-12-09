import { describe, expect, it } from 'vitest'
import { MedianAndHighest } from '../median-and-highest'

describe('MedianAndHighest.of', () => {
  it('names the middle and the largest of an odd count', () => {
    expect(MedianAndHighest.of([5, 1, 9, 3, 7])).toEqual({ median: 5, highest: 9 })
  })

  it('takes the mean of the middle two of an even count', () => {
    expect(MedianAndHighest.of([1, 3, 6, 8])).toEqual({ median: 4.5, highest: 8 })
  })

  it('leaves out null figures', () => {
    expect(MedianAndHighest.of([null, 2, null, 4, 9])).toEqual({ median: 4, highest: 9 })
  })

  it('returns null when no figure is left', () => {
    expect([MedianAndHighest.of([null]), MedianAndHighest.of([])]).toEqual([null, null])
  })
})
