// What one chat reply was charged in tokens.
export class TokenUsage {
  constructor(
    readonly prompt: number,
    readonly completion: number,
  ) {}
}
