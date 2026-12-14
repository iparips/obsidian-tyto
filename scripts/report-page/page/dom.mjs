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
