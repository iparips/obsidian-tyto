// How earlier turns reach the model, so a detail it no longer sees reads as
// cut rather than never seen. Always stated, so the prompt never changes as a
// session grows (D9).
export class EarlierTurnsSection {
  static build(): string {
    return [
      'Earlier turns of this conversation reach you abridged. The last finished turn is sent whole, with each refusal cut to the word Refused.',
      'The turn before it keeps its tool calls, with long results cut short and long arguments replaced by their length.',
      'Older turns keep only what the user said and your reply, with the notes an answer drew on, or a line saying the turn was not done.',
      'A detail you no longer see may need looking up again: its absence does not mean you never looked, or that the vault lacks it.',
    ].join('\n')
  }
}
