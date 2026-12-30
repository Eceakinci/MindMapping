# Architecture

The parts of the app and how they work together. What one file does is described at its top.

- **Next.js**: builds the site as static files. why: no server to run, so it can be hosted anywhere
- **React and TypeScript**: the screens and their logic. why: typed data catches mistakes before the app runs
- **Container queries (CSS)**: the three layouts. why: they follow the app's frame, so the dev tools can preview a phone on a PC
- **Web Speech API**: reads words aloud. why: part of the browser, no audio files needed

## Folders

```text
app/                page.tsx (state and all actions), globals.css (layouts), layout.tsx
data/               samples, tales (tales-*.json), word forms by type (grammar-*.json) and older formats, as JSON
documentation/      these pages
public/             files served as they are
src/
    components/     what is on screen; gets its data from page.tsx
    data/ui.ts      the fixed lists: menu, word types, stages, languages, samples, tales, texts
    icons/          own icons
    styles/         one CSS file per style, and the list of them
    utils/          the rules, without any screen
docs/               the built site; made by the build, not in git here
```

## How the parts work together

```text
data/*.json, imported file, browser storage
        |  storage.ts reads and checks them
        v
app/page.tsx  ---- holds words, statistics, settings
        |  review.ts   what is due, what is new
        |  lesson.ts   the test questions
        |  stats.ts    counts per day, active days, vocabulary
        |  speech.ts   voices
        v
src/components/  ---- show it and report what the user does
        |  grammar.ts  the type of each word in a text, for TypedText.tsx
        |  tales.ts    the words of a tale and the sentence around one, for ReadPanel.tsx
        |
        v
app/page.tsx changes the words; storage.ts saves them, if saving is on
```

- a component never saves or changes a word itself: it calls a function from `page.tsx`
- only one place writes to the browser, and only while the user has saving on
- a running lesson is a list of positions in the words; everything that adds, removes or replaces words ends it, so the positions stay right

## Design choices

- **State in one file (`page.tsx`)**
    - problem: words, statistics and settings change together, e.g. an answer changes a level and a count
    - alternative: a state library. More code and a dependency, for one page
    - cost: `page.tsx` is the longest code file, about 570 lines
    - reconsider when a second page needs the same data
- **Data apart from logic (`src/data/ui.ts`)**
    - a new language or word type is an entry in a list, not a change in several components
    - see [extending.md](extending.md)
- **Styles apart from layouts**
    - a style sets variables only, `app/globals.css` uses them
    - so a style can't break a layout, and a layout works in every style
- **Browser storage instead of a database**
    - words stay with the user, and nobody has to run or protect a server
    - cost: no sync between devices; the export file moves words by hand
    - a database is on the roadmap
- **Word types looked up in lists (`grammar.ts`, `TypedText.tsx`)**
    - problem: a sentence is plain text; nothing says which word is a verb
    - alternative: grammar software. A large download per language, and mistakes nobody can correct in a file
    - cost: words missing in `data/grammar-*.json` stay plain, and a word with two types gets the usual one
    - `TypedText.tsx` gets the setting through a React context, so the components between don't pass it on
- **Tales stored in the app (`data/tales-*.json`)**
    - problem: reading needs texts, and Wikisource has them for every language
    - alternative: load them live. Every page view would go to a server, random pages are rarely stories, and too many quick requests are refused
    - cost: a small choice, and the tales make the app larger, about 75 kB before compression
    - reconsider for a search that the user switches on
- **A tale is cut into parts of up to about 230 characters**
    - so a part fits on a phone without scrolling, and its translation stands next to it
- **Raw counts in the statistics**
    - days and stages can be added up; shares such as `correct / (correct + missed)` can't
    - one row per day: weeks follow from days, but not the other way round
    - cost: up to 4 rows per language and active day, about 100 characters each
    - whoever shows them works out the share
- **Voices of the device instead of audio files**
    - works for every word, also the ones users add
    - cost: it depends on the device, see [voice.md](../usage/voice.md)

## Checking a change

There are no automated tests in the repository yet. Before a commit:

```bash
# Check the types; no output means no errors
npx tsc --noEmit --incremental false
```

- look at the change on a phone, tablet and PC size: the dev tools at the bottom right switch between them during development
- look at it in every style, light and dark

## Changes

- 2026-12-30 — tales, `tales.ts` and `ReadPanel.tsx`
- 2026-12-30 — word forms by type, `grammar.ts` and `TypedText.tsx`
- 2026-12-30 — statistics are counted per day instead of per week
- 2026-12-30 — created
