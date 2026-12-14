// happy-dom has no Web Audio, so the recording meter reads this in place of an
// AnalyserNode: every sample holds the reading a case sets.
export class FakeAnalyser {
  fftSize = 2048
  reading = 128

  getByteTimeDomainData(samples: Uint8Array): void {
    samples.fill(this.reading)
  }
}
