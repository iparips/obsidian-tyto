import { StepCharge } from '../../../../engine'
import { ProviderCall } from './provider-call'

// What came back for the step, recorded after it opens.
export class RecordedResponse {
  constructor(
    // Null until the step is charged: a step whose provider call failed never
    // reaches the counter.
    readonly charge: StepCharge | null,
    // Null until the provider call ends, whatever it returned.
    readonly providerCall: ProviderCall | null,
  ) {}

  // What a step opens with, before either is recorded.
  static none(): RecordedResponse {
    return new RecordedResponse(null, null)
  }

  withCharge(charge: StepCharge): RecordedResponse {
    return new RecordedResponse(charge, this.providerCall)
  }

  withProviderCall(providerCall: ProviderCall): RecordedResponse {
    return new RecordedResponse(this.charge, providerCall)
  }
}
