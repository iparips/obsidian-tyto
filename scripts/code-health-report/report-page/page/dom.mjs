const SVG_NS = 'http://www.w3.org/2000/svg'

// Builds elements with textContent and attributes only, so tool text stays inert.
export class Dom {
  static create(tag, props = {}, children = []) {
    return Dom.fill(document.createElement(tag), props, children)
  }

  static createSvg(tag, props = {}, children = []) {
    return Dom.fill(document.createElementNS(SVG_NS, tag), props, children)
  }

  // A prop starting with on adds a listener, text sets textContent, any other an attribute.
  static fill(element, props, children) {
    Object.entries(props).forEach(([key, value]) => Dom.setProp(element, key, value))
    element.append(...children)
    return element
  }

  static setProp(element, key, value) {
    if (key.startsWith('on')) return element.addEventListener(key.slice(2), value)
    if (key === 'text') return (element.textContent = value)
    return element.setAttribute(key, String(value))
  }

  static truncate(text, room) {
    return text.length > room ? `${text.slice(0, room - 1)}…` : text
  }

  // Copies a repo-relative path, which an IDE's go-to-file takes as pasted.
  static createCopyButton(path) {
    const icon = Dom.createSvg('svg', { width: 12, height: 12, viewBox: '0 0 12 12' }, [
      Dom.createSvg('rect', { x: 3.5, y: 3.5, width: 7, height: 7, rx: 1.5 }),
      Dom.createSvg('path', { d: 'M8.5 1.5h-6a1 1 0 0 0-1 1v6' }),
    ])
    const button = Dom.create('button', { class: 'copy', title: `Copy ${path}` }, [icon])
    button.addEventListener('click', (event) => {
      event.stopPropagation()
      navigator.clipboard.writeText(path).then(
        () => Dom.flash(button, 'copied'),
        () => Dom.flash(button, 'failed'),
      )
    })
    return button
  }

  static flash(button, state) {
    button.classList.add(state)
    setTimeout(() => button.classList.remove(state), 1200)
  }

  static createNote(text) {
    return Dom.create('p', { class: 'note', text })
  }

  static createNotRun(input) {
    const note = input.note ? `: ${input.note}` : ''
    return Dom.createNote(`Did not run. Step ${input.step} ${input.outcome}${note}.`)
  }

  static formatValue(cell) {
    if (cell.state === 'notRun') return 'not run'
    if (cell.state === 'notInScope') return '–'
    return Number.isInteger(cell.value) ? String(cell.value) : cell.value.toFixed(1)
  }
}
