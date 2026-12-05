// Cancels a run that passes its limit. The cancel aborts the request in flight,
// which is where a run hangs, so the turn then ends as cancelled.
export class RunTimeLimit {
  private passed = false
  private readonly timer: ReturnType<typeof setTimeout>

  constructor(limitMs: number, cancelFn: () => void) {
    this.timer = setTimeout(() => {
      this.passed = true
      cancelFn()
    }, limitMs)
  }

  clear(): void {
    clearTimeout(this.timer)
  }

  hasPassed(): boolean {
    return this.passed
  }
}
