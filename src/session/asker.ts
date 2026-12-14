// One asker per session, held so the plugin can hand the engine a question
// before the panel has subscribed to it (NFR5). Unlike the channels above, it
// reads an answer back, which is what the publisher's one-way callbacks cannot
// do.
export class Asker<Request, Answer> {
  private askPanelFn: ((request: Request) => Promise<Answer>) | null = null

  constructor(private whenNobodyListens: Answer) {}

  subscribe(listenerFn: (request: Request) => Promise<Answer>): () => void {
    this.askPanelFn = listenerFn
    return () => (this.askPanelFn = null)
  }

  // A question nobody can see is one nobody answered, so the fallback stands in
  // rather than the turn parking on a promise no panel will settle (NFR1).
  ask(request: Request): Promise<Answer> {
    return this.askPanelFn?.(request) ?? Promise.resolve(this.whenNobodyListens)
  }
}
