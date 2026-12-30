// ----------------------------------------------------------------------------------------
//   author          : Kutay Coskuner
//   ai-contributors : Claude Opus 5.6 (claude-opus-5-6)
//   last update     : 2026-12-30
//   disclaimer      : Provided as is, without warranty of any kind; use at your own risk.
//                     Check outputs before relying on them.
// ----------------------------------------------------------------------------------------
// review.ts -- decides which words are reviewed and learned today and when each one comes back.
//
// Spaced repetition with levels: a known word moves up one level and waits longer, a missed word
// starts again and comes back in the same session. A new word is taught in a lesson before it is
// ever asked in a review. Pure functions; app/page.tsx holds the words.

import type { Word } from "./storage";

/** What the app remembers about one word. Dates are local, as YYYY-MM-DD. */
export type Progress = {
    /** 0 = missed or not known yet, up to MAX_LEVEL. */
    level: number;
    due: string;
    started: string;
    /** Time of the last answer, in milliseconds. */
    last: number;
    /** The latest rounds, newest last: "1" right, "0" missed. A round is the first answer on a day. */
    recent: string;
};

/** Days until a word returns, by the level it has just reached (level 1 = first number). */
const DAYS_BY_LEVEL = [1, 3, 7, 14, 30];
export const MAX_LEVEL = DAYS_BY_LEVEL.length;
export const NEW_PER_DAY = 10;

/** How many rounds are remembered. */
export const ROUNDS = 10;
/**
 * A word belongs to the effective vocabulary when this share of its rounds was right. The 10th
 * round comes about 175 days after the lesson, the 5th after 25, so fewer rounds count as well.
 */
export const EFFECTIVE_SHARE = 0.8;
export const EFFECTIVE_FROM = 5;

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
        // Missing in files from before rounds were kept.
        recent: typeof value.recent === "string" && /^[01]+$/.test(value.recent) ? value.recent.slice(-ROUNDS) : "",
    };
}

/**
 * The word's progress after an answer. "firstTry" is the round's result where it differs from the
 * answer: a word missed in the test of a lesson is only stored once it is right.
 */
export function answer(progress: Progress | undefined, knew: boolean, now: Date, firstTry = knew): Progress {
    const recent = progress?.recent ?? "";
    const isSameRound = !!progress && dateIn(new Date(progress.last)) === dateIn(now);
    const level = knew ? Math.min((progress?.level ?? 0) + 1, MAX_LEVEL) : 0;
    return {
        level,
        due: dateIn(now, knew ? DAYS_BY_LEVEL[level - 1] : 0),
        started: progress?.started ?? dateIn(now),
        last: now.getTime(),
        recent: isSameRound ? recent : (recent + (firstTry ? "1" : "0")).slice(-ROUNDS),
    };
}

export const isEffective = ({ recent }: Progress): boolean =>
    recent.length >= EFFECTIVE_FROM && recent.replaceAll("0", "").length / recent.length >= EFFECTIVE_SHARE;

/** How many of the words were studied for the first time on that date. */
export const startedOn = (words: Word[], date: string): number =>
    words.filter(({ progress }) => progress?.started === date).length;

/** How many words can still be learned today: the limit counts the ones already started. */
export const newLeft = (stageWords: Word[], now: Date, limit: number): number =>
    Math.min(stageWords.filter(({ progress }) => !progress).length, Math.max(limit - startedOn(stageWords, dateIn(now)), 0));

/**
 * A number that looks random but is always the same for the same text: FNV-1a, then the last step
 * of MurmurHash3. Without that step, similar words would get similar numbers and stay together.
 */
function scatter(text: string): number {
    let hash = 0x811c9dc5;
    for (let i = 0; i < text.length; i++) hash = Math.imul(hash ^ text.charCodeAt(i), 0x01000193);
    hash = Math.imul(hash ^ (hash >>> 16), 0x85ebca6b);
    hash = Math.imul(hash ^ (hash >>> 13), 0xc2b2ae35);
    return (hash ^ (hash >>> 16)) >>> 0;
}

/**
 * The words to review today as positions in the list: the longest overdue first, then the ones
 * missed today. Words due on the same day are mixed, so that nobody learns their order. The mix
 * is new every day but fixed within it: the queue is worked out again after every answer, and
 * the word on screen must not change.
 */
export function todaysQueue(words: Word[], isInStage: (word: Word) => boolean, now: Date): number[] {
    const today = dateIn(now);
    const due: number[] = [], missed: number[] = [];
    words.forEach((word, i) => {
        const { progress } = word;
        if (!isInStage(word) || !progress || progress.due > today) return;
        (dateIn(new Date(progress.last)) === today ? missed : due).push(i);
    });
    const mix = new Map(due.map((i) => [i, scatter(`${today} ${words[i].language} ${words[i].word}`)]));
    due.sort((a, b) => words[a].progress.due.localeCompare(words[b].progress.due) || mix.get(a) - mix.get(b));
    missed.sort((a, b) => words[a].progress.last - words[b].progress.last);
    return [...due, ...missed];
}

/** The next date on which one of the words is due, if any. */
export function nextDue(words: Word[]): string | undefined {
    return words.flatMap(({ progress }) => (progress ? [progress.due] : [])).sort()[0];
}
