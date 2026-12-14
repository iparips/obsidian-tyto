import { StepCharge } from '../../../../engine'
import { ProviderCall } from './provider-call'
import { RecordedRequest } from './recorded-request'
import { RecordedResponse } from './recorded-response'
import { StepPosition } from './step-position'
import { StepRange } from './step-range'
import { StepRanges } from './step-ranges'

// What one pass of the turn loop sent and owns: the parts it cited by version,
// the slice of chat history it carried, and the progress lines running its tool
// calls produced.
export class RecordedTurnStep {
  constructor(
    readonly position: StepPosition,
    readonly ranges: StepRanges,
    readonly request: RecordedRequest,
    readonly response: RecordedResponse = RecordedResponse.none(),
  ) {}

  withProgressLines(progressLines: StepRange): RecordedTurnStep {
    return new RecordedTurnStep(
      this.position,
      this.ranges.withProgressLines(progressLines),
      this.request,
      this.response,
    )
  }

  withCharge(charge: StepCharge): RecordedTurnStep {
    return new RecordedTurnStep(
      this.position,
      this.ranges,
      this.request,
      this.response.withCharge(charge),
    )
  }

  withProviderCall(providerCall: ProviderCall): RecordedTurnStep {
    return new RecordedTurnStep(
      this.position,
      this.ranges,
      this.request,
      this.response.withProviderCall(providerCall),
    )
  }
}
