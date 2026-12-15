// fallow-ignore-file unused-class-member
// The hook calls these members through the Web Audio type this fake is cast to.
import { vi } from 'vitest'
import { FakeAnalyser } from './fake-analyser'

// Stubbed in as AudioContext. It covers the meter's lifecycle, not its numbers:
// only a person with a microphone can say the bars follow a voice.
export class FakeAudioContext {
  static instances: FakeAudioContext[] = []
  readonly analyser = new FakeAnalyser()
  /* eslint-disable @typescript-eslint/naming-convention -- AudioContext's own names */
  readonly close = vi.fn()
  readonly resume = vi.fn()
  /* eslint-enable @typescript-eslint/naming-convention -- end of the faked names */
  sources = 0

  constructor() {
    FakeAudioContext.instances.push(this)
  }

  createAnalyser(): FakeAnalyser {
    return this.analyser
  }

  createMediaStreamSource(): { connect(): void; disconnect(): void } {
    this.sources += 1
    return { connect: () => undefined, disconnect: () => undefined }
  }
}
