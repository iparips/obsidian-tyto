import { ToolChoice, ToolSchema } from './tool-schema'

// The tools one request lists, and whether the model may call them. Listed
// even when none may be called, so a request matches the turn's others.
export class OfferedTools {
  private constructor(
    readonly schemas: readonly ToolSchema[],
    readonly choice: ToolChoice,
  ) {}

  static of(schemas: readonly ToolSchema[], choice: ToolChoice = 'auto'): OfferedTools {
    return new OfferedTools(schemas, choice)
  }
}
