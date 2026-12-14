export class Setting {
  // createDiv is Obsidian's own extension of HTMLElement, which happy-dom lacks.
  readonly settingEl = Object.assign(document.createElement('div'), {
    createDiv: () => this.settingEl.appendChild(document.createElement('div')),
  })

  constructor(public containerEl: HTMLElement) {}
  addButton(): this {
    return this
  }
  setClass(cls: string): this {
    this.settingEl.classList.add(cls)
    return this
  }
}
