// ----------------------------------------------------------------------------------------
//   author          : Kutay Coskuner
//   ai-contributors : Claude Opus 5.6 (claude-opus-5-6)
//   last update     : 2026-12-30
//   disclaimer      : Provided as is, without warranty of any kind; use at your own risk.
//                     Check outputs before relying on them.
// ----------------------------------------------------------------------------------------
// stats.ts -- counts what was studied, one row per week, language and stage.
//
// Raw counts only: whoever shows them works out shares such as correct / (correct + missed), so
// weeks and stages can be added up without mistakes. Pure functions; app/page.tsx holds the rows.

import { dateIn } from "./review";

/** What is counted: words studied for the first time, right and wrong answers, words created. */
const COUNTS = ["new", "correct", "missed", "added"] as const;
export type Count = (typeof COUNTS)[number];

export type StatRow = {
    /** The Monday the week starts on, as YYYY-MM-DD in local time. */
    week: string;
    language: string;
    stage: string;
} & Record<Count, number>;

export const weekOf = (now: Date): string => dateIn(now, -((now.getDay() + 6) % 7));

/** The rows with one more of each given count, in this week's row for the language and stage. */
export function countUp(rows: StatRow[], language: string, stage: string, counts: Count[], now: Date): StatRow[] {
    const week = weekOf(now);
    const isRow = (row: StatRow) => row.week === week && row.language === language && row.stage === stage;
    const row: StatRow = { ...(rows.find(isRow) ?? { week, language, stage, new: 0, correct: 0, missed: 0, added: 0 }) };
    counts.forEach((count) => { row[count] += 1; });
    return rows.some(isRow) ? rows.map((old) => (isRow(old) ? row : old)) : [...rows, row];
}

/** Checks rows from a file; damaged ones are left out. */
export function parseStats(raw: unknown): StatRow[] {
    if (!Array.isArray(raw)) return [];
    return raw.filter((row) =>
        row && typeof row === "object"
        && /^\d{4}-\d{2}-\d{2}$/.test(row.week)
        && typeof row.language === "string" && typeof row.stage === "string"
        && COUNTS.every((count) => Number.isInteger(row[count]) && row[count] >= 0));
}
