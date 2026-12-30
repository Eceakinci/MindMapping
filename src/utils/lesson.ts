// ----------------------------------------------------------------------------------------
//   author          : Kutay Coskuner
//   ai-contributors : Claude Opus 5.6 (claude-opus-5-6)
//   last update     : 2026-12-30
//   disclaimer      : Provided as is, without warranty of any kind; use at your own risk.
//                     Check outputs before relying on them.
// ----------------------------------------------------------------------------------------
// lesson.ts -- builds the test questions of a lesson: one word, a few meanings to choose from.
//
// Which words a lesson teaches is decided in review.ts; LessonCard.tsx shows it. Pure functions,
// except that the order is random.

import type { Word } from "./storage";

const OPTIONS = 4;
/** Wrong answers taken from the lesson itself; the rest comes from other words of the stage. */
const FROM_LESSON = 2;

export function shuffled<T>(items: T[]): T[] {
    const next = [...items];
    for (let i = next.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [next[i], next[j]] = [next[j], next[i]];
    }
    return next;
}

/** What the learner has to know about a word; their own note where there is no translation. */
export const meaningOf = (word: Word): string => word.translations.en || word.note;

/**
 * The right meaning and up to three wrong ones, in random order.
 * Empty when there is nothing to choose between: then the learner grades themselves.
 */
export function optionsFor(word: Word, lesson: Word[], stage: Word[]): string[] {
    const right = meaningOf(word);
    if (!right) return [];
    const inLesson = shuffled(lesson.filter((other) => other !== word));
    const others = shuffled(stage.filter((other) => !lesson.includes(other)));
    // Words the learner has met are harder to rule out than unknown ones.
    const met = [...others.filter(({ progress }) => progress), ...others.filter(({ progress }) => !progress)];

    const options = [right];
    for (const other of [...inLesson.slice(0, FROM_LESSON), ...met, ...inLesson.slice(FROM_LESSON)]) {
        const meaning = meaningOf(other);
        if (options.length === OPTIONS) break;
        if (meaning && !options.some((option) => option.toLowerCase() === meaning.toLowerCase())) options.push(meaning);
    }
    return options.length > 1 ? shuffled(options) : [];
}
