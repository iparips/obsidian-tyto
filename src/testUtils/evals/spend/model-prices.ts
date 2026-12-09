import { MODEL_PRICES, ModelPrice } from '../eval-config'

export class ModelPrices {
  static findFor(model: string): ModelPrice | null {
    return MODEL_PRICES[model] ?? null
  }
}
