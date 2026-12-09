import { describe, expect, it } from 'vitest'
import { ModelPrices } from '../model-prices'

describe('ModelPrices.findFor', () => {
  it('returns the price of a model the table names', () => {
    expect(ModelPrices.findFor('zai-glm-5-3-flash')).toEqual({
      promptUsdPerMillion: 0.15,
      completionUsdPerMillion: 0.5,
    })
  })

  it('returns null for any other model', () => {
    expect(ModelPrices.findFor('mistral-small-4')).toBeNull()
  })
})
