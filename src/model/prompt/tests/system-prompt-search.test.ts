import { describe, expect, it } from 'vitest'
import { systemPromptText, withSearch } from '../../../testUtils/model/system-prompt-texts'

describe('the prompt messages', () => {
  describe('when search is enabled', () => {
    it('states that a search never changes the edited note when search is enabled', () => {
      expect(withSearch()).toContain('Searching never changes')
    })

    it('tells the model to run several searches as several tool calls in one step', () => {
      expect(withSearch()).toContain('make them as several tool calls in one step')
    })

    it('states that an empty search is reported rather than answered', () => {
      expect(withSearch()).toContain('When a search finds nothing, say so.')
    })

    it('tells the model to list the tags before suggesting one', () => {
      expect(withSearch()).toContain("List the vault's tags with list_tags before suggesting")
    })

    describe('the grepping rule', () => {
      it("tells the model to read the tags a grep's result ends with", () => {
        expect(withSearch()).toContain(
          "A grep result ends with the vault's tags its pattern matched, under matching",
        )
      })

      it('no longer asks for list_tags before the first topic grep', () => {
        expect(withSearch()).not.toContain('Before the first grep for a topic in a turn')
      })

      it('asks for sort note_name_date on a question about the last time', () => {
        expect(withSearch()).toContain('is one grep with sort note_name_date')
      })

      it("requires exclude_path_pattern on every grep for a question about the user's own life", () => {
        expect(withSearch()).toContain(
          "Every grep for a question about the user's own life, the first included, sends\n  exclude_path_pattern.",
        )
      })

      it('tells it to grep again without the exclusion before reporting a topic absent', () => {
        expect(withSearch()).toContain('grep once more without it before')
      })

      it('tells it to add a branch as its prefix, without the #', () => {
        expect(withSearch()).toContain('each without its #')
        expect(withSearch()).toContain('health/, rather than each tag under it')
      })

      it('tells it to grep the whole span in one call for the word and its synonyms', () => {
        expect(withSearch()).toContain('challeng|hard|difficult|struggl|tough')
      })

      it('tells it to answer from that grep rather than read the span to make sure of it', () => {
        expect(withSearch()).toContain('the rest of the span to make sure of it')
      })

      it('still sends a question no word stands for to read the notes, listed by a span grep', () => {
        expect(withSearch()).toContain(
          "list the span's notes with a paths_only grep for . with from and\n  to, and read them with read_note",
        )
      })

      it('sends a judgement question to a reflection tag, kept out of a word alternation', () => {
        expect(withSearch()).toContain("Never add it to a word's alternation")
      })

      it("says a tag's grep returns the lines carrying tags beneath it", () => {
        expect(withSearch()).toContain(
          'A grep for a tag already returns every line carrying a tag beneath it',
        )
      })

      it('says never to grep a tag beneath one already grepped over the same span', () => {
        expect(withSearch()).toContain(
          'Never grep a tag beneath one you already grepped over the same\n  span',
        )
      })

      it("keeps a reflection tag out of the word alternation's matching-tags rule", () => {
        expect(withSearch()).toContain(
          "any tag a grep's matching tags showed you other\n  than a reflection tag, which keeps a grep of its own",
        )
      })

      it('scopes answering from the grep to a question a word answers', () => {
        expect(withSearch()).toContain(
          '- For a question a word answers, answer from what its grep found with',
        )
      })

      it('sends a list-and-read only where the vault has no reflection tag', () => {
        expect(withSearch()).toContain(
          'Where the vault has no reflection tag for the rule below to use,',
        )
      })

      it('asks a judgement question for the tag grep and a word grep in the same step', () => {
        expect(withSearch()).toContain(
          'In the same step, grep the\n  span once more for one alternation of the words such a line would use',
        )
      })

      it('reads every note in one read_note call under 30, and answers from excerpts at 30 or more', () => {
        expect(withSearch()).toContain(
          'they returned fewer than 30 notes between them, read every one in a single\n' +
            '  read_note call with paths, then answer from the notes rather than the\n' +
            '  excerpts. Where they returned 30 or more, answer from the excerpts.',
        )
      })

      it('reads in full a row with matches outside its excerpt', () => {
        expect(withSearch()).toContain(
          'A row reading (3 matches, 2 outside the excerpt) holds more than its excerpt\n' +
            '  shows. Read such a note in full before judging what it says.',
        )
      })

      it('ends a judgement answer on the count of notes neither grep returned', () => {
        expect(withSearch()).toContain(
          '10 of the 24 notes matched neither search and were not read.',
        )
      })
    })

    it("tells the model to suggest only tags the list or a grep's matching tags returned", () => {
      expect(withSearch()).toContain(
        "only tags that call or a grep's matching tags returned this turn",
      )
    })

    it('states the order to try when search is enabled', () => {
      expect(withSearch()).toContain('Reach a note in this order:')
    })

    it('tells the model to glob before guessing a title, with no date in the rule', () => {
      expect(withSearch()).toContain(
        'Never spell out a title you have not seen. Once a glob has returned notes,\n' +
          '  their names are the vault format',
      )
    })

    // Two rounds of prompt failed on this arithmetic, so the rule names the
    // tool rather than telling the model how to do the sum.
    it('sends a date the user spoke to resolve_date rather than working it out', () => {
      expect(withSearch()).toContain(
        'Never work out a date yourself. When the user names a day or a span in words',
      )
    })

    it('mentions search_vault nowhere, since it no longer exists', () => {
      expect(withSearch()).not.toContain('search_vault')
    })

    it('states choosing in the order to try, between grepping and opening', () => {
      expect(withSearch()).toContain('offer what you found with choose_note; open what the user')
    })

    it('tells the model one candidate is still the user to offer', () => {
      expect(withSearch()).toContain('Offer even a single candidate:')
    })

    it('tells the model to open no note the user has not picked', () => {
      expect(withSearch()).toContain('Never open a note the user has not picked.')
    })

    it('tells the model to ask what they meant only after a shortlist is declined', () => {
      expect(withSearch()).toContain(
        'Only after the user declines every note you offered, ask what they meant',
      )
    })

    // The decline rule once ended "searching again spends the turn", unbound to
    // the decline. Read as a standing rule, it told the model searching was
    // costly and it asked rather than searched.
    it('never calls searching a cost, so the model does not ask rather than search', () => {
      expect(withSearch()).not.toContain('spends the turn')
    })

    it('tells the model to search before asking where a note is', () => {
      expect(withSearch()).toContain('Search before you ask.')
    })

    // The model was refused an unchosen open, then asked the user in prose for
    // permission they had already given by asking. The refusal names the tool;
    // the prompt has to say that asking is not the alternative.
    it('tells the model to call choose_note when an open is refused as unchosen', () => {
      expect(withSearch()).toContain('Call choose_note with that path and')
    })

    it('tells the model a refused open is not a request for permission', () => {
      expect(withSearch()).toContain('not telling you to ask the user in prose')
    })

    // Week-* matched nothing, because a glob matches notes and Week-35 is a
    // folder. The rule that produced it said only "ends in *".
    it('tells the model its first glob ends in a slash-star, not a partial name', () => {
      expect(withSearch()).toContain(
        'A glob matches notes, never folders. Listing a folder ends in /*.',
      )
    })

    // An answer came back naming its notes as bare dates in brackets, which no
    // reader can click. The inline link is the only place an answer says where
    // a claim came from, so the rule names the forms that are not one.
    it('tells the model a note named in any other form is uncited', () => {
      expect(withSearch()).toContain('A claim naming a note in\nany other form is uncited')
    })

    // The citing rules sat under answer_from_search, so a turn that grepped and
    // then answered in its closing reply cited nothing: it named six notes as
    // bare dates and left the reader no link to any of them.
    it('tells the model the citing rules hold for a reply as well as the tool', () => {
      expect(withSearch()).toContain('The citation rules below hold for every answer drawn from a')
    })

    it('tells the model the sources argument is not shown beside the answer', () => {
      expect(withSearch()).toContain('it is not shown beside the answer')
    })

    // The same answer ran its themes together as bold-dash paragraphs, which
    // reads as one block rather than as a theme the user can scan to.
    it('tells the model to write a multi-theme answer as a bullet list', () => {
      expect(withSearch()).toContain('bullet list, one bullet per')
    })

    // Without a bound, a lead-in grows into the reasoning the answer is
    // already told to leave out.
    it('tells the model the lead-in is one sentence naming what the answer covers', () => {
      expect(withSearch()).toContain('one sentence saying what the answer covers')
    })
  })

  describe('when search is disabled', () => {
    it('omits the search section when search is disabled', () => {
      const prompt = systemPromptText()

      expect(prompt).not.toContain('Reach a note in this order:')
    })

    // The tagging rules sit inside the search section, so a vault with search
    // off is told nothing about a tool it is not offered.
    it('says nothing about tags', () => {
      expect(systemPromptText()).not.toContain('list_tags')
    })
  })
})
