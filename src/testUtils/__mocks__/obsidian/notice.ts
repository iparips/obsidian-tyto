export class Notice {
  messageEl = document.createElement('div')
  hidden = false

  constructor(
    public message: string,
    public duration?: number,
  ) {
    NOTICES.push(this)
  }

  hide(): void {
    this.hidden = true
  }
}

// What a test reads back, since Obsidian's own notices have no other handle.
export const NOTICES: Notice[] = []
