// fallow-ignore-file unused-class-member
// The hook calls these members through the Web Audio type this fake is cast to.
// happy-dom has no Web Audio, so the recording meter reads this in place of an
// AnalyserNode: every sample holds the reading a case sets.
export class FakeAnalyser {
  fftSize = 2048
  reading = 128

  getByteTimeDomainData(samples: Uint8Array): void {
    samples.fill(this.reading)
  }
}
