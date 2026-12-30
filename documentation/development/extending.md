# Extending the app

What to change to add a language, a sample, a tale, a word type or a style.

## A language

1. **Add it to `LANGUAGES` in `src/data/ui.ts`**, with its two-letter code as the key.

    ```ts
    es: {
        label: "Spanish",
        greeting: "Hola, ¿cómo estás?",
        noun: {
            field: "gender",
            label: "Gender",
            options: [MASCULINE, FEMININE],
            tip: "Words in -o are usually masculine, in -a feminine. Look up the others.",
        },
    },
    ```

    - `greeting`: what a voice says when it is tested
    - `noun`: what a noun needs besides the word; leave it out if there is nothing to learn
    - `capitalNouns: true`: nouns are written with a capital, as in German
    - `meaningLabel`: replaces "English" where a translation into English makes no sense
2. **Add an example to each entry of `WORD_TYPES`**, in the same file. The word stands between asterisks. Leave out types the language doesn't have.
3. **Add a sample**, see below.
4. **Add word forms** for "Colour words by type", see below.

- the voice needs nothing: the app finds voices by the language code
- a language without an entry still works for imported words, but without gender, tips, sample, tales and word colours

## A sample

1. **Create `data/sample-<code>.json`.** The fields are in [data-and-samples.md](../usage/data-and-samples.md#file-format).

    ```json
    {
      "meta": { "version": "1.3", "language": "es", "note": "Who wrote it and who checked it." },
      "data": [
        { "word": "agua", "type": "noun", "gender": "f", "translations": { "en": "water" }, "example": "Bebo agua." }
      ]
    }
    ```

2. **Import it at the top of `src/data/ui.ts` and list it in `SAMPLES`.** One sample can hold several files, as the Russian one does.

- the order in the file is the order of the lessons: common words first. The tests and reviews mix the words themselves
- no two words of a stage with the same English meaning: the test leaves out equal answers, but the learner can't tell the words apart
- give every noun its gender or article
- use only words everyone can use; personal notes belong in `data/personal-*`, which git ignores
- have a speaker of the language check it

## A tale

1. **Choose a text everyone may use**, e.g. from [Wikisource](https://wikisource.org). Check the year the author and the translator died: in the EU a text is free 70 years after that.
2. **Add it to `data/tales-<code>.json`.**

    ```json
    {
      "id": "es-example",
      "title": "El título",
      "meaning": "The title",
      "author": "Who wrote or collected it",
      "year": "1900",
      "source": "https://es.wikisource.org/w/index.php?oldid=1234",
      "licence": "Public domain",
      "note": "What the reader should know, e.g. old words.",
      "parts": [
        { "text": "Primera parte.", "meaning": "First part." }
      ]
    }
    ```

    - `source`: the address with `oldid`, so it shows exactly the version that was used. On Wikisource it is under **Permanent link**
    - `parts`: up to about 230 characters or 6 lines each, cut at the end of a sentence or clause. `\n` starts a new line
    - `meaning`: leave it out for English tales
    - `note`: say here what you changed, e.g. the spelling
3. **Only for a new language**: import the file in `src/data/ui.ts` and add it to `TALES`.

- the order in the file doesn't matter: the list shows the shortest tale first
- look at every part on a small phone, with the translation

## Word forms

They tell the app which word is a noun, a verb and so on in examples, phrases and sentences.

1. **Create `data/grammar-<code>.json`.**

    ```json
    {
      "meta": { "version": "1.0", "language": "es", "note": "Who wrote it and who checked it." },
      "forms": {
        "noun": ["agua", "casa"],
        "verb": ["beber", "bebo"],
        "article": ["el", "la"]
      },
      "exceptions": {
        "La veo.": { "la": "pronoun" }
      }
    }
    ```

    - `forms`: every form that appears in the sample, under a `value` of `WORD_TYPES`. Capitals and Russian stress marks don't matter
    - a form with two types stands once, under the usual one
    - `exceptions`: texts in which a word has another type, exactly as in the sample
    - "l'eau" is looked up as a whole first, then as "l" and "eau"; the same with hyphens
2. **Import it in `src/utils/grammar.ts` and add it to `GRAMMARS`.**

- a sentence added to a sample needs its new words here, or they stay plain
- why lists and no grammar software: it would have to be downloaded for each language, and lists can be corrected by anyone

## A word type

1. **Add it to `WORD_TYPES` in `src/data/ui.ts`** with a tip and one example per language.
    - `group`: its colour; types can share one. Leave it out for no colour
    - a new group also needs an entry in `TypeGroup`, a `[data-group="..."]` rule in `app/globals.css` and `--type-...` in every style
    - `keepsCase: true`: capitals and punctuation stay as typed, as in sentences
2. **Only if it gets a stage of its own**: add the stage to `StageId` and `STAGES`, and the type to `STAGE_BY_TYPE`. Otherwise it is in Words.

## A style

A style is one CSS file with colours, font and shapes for light and dark. It holds no layout and no data. `--tone-1` to `--tone-3` colour gender and article, `--type-...` the word types; keep the two sets apart.

1. Copy `src/styles/plain.css` and change the name in `data-style="..."` and the values.
2. Import and list it in `src/styles/index.ts`.

The palette button in the header switches between the listed styles; the settings list them all.

## Changes

- 2026-12-30 — adding a tale
- 2026-12-30 — word forms per language, for colouring words by type
- 2026-12-30 — the order in a sample only sets the order of the lessons
- 2026-12-30 — created; the part about styles taken over from the project README
