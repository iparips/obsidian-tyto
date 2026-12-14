// What a phrase could not be read as, in the model's terms. It says what to do
// next rather than only that it failed, because a model told only "no date"
// tries a variant of the same phrase.
export class UnresolvedDate {
  readonly kind = 'unresolved' as const

  constructor(readonly reason: string) {}
}
