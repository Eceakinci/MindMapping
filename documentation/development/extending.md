# Extending the app

What to change to add a language, a sample, a word type or a style.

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

- the voice needs nothing: the app finds voices by the language code
- a language without an entry still works for imported words, but without gender, tips and sample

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

## A word type

1. **Add it to `WORD_TYPES` in `src/data/ui.ts`** with a tip and one example per language.
    - `group`: the colour it shares with others; leave it out for no colour
    - `keepsCase: true`: capitals and punctuation stay as typed, as in sentences
2. **Only if it gets a stage of its own**: add the stage to `StageId` and `STAGES`, and the type to `STAGE_BY_TYPE`. Otherwise it is in Words.

## A style

A style is one CSS file with colours, font and shapes for light and dark. It holds no layout and no data. `--tone-1` to `--tone-3` colour gender and article, `--type-...` the word types; keep the two sets apart.

1. Copy `src/styles/plain.css` and change the name in `data-style="..."` and the values.
2. Import and list it in `src/styles/index.ts`.

The palette button in the header switches between the listed styles; the settings list them all.

## Changes

- 2026-12-30 — the order in a sample only sets the order of the lessons
- 2026-12-30 — created; the part about styles taken over from the project README
