// What a request lets the model do with the tools it lists.
export type ToolChoice = 'auto' | 'none'

export interface ToolSchema {
  name: string
  description: string
  parameters: ToolParameters
}

// The JSON schema one tool takes. Named rather than Record<string, unknown>
// because the catalogue adds a property and a required name to it, which a bag
// of unknowns cannot express.
export interface ToolParameters {
  type: string
  properties: Record<string, unknown>
  required: string[]
}
