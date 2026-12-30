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

<p align="center">
    <img alt="Four screens of the app: a lesson test asking for the meaning of a Russian word with four answers, the statistics with a calendar of active days and the vocabulary, the voice settings per language, and a lesson card on a phone in the dark theme" src="_display/0.16.0-lessons_statistics_voice.png" />
    <br>
    <sub><i>v0.16.0: lessons with a test, statistics, voice settings and the phone layout (statistics and voices are example data)</i></sub>
</p>

------------------------------------------------------------------------------------------

## Features

- [x] Basic data manipulation through create / delete / update / delete functions
- [x] Json import / export
- [x] Layouts for mobile, tablet and PC
- [x] Switchable styles, each in light and dark
- [x] Lessons that teach new words one by one and end with a short test
- [x] Daily review with spaced repetition, in four stages: alphabet, words, phrases, sentences
- [x] Short tales to read in every language, with translation; tap a word to look it up or add it
- [x] Words read aloud by a voice of the device, with setup steps in the app; online voices only if you switch them on
- [x] Words coloured by type (noun, verb, article ...) in every text, if you switch it on
- [x] Tips for choosing the word type and the gender or article
- [x] English, Finnish, French, German, Icelandic and Russian, each with a sample; translations are in English, the English sample explains words in simple English
- [x] Statistics: active days, a calendar of how much you studied, learned and effective vocabulary; also in the exported file
- [x] A free note per word: your own language, or anything that helps you remember
- [x] Train one language at a time and switch without losing the other
- [x] Settings with a gear button or Esc: style, theme, language, new words per day, voices, list of keys
- [x] The user decides whether words are saved in the browser


------------------------------------------------------------------------------------------

## Roadmap 
- [ ] Database interaction
- [ ] Grammar stage



------------------------------------------------------------------------------------------

## How it works

1. Choose the language to train, then load its sample, import your own file or create words.
2. **Study** teaches 5 new words one by one and tests them at the end. The order is alphabet, words, phrases, sentences.
3. Learned words come back in a daily review: after 1, 3, 7, 14, then every 30 days.
4. **Read** has short tales. Tap a word you don't know to add it to your words.

Your words stay in your browser, and only if you switch saving on. Export them to keep a copy.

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

Then open http://localhost:3000/MindMapping/ in the browser.

------------------------------------------------------------------------------------------

## Documentation

All pages with their sections are in the [documentation index](documentation/README.md).

- **Learning**
    - [Learning method](documentation/learning/method.md): why the app teaches this way, with sources
    - [Lessons and review](documentation/learning/lessons-and-review.md): what happens in Study, levels, daily limit, keys
- **Usage**
    - [Data and samples](documentation/usage/data-and-samples.md): saving, files, samples, statistics
    - [Voice](documentation/usage/voice.md): hear the words, add a voice to your device
    - [Reading](documentation/usage/reading.md): the tales, looking up words, sources
- **Development**
    - [Architecture](documentation/development/architecture.md): folders, how the parts work together, design choices
    - [Extending](documentation/development/extending.md): add a language, sample, tale, word type or style
    - [Release](documentation/development/release.md): places that hold the version, build, website

------------------------------------------------------------------------------------------

## References