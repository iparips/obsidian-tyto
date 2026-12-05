// A malformed case is the author's error, so it names the field rather than failing a run.
export class CaseFieldError extends Error {
  constructor(field: string, reason: string) {
    super(`${field}: ${reason}`)
  }
}
