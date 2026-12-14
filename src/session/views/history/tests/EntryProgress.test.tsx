import { describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/preact'
import { EntryProgress } from '../EntryProgress'
import { TurnSpendReport, TurnWaitReport } from '../../../models/panel-state'
import { aProgressLine } from '../../../../testUtils/panel-entries'

const aSpend = (used: number, budget = 20): TurnSpendReport => ({ used, budget })

describe('EntryProgress', () => {
  // The reported symptom: a panel of 22 rows against a budget of 20. The rows
  // are progress lines and the budget counts turn steps, so the summary names
  // the spend and leaves the row count to the list it opens (D6).
  describe('when the turn has spent some of its budget', () => {
    it('names what the turn spent and what the budget is', () => {
      render(
        <EntryProgress
          lines={[aProgressLine('Searched', 'milk'), aProgressLine('Read', '')]}
          target={null}
          spend={aSpend(1)}
        />,
      )

      expect(screen.getByText('1 of 20 steps used')).toBeTruthy()
    })

    // A batch of four calls publishes four rows and is charged one round-trip
    // plus three halves, so the two numbers differ by design.
    it('names fewer steps than rows when the turn batched its calls', () => {
      render(
        <EntryProgress
          lines={[
            aProgressLine('Grepped', 'a'),
            aProgressLine('Grepped', 'b'),
            aProgressLine('Grepped', 'c'),
            aProgressLine('Grepped', 'd'),
          ]}
          target={null}
          spend={aSpend(3)}
        />,
      )

      expect(screen.getByText('3 of 20 steps used')).toBeTruthy()
    })

    it('names the budget the user set rather than the default', () => {
      render(
        <EntryProgress lines={[aProgressLine('Read', '')]} target={null} spend={aSpend(2, 40)} />,
      )

      expect(screen.getByText('2 of 40 steps used')).toBeTruthy()
    })
  })

  // A record written before the spend was published, and a turn whose first
  // charge has not landed, both have lines and no spend.
  describe('when the turn has no spend to name', () => {
    // The setup lines publish before the first model call, so a count here
    // showed for a moment and was then replaced by the budget, which read as
    // the number correcting itself.
    it('says it is working rather than counting rows the budget will replace', () => {
      render(
        <EntryProgress
          lines={[aProgressLine('Searched', 'milk'), aProgressLine('Read', '')]}
          target={null}
        />,
      )

      expect(screen.getByText('working')).toBeTruthy()
    })

    it('counts no rows, whatever the list holds', () => {
      render(<EntryProgress lines={[aProgressLine('Searched', 'milk')]} target={null} />)

      expect(screen.queryByText(/line/)).toBeNull()
    })
  })

  describe('when the turn waited on providers', () => {
    const aWait = (calls: number, waitedMs: number): TurnWaitReport => ({ calls, waitedMs })

    const headerOf = (wait?: TurnWaitReport, transcriptionMs?: number, refused = false) =>
      render(
        <EntryProgress
          lines={[aProgressLine('Searched', 'milk', { refused })]}
          target={null}
          spend={aSpend(4)}
          wait={wait}
          transcriptionMs={transcriptionMs}
        />,
      ).container.querySelector('summary')?.textContent

    it('shows the header without it when the wait is under 10 s', () => {
      expect(headerOf(aWait(2, 9999))).toBe('4 of 20 steps used')
    })

    it('appends the wait across the calls when it reaches 10 s', () => {
      expect(headerOf(aWait(2, 10_000))).toBe('4 of 20 steps used, waited 10 s across 2 calls')
    })

    it('adds the transcription to the time and counts it as a call when the turn was spoken', () => {
      expect(headerOf(aWait(4, 94_000), 6000)).toBe(
        '4 of 20 steps used, waited 1 m 40 s across 5 calls',
      )
    })

    it('says call rather than calls when there was one', () => {
      expect(headerOf(aWait(1, 12_000))).toBe('4 of 20 steps used, waited 12 s across 1 call')
    })

    it('names minutes and seconds when the wait passes a minute', () => {
      expect(headerOf(aWait(3, 75_500))).toBe('4 of 20 steps used, waited 1 m 15 s across 3 calls')
    })

    it('names the minutes alone when the wait is a whole minute', () => {
      expect(headerOf(aWait(3, 120_000))).toBe('4 of 20 steps used, waited 2 m across 3 calls')
    })

    it('puts the wait after the refusals when the turn refused a step', () => {
      expect(headerOf(aWait(2, 10_000), undefined, true)).toBe(
        '4 of 20 steps used, 1 refused, waited 10 s across 2 calls',
      )
    })

    // The transcription alone would undercount a turn whose calls went unrecorded.
    it('shows no wait when the turn was recorded before the wait, whatever the transcription took', () => {
      expect(headerOf(undefined, 30_000)).toBe('4 of 20 steps used')
    })
  })

  describe('when the turn refused a call', () => {
    it('counts the refusals beside the spend, since that is why the list is opened', () => {
      render(
        <EntryProgress
          lines={[
            aProgressLine('Searched', 'milk'),
            aProgressLine('Refused', 'cap', { refused: true }),
          ]}
          target={null}
          spend={aSpend(2)}
        />,
      )

      expect(screen.getByText('2 of 20 steps used, 1 refused')).toBeTruthy()
    })

    it('marks the refused row so it stands out from the muted rest', () => {
      const { container } = render(
        <EntryProgress
          lines={[aProgressLine('Refused', 'cap', { refused: true })]}
          target={null}
        />,
      )

      expect(container.querySelector('.tyto-progress-refused')).not.toBeNull()
    })

    it('leaves an ordinary row unmarked', () => {
      const { container } = render(
        <EntryProgress lines={[aProgressLine('Searched', 'milk')]} target={null} />,
      )

      expect(container.querySelector('.tyto-progress-refused')).toBeNull()
    })
  })

  describe('when the list is rendered', () => {
    it('renders a row per step in the order they ran', () => {
      const { container } = render(
        <EntryProgress
          lines={[aProgressLine('Searched', 'milk'), aProgressLine('Grepped', 'eggs')]}
          target={null}
        />,
      )

      const rows = container.querySelectorAll('.tyto-entry-progress-lines li')

      expect([...rows].map((row) => row.textContent)).toEqual(['Searchedmilk', 'Greppedeggs'])
    })

    // A batched step draws a row per call, so numbering them counts something
    // other than what the summary's budget counts: twenty-one rows against a
    // budget of twenty read as arithmetic that does not add up.
    it('leaves the rows unnumbered, since a row is not a turn step', () => {
      const { container } = render(
        <EntryProgress lines={[aProgressLine('Searched', 'milk')]} target={null} />,
      )

      expect(container.querySelector('.tyto-entry-progress-lines')?.tagName).toBe('UL')
    })
  })

  // The turn names its target at the top, so only a line acting elsewhere has
  // news worth a name (D2).
  describe('when a line names the note it acted on', () => {
    const noteIn = (container: Element) =>
      container.querySelector('.tyto-progress-note')?.textContent ?? null

    it('names no note when the line acted on the turns target', () => {
      const { container } = render(
        <EntryProgress
          lines={[aProgressLine('Read', '', { note: 'Lists/shopping.md' })]}
          target="Lists/shopping.md"
        />,
      )

      expect(noteIn(container)).toBeNull()
    })

    it('names the note when the line acted on another', () => {
      const { container } = render(
        <EntryProgress
          lines={[aProgressLine('Read', '', { note: 'Lists/todo.md' })]}
          target="Lists/shopping.md"
        />,
      )

      expect(noteIn(container)).toBe('Lists/todo.md')
    })

    it('names none when the line touched no note at all', () => {
      const { container } = render(
        <EntryProgress
          lines={[aProgressLine('Globbed', 'Lists/* — 2 notes')]}
          target="Lists/shopping.md"
        />,
      )

      expect(noteIn(container)).toBeNull()
    })

    // An unbound session has no target to match, so a line that touched a note
    // has news and says it.
    it('names every line that carries a note when the turn is on none', () => {
      const { container } = render(
        <EntryProgress
          lines={[aProgressLine('Read', '', { note: 'Lists/todo.md' })]}
          target={null}
        />,
      )

      expect(noteIn(container)).toBe('Lists/todo.md')
    })
  })

  // A write that went to the file costs the cursor and may cost undo, and the
  // user needs to know which edit and which note rather than reading a warning
  // below the list that names neither.
  describe('when an edit went straight to the file', () => {
    const directEdit = () =>
      aProgressLine('Edit', 'applied', { note: 'Lists/shopping.md', wroteDirect: true })

    it('says the write did not go through the editor', () => {
      const { container } = render(
        <EntryProgress lines={[directEdit()]} target="Lists/shopping.md" />,
      )

      expect(container.querySelector('.tyto-progress-direct')?.textContent?.trim()).toBe(
        'Undo not available',
      )
    })

    // D2: a mismatched file is not a moved tab, so the line covers both by
    // naming neither. The consequence is what the reader can act on.
    it('names no cause for the write having gone direct', () => {
      const { container } = render(
        <EntryProgress lines={[directEdit()]} target="Lists/shopping.md" />,
      )

      expect(container.querySelector('.tyto-progress-direct')?.textContent).not.toContain('because')
    })

    // The rule that hides a matching note is overridden here: this is the edit
    // the user may have to undo by hand, so it names where it landed.
    it('names the note even where it matches the turns target', () => {
      const { container } = render(
        <EntryProgress lines={[directEdit()]} target="Lists/shopping.md" />,
      )

      expect(container.querySelector('.tyto-progress-note')?.textContent).toBe('Lists/shopping.md')
    })

    // The spans abut in the markup and are spaced by margins, so the assertion
    // reads the parts rather than one string with whitespace it does not have.
    it('reads as one sentence, with only the warning set apart', () => {
      const { container } = render(
        <EntryProgress lines={[directEdit()]} target="Lists/shopping.md" />,
      )

      expect(
        [...(container.querySelector('li')?.children ?? [])].map((at) => at.textContent),
      ).toEqual(['Edit', 'applied', 'directly.', 'Undo not available', 'Lists/shopping.md'])
    })

    it('leaves an edit through the editor unmarked', () => {
      const { container } = render(
        <EntryProgress
          lines={[aProgressLine('Edit', 'applied', { note: 'Lists/shopping.md' })]}
          target="Lists/shopping.md"
        />,
      )

      expect(container.querySelector('.tyto-progress-direct')).toBeNull()
    })

    it('counts no refusal for it, since the write worked', () => {
      render(<EntryProgress lines={[directEdit()]} target="Lists/shopping.md" spend={aSpend(1)} />)

      expect(screen.getByText('1 of 20 steps used')).toBeTruthy()
    })
  })
})
