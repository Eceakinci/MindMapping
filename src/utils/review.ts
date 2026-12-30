// ----------------------------------------------------------------------------------------
//   author          : Kutay Coskuner
//   ai-contributors : Claude Opus 5.6 (claude-opus-5-6)
//   last update     : 2026-12-30
//   disclaimer      : Provided as is, without warranty of any kind; use at your own risk.
//                     Check outputs before relying on them.
// ----------------------------------------------------------------------------------------
// review.ts -- decides which words are studied today and when each one comes back.
//
// Spaced repetition with levels: a known word moves up one level and waits longer, a missed word
// starts again and comes back in the same session. Pure functions; app/page.tsx holds the words.

import type { Word } from "./storage";

/** What the app remembers about one word. Dates are local, as YYYY-MM-DD. */
export type Progress = {
    /** 0 = missed or not known yet, up to MAX_LEVEL. */
    level: number;
    due: string;
    started: string;
    /** Time of the last answer, in milliseconds. */
    last: number;
};

/** Days until a word returns, by the level it has just reached (level 1 = first number). */
const DAYS_BY_LEVEL = [1, 3, 7, 14, 30];
export const MAX_LEVEL = DAYS_BY_LEVEL.length;
export const NEW_PER_DAY = 10;

const isDate = (value: unknown): value is string => typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value);

/** The local date, "days" from now. */
export function dateIn(now: Date, days = 0): string {
    const day = new Date(now.getFullYear(), now.getMonth(), now.getDate() + days);
    const two = (n: number) => String(n).padStart(2, "0");
    return `${day.getFullYear()}-${two(day.getMonth() + 1)}-${two(day.getDate())}`;
}

/** Checks progress from a file; anything damaged counts as "not studied yet". */
export function parseProgress(raw: unknown): Progress | undefined {
    const value = raw as Progress | null | undefined;
    if (!value || !Number.isInteger(value.level) || !isDate(value.due) || !isDate(value.started)) return undefined;
    return {
        level: Math.min(Math.max(value.level, 0), MAX_LEVEL),
        due: value.due,
        started: value.started,
        last: Number.isFinite(value.last) ? value.last : 0,
    };
}

/** The word's progress after an answer. */
export function answer(progress: Progress | undefined, knew: boolean, now: Date): Progress {
    const level = knew ? Math.min((progress?.level ?? 0) + 1, MAX_LEVEL) : 0;
    return {
        level,
        due: dateIn(now, knew ? DAYS_BY_LEVEL[level - 1] : 0),
        started: progress?.started ?? dateIn(now),
        last: now.getTime(),
    };
}

/** How many of the words were studied for the first time on that date. */
export const startedOn = (words: Word[], date: string): number =>
    words.filter(({ progress }) => progress?.started === date).length;

/**
 * Today's words as positions in the list, in study order: due words, then new ones up to the
 * limit, then the ones missed today. The limit counts the words already started today.
 */
export function todaysQueue(words: Word[], isInStage: (word: Word) => boolean, now: Date, newLimit = NEW_PER_DAY): number[] {
    const today = dateIn(now);
    const due: number[] = [], fresh: number[] = [], missed: number[] = [];
    words.forEach((word, i) => {
        if (!isInStage(word)) return;
        const { progress } = word;
        if (!progress) {
            fresh.push(i);
            return;
        }
        if (progress.due > today) return;
        (dateIn(new Date(progress.last)) === today ? missed : due).push(i);
    });
    due.sort((a, b) => words[a].progress.due.localeCompare(words[b].progress.due));
    missed.sort((a, b) => words[a].progress.last - words[b].progress.last);
    return [...due, ...fresh.slice(0, Math.max(newLimit - startedOn(words.filter(isInStage), today), 0)), ...missed];
}

/** The next date on which one of the words is due, if any. */
export function nextDue(words: Word[]): string | undefined {
    return words.flatMap(({ progress }) => (progress ? [progress.due] : [])).sort()[0];
}
