<h1 align="center">
    Mind Mapping
</h1>

<p align="center">
    A project for self-directed vocabulary expansion that also tracks statistics and incorporates general computer science concepts. An experimental, evolving project for exploring and learning along the way.
</p>

<p align="right">
    <img alt="Start Date" src="https://img.shields.io/badge/project_start-28_Aug_2025-blue" />
    <img alt="Last Update" src="https://img.shields.io/github/last-commit/eceakinci/MindMapping" />
</p>

------------------------------------------------------------------------------------------

## Features

- [x] Basic data manipulation through create / delete / update / delete functions
- [x] Json import / export
- [x] Layouts for mobile, tablet and PC
- [x] Switchable styles, each in light and dark
- [x] Daily review with spaced repetition, in four stages: alphabet, words, phrases, sentences
- [x] Words read aloud by a voice of the device, where it has one
- [x] Tips for choosing the word type and the gender or article
- [x] English, French, German and Russian, each with a sample; translations are in English, the English sample explains words in simple English
- [x] Weekly statistics in the exported file: new words, right and missed answers
- [x] A free note per word: your own language, or anything that helps you remember
- [x] Train one language at a time and switch without losing the other
- [x] Settings with a gear button or Esc: style, theme, language, new words per day, list of keys
- [x] The user decides whether words are saved in the browser


------------------------------------------------------------------------------------------

## Roadmap 
- [ ] Database interaction
- [ ] Graphs for the statistics
- [ ] Grammar stage



------------------------------------------------------------------------------------------

## Setup and run for developers

### Prerequisites
- **Git**: [Install Git](https://git-scm.com/downloads) for cloning repositories.
- **Node**: [Install Node](https://nodejs.org/en/download) for creating and installing the project.

### Steps

```bash
# Clone repository
git clone <repository-url>
cd <repository-folder>

# Install project
npm install

# Run development environment
npm run dev
```

------------------------------------------------------------------------------------------

## How learning works

First choose the language to train. Its words then come from the sample, from your own file, or from what you create. Every screen shows only that language; switch it in **Data**.

**Study** is the daily review. Pick a stage, try to remember the meaning, press **Show**, then say honestly whether you knew it.

| Answer | What happens |
|---|---|
| Knew it | The word moves up one level and comes back after 1, 3, 7, 14, then every 30 days |
| Missed | The word drops to level 0 and comes back in the same session |

- Each stage gives you up to 10 new words a day (5, 10, 15 or 20, in the settings); **Learn more** adds others.
- The type of a word decides its stage: letters, phrases and sentences have their own, everything else is in Words.
- The alphabet comes with the sample; letters can be updated but not created. Lists without letters don't show that stage.
- A coloured square marks the word type: noun, verb, adjective, adverb, or small word (article, pronoun, preposition, number, other). Coloured text always means gender or article.
- On a keyboard: Space shows the answer, 1 is missed, 2 is knew it. **Settings > Keys** lists all shortcuts.
- **Listen** uses voices installed on your device only, so no text is sent to a server. Without a voice for the language, the app says so.
- **Browse** shows all words with their answers, without changing any level.

The levels are part of each word, so they are saved and exported with your data. The rules are in `src/utils/review.ts`.

------------------------------------------------------------------------------------------

## Your data

Words stay on your device. The **Data** screen decides what happens to them:

- **Save in this browser**: off at first. While it is on, every change is kept in this browser. Switching it off removes the saved copy; the open words stay until you close the page.
- **Export as JSON** / **Import JSON**: keep your words as a file, or continue from one. An import replaces only the words of the languages in the file; words keep their level if the file has none for them.
- **Erase from this browser**: removes the saved copy and the open words.

The page warns you before closing with changes that are neither saved nor exported.

### Samples

| File | Content |
|---|---|
| `data/sample-ru-alphabet.json` | The 33 Russian letters with their sound and an example word |
| `data/sample-ru.json` | 50 Russian words with stress, gender, translations and an example |
| `data/sample-ru-phrases.json` | 15 Russian phrases and 15 everyday sentences |
| `data/sample-fr.json` | 80 French entries: 50 words with gender, 15 phrases, 15 sentences |
| `data/sample-en.json` | 80 English entries with simple meanings: 50 words, 15 phrases, 15 sentences |
| `data/sample-de.json` | 80 German entries: 50 words with article, 15 phrases, 15 sentences |
| `data/data-1.0.json`, `data/data-1.1.json` | Older formats with 10 German words; not loaded by the app, but can be imported |

All samples were written by an AI model and are not yet checked by a speaker of the language. The Russian sample loads all three of its files. Loading a sample only adds words you don't have; your own words, notes and levels stay.

The samples hold only what everyone can use. Your own language goes into **In your words** (`note` in the file). Files named `data/personal-*` are ignored by git, so you can keep personal word lists there and load them with **Import JSON**:

```json
[
  { "language": "ru", "type": "noun", "gender": "f", "word": "вода́", "translations": { "en": "water" }, "note": "your words here", "example": "Я пью во́ду." }
]
```

In older files, translations other than English become the note.

### Statistics

The export holds the words as `data` and the statistics as `stats`, one row per week, language and stage:

```json
{ "week": "2026-12-28", "language": "ru", "stage": "words", "new": 10, "correct": 42, "missed": 8, "added": 2 }
```

| Field | Meaning |
|---|---|
| `week` | The Monday the week starts on |
| `new` | Words studied for the first time |
| `correct`, `missed` | Answers in Study; a word asked twice counts twice |
| `added` | Words you created yourself |

The share of right answers is `correct / (correct + missed)`. An import replaces the statistics of a language only if the file has some for it.

Samples are listed in `src/data/ui.ts`.

------------------------------------------------------------------------------------------

## Styles

A style is one CSS file with colours, font and shapes for light and dark. It holds no layout and no data. `--tone-1` to `--tone-3` colour gender and article, `--type-...` the word types; keep the two sets apart.

1. Copy `src/styles/plain.css` and change the name in `data-style="..."` and the values.
2. Import and list it in `src/styles/index.ts`.

The palette button in the header switches between the listed styles; the settings list them all.

------------------------------------------------------------------------------------------

## Version

| Place | How it gets the version |
|---|---|
| `package.json` | by hand; the main source, follows the newest entry of the changelog |
| `package-lock.json` | by hand (two lines at the top), or with `npm install` |
| Version line in the app | from `package.json` when the site is built, with the build date |

------------------------------------------------------------------------------------------

## References