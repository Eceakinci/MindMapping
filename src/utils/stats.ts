// ----------------------------------------------------------------------------------------
//   author          : Kutay Coskuner
//   ai-contributors : Claude Opus 5.6 (claude-opus-5-6)
//   last update     : 2026-12-30
//   disclaimer      : Provided as is, without warranty of any kind; use at your own risk.
//                     Check outputs before relying on them.
// ----------------------------------------------------------------------------------------
// stats.ts -- counts what was studied, one row per day, language and stage, and sums it up.
//
// Raw counts only: whoever shows them works out shares such as correct / (correct + missed), so
// days and stages can be added up without mistakes. Files from before had one row per week; those
// rows are kept, but can't say on which days the user was active.
// Pure functions; app/page.tsx holds the rows.

import { dateIn, isEffective } from "./review";
import type { Word } from "./storage";

/** What is counted: words learned, right and wrong answers, words created. */
const COUNTS = ["new", "correct", "missed", "added"] as const;
export type Count = (typeof COUNTS)[number];

export type StatRow = {
    /** YYYY-MM-DD in local time. */
    day?: string;
    /** Instead of "day" in older files: the Monday the week starts on. */
    week?: string;
    language: string;
    stage: string;
} & Record<Count, number>;

/** The rows with one more of each given count, in today's row for the language and stage. */
export function countUp(rows: StatRow[], language: string, stage: string, counts: Count[], now: Date): StatRow[] {
    const day = dateIn(now);
    const isRow = (row: StatRow) => row.day === day && row.language === language && row.stage === stage;
    const row: StatRow = { ...(rows.find(isRow) ?? { day, language, stage, new: 0, correct: 0, missed: 0, added: 0 }) };
    counts.forEach((count) => { row[count] += 1; });
    return rows.some(isRow) ? rows.map((old) => (isRow(old) ? row : old)) : [...rows, row];
}

/** Checks rows from a file; damaged ones are left out. */
export function parseStats(raw: unknown): StatRow[] {
    if (!Array.isArray(raw)) return [];
    return raw.filter((row) =>
        row && typeof row === "object"
        && /^\d{4}-\d{2}-\d{2}$/.test(row.day ?? row.week)
        && typeof row.language === "string" && typeof row.stage === "string"
        && COUNTS.every((count) => Number.isInteger(row[count]) && row[count] >= 0));
}

/** The date some days after another one; both as YYYY-MM-DD. */
export const addDays = (date: string, days: number): string => dateIn(new Date(`${date}T00:00`), days);

export type Day = { answers: number; correct: number; learned: number };

/** The days with at least one answer, over all stages. */
export function activeDays(rows: StatRow[]): Map<string, Day> {
    const days = new Map<string, Day>();
    for (const row of rows) {
        const answers = row.correct + row.missed;
        if (!row.day || answers === 0) continue;
        const day = days.get(row.day) ?? { answers: 0, correct: 0, learned: 0 };
        days.set(row.day, { answers: day.answers + answers, correct: day.correct + row.correct, learned: day.learned + row.new });
    }
    return days;
}

/** Days in a row. The current streak still counts while today isn't over. */
export function streaks(days: Map<string, Day>, today: string): { current: number; longest: number } {
    const lengthUpTo = (last: string) => {
        let length = 0;
        while (days.has(addDays(last, -length))) length += 1;
        return length;
    };
    return {
        current: lengthUpTo(today) || lengthUpTo(addDays(today, -1)),
        longest: Math.max(0, ...[...days.keys()].filter((day) => !days.has(addDays(day, 1))).map(lengthUpTo)),
    };
}

export type Vocabulary = { all: number; learned: number; effective: number };

export const vocabulary = (words: Word[]): Vocabulary => ({
    all: words.length,
    learned: words.filter(({ progress }) => progress).length,
    effective: words.filter(({ progress }) => progress && isEffective(progress)).length,
});
