# Data and samples

Where your words are, what the files hold and what is counted.

## Your data

Words stay on your device. The **Data** screen decides what happens to them:

- **Save in this browser**: off at first. While it is on, every change is kept in this browser. Switching it off removes the saved copy; the open words stay until you close the page.
- **Export as JSON** / **Import JSON**: keep your words as a file, or continue from one. An import replaces only the words of the languages in the file; words keep their level if the file has none for them.
- **Erase from this browser**: removes the saved copy and the open words.

The page warns you before closing with changes that are neither saved nor exported.

## Samples

| File | Content |
|---|---|
| `data/sample-ru-alphabet.json` | The 33 Russian letters with their sound and an example word |
| `data/sample-ru.json` | 50 Russian words with stress, gender, translations and an example |
| `data/sample-ru-phrases.json` | 15 Russian phrases and 15 everyday sentences |
| `data/sample-fr.json` | 80 French entries: 50 words with gender, 15 phrases, 15 sentences |
| `data/sample-en.json` | 80 English entries with simple meanings: 50 words, 15 phrases, 15 sentences |
| `data/sample-de.json` | 80 German entries: 50 words with article, 15 phrases, 15 sentences |
| `data/sample-fi.json` | 80 Finnish entries: 50 words, 15 phrases, 15 sentences. Nouns have no gender and no article |
| `data/sample-is.json` | 80 Icelandic entries: 50 words with gender, 15 phrases, 15 sentences |
| `data/sample-is-alphabet.json` | The 10 Icelandic letters English lacks, with their sound and an example word |
| `data/grammar-ru.json`, `-fr`, `-en`, `-de`, `-fi`, `-is` | No samples: word forms by type, for **Colour words by type**. How to add some is in [extending.md](../development/extending.md#word-forms) |
| `data/data-1.0.json`, `data/data-1.1.json` | Older formats with 10 German words; not loaded by the app, but can be imported |

All samples and word forms were written by an AI model and are not yet checked by a speaker of the language. The Russian and Icelandic samples load all of their files. Loading a sample only adds words you don't have; your own words, notes and levels stay.

## File format

A file is a list of words:

```json
[
  { "language": "ru", "type": "noun", "gender": "f", "word": "вода́", "translations": { "en": "water" }, "note": "your words here", "example": "Я пью во́ду." }
]
```

| Field | Meaning |
|---|---|
| `word` | The word itself; the only field every entry needs |
| `language` | `en`, `fr`, `de`, `ru`, `fi` or `is`; without it the app guesses Russian from Cyrillic letters, and German otherwise |
| `type` | noun, verb, letter, phrase and so on; decides the stage |
| `article`, `gender` | For nouns: `der`, `die`, `das` in German; `m`, `f`, `n` in French, Russian and Icelandic |
| `translations` | The English meaning as `en` |
| `note` | Your own language, or anything that helps you remember; **In your words** in the app |
| `example` | A sentence with the word |
| `progress` | Written by the app: `level`, the dates `due` and `started`, the time `last`, and `recent`, the last 10 rounds with the newest at the end, e.g. `"1101111111"` |

- the language can also stand once for the whole file: `{ "meta": { "language": "ru" }, "data": [ ... ] }`
- fields the app doesn't know are kept and exported again
- exports have version 1.5; files of older versions can still be imported
- in older files, translations other than English become the note
- the samples hold only what everyone can use, so your own notes belong in your own file
- files named `data/personal-*` are ignored by git: keep personal lists there and load them with **Import JSON**

## Statistics

**Data > Statistics** shows them for the language you train:

- **Active days**: days with at least one answer, how many in a row now, and the longest row. Today only breaks the row once it is over
- **Calendar**: the last 12 weeks; the darker a day, the more answers. Point at a day or select it for its answers, share right and new words
- **Vocabulary**, without letters:
    - **In your list**: all words, phrases and sentences
    - **Learned**: right in the test of their lesson
    - **Effective**: right in at least 8 of the last 10 rounds, or the same share (80%) from 5 rounds on
- a round is the first answer to a word on a day, so repeating a missed word doesn't change the number
- why from 5 rounds on: words come back after 1, 3, 7, 14, then every 30 days, so the 10th round is about 175 days after the lesson, the 5th about 25
- studying is counted in answers, not in minutes: an open page would count as study time

The export holds the words as `data` and the statistics as `stats`, one row per day, language and stage:

```json
{ "day": "2026-12-30", "language": "ru", "stage": "words", "new": 10, "correct": 42, "missed": 8, "added": 2 }
```

| Field | Meaning |
|---|---|
| `day` | The date, in your local time |
| `new` | Words learned: answered right in the test of their lesson |
| `correct`, `missed` | Answers in Study; a word asked twice counts twice |
| `added` | Words you created yourself |

The share of right answers is `correct / (correct + missed)`. Files from before version 1.5 have one row per week, with `week` as the Monday it starts on. These rows are kept, but they can't show active days, and the rounds of words studied before start from zero. An import replaces the statistics of a language only if the file has some for it.

## Changes

- 2026-12-30 — Finnish and Icelandic samples
- 2026-12-30 — files with word forms by type added to the table
- 2026-12-30 — statistics per day and rounds per word (format 1.5), statistics view
- 2026-12-30 — taken over from the project README; fields of a word added
