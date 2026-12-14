import { PartName } from '../../../../engine'

// A part's text, kept once and cited from every step that sent it. Versions run
// from 1 per part, so a step cites "system prompt v2" rather than an offset.
export class TranscriptPart {
  constructor(
    readonly name: PartName,
    readonly version: number,
    readonly text: string,
  ) {}
}
