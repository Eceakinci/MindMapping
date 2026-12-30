# Lessons and review

What happens in **Study**: a lesson teaches new words, the review brings learned ones back.

First choose the language to train. Its words come from a sample, from your own file, or from what you create. Every screen shows only that language; switch it in **Data** or in the settings.

## Lesson

1. **Teach**: 5 new words, one card each, with meaning, gender or article, an example and **Listen**. Go back as often as you like, or skip to the test.
2. **Test**: each word with up to four meanings to choose from. A word you miss shows its answer and comes again at the end, until you get it.
3. **Result**: how many were right the first time, and which ones to look at again. All of them come back in the review the next day.

- if you stop in the middle, words you answered right count as learned; the others are taught again
- if there is nothing to choose from, e.g. in a list with one word, you see the word and grade yourself
- a word without an English translation is tested with your own note

## Review

Only words you have learned come up. Try to remember the meaning, press **Show**, then say honestly whether you knew it.

| Answer | What happens |
|---|---|
| Knew it | The word moves up one level |
| Missed | The word drops to level 0 and comes back in the same session |

| Level reached | 1 | 2 | 3 | 4 | 5 |
|---|---|---|---|---|---|
| Comes back after | 1 day | 3 days | 7 days | 14 days | 30 days |

- the longest overdue words come first; words due on the same day are mixed, in a new order every day
- a word right in the test of a lesson starts at level 1
- a word at level 5 keeps coming back every 30 days
- **Browse** shows all words with their answers, without changing any level
- the levels are part of each word, so they are saved and exported with [your data](../usage/data-and-samples.md)

## Order and daily limit

- reviews come before new lessons
- the stages follow each other: alphabet, words, phrases, sentences
    - the app stays on a stage until everything in it is taught
    - you can pick another stage at any time, e.g. when you can already read the alphabet
- each stage gives you up to 10 new words a day, so two lessons
    - 5, 10, 15 or 20, in the settings
    - after that you can still learn 5 more
- the type of a word decides its stage: letters, phrases and sentences have their own, everything else is in Words
- the alphabet comes with the sample; letters can be updated but not created. A list without letters doesn't show that stage

## Colours and keys

- a coloured square marks the word type: noun, article, verb, adjective, adverb, pronoun, preposition, number or other
- **Settings > Colour words by type** puts the same colours behind the words, also in examples, phrases and sentences
    - off until you switch it on; for lessons, tests, reviews and Browse
    - a legend on the card names the colours on it
    - words like my, this and every count as pronouns; "other" is e.g. and, not, please
    - a word the app doesn't know stays plain. Your own sentences work too, but a word with two types gets its usual one, which can be wrong
    - the word lists are not yet checked by speakers of the languages
- coloured text always means gender or article
- keys
    - Space goes on or shows the answer
    - 1 to 4 choose an answer in the test
    - 1 is missed and 2 is knew it in the review
    - the arrow keys turn the cards in a lesson and in Browse
    - **Settings > Keys** lists all shortcuts

## Why it works this way

- **A lesson before the review**
    - problem: asking for a word nobody has shown you is guessing, not remembering
    - cost: one more step before a word enters the review
- **5 words per lesson**
    - few enough to still remember at the test a minute later
    - 10 at once would need fewer clicks, but the first ones are forgotten sooner
- **Choosing in the test, recalling in the review**
    - choosing is easier and suits a word seen once; it also shows a mistake at once
    - recalling is harder and trains memory better, so it is used for everything after the first day
    - typing the word would be stricter still, but needs a keyboard for that language
- **Mixed order in the test and the review**
    - problem: words of one lesson come back on the same day; in a fixed order you could remember which word follows, not what it means
    - the teaching cards keep the order of the list, so common words come first
- **Colours behind the words, not coloured text**
    - coloured text already means gender or article; one word can show both
    - a strong line under each word keeps nine colours apart, because the pale ones look alike
    - off by default: a sentence full of colours distracts from its meaning if you didn't ask for it
- **You grade yourself in the review**
    - simpler than checking typed text, where "house" and "the house" are both right
    - cost: it only works if you are honest

The rules are in `src/utils/review.ts`, the test questions in `src/utils/lesson.ts`. What research says about them is in [method.md](method.md#what-research-says).

## Changes

- 2026-12-30 — words can be coloured by type; article, pronoun, preposition and number got their own colour
- 2026-12-30 — words due on the same day are reviewed in mixed order
- 2026-12-30 — created; taken over from the project README and extended with lessons, tests and reasons
