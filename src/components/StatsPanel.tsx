// ----------------------------------------------------------------------------------------
//   author          : Kutay Coskuner
//   ai-contributors : Claude Opus 5.6 (claude-opus-5-6)
//   last update     : 2026-12-30
//   disclaimer      : Provided as is, without warranty of any kind; use at your own risk.
//                     Check outputs before relying on them.
// ----------------------------------------------------------------------------------------
// StatsPanel.tsx -- the user's statistics for one language: active days, how much was studied on
// each, and how many words are learned and effective.
//
// Opened from the Data screen. The numbers are worked out in src/utils/stats.ts, the limits and
// texts are in src/utils/review.ts and src/data/ui.ts.

"use client";
import { useState } from "react";
import { stageOf, STATS, type Stage } from "../data/ui";
import { dateIn } from "../utils/review";
import { activeDays, addDays, streaks, vocabulary, type StatRow } from "../utils/stats";
import type { Word } from "../utils/storage";

type Props = {
    languageLabel: string;
    /** Words and rows of this language. */
    words: Word[];
    rows: StatRow[];
    stages: Stage[];
    onBack: () => void;
};

const WEEKDAYS = ["M", "T", "W", "T", "F", "S", "S"];

const format = (date: string, options: Intl.DateTimeFormatOptions) => new Date(`${date}T00:00`).toLocaleDateString("en-GB", options);
const inDays = (count: number) => `${count} ${count === 1 ? "day" : "days"}`;
const shadeOf = (answers: number) => STATS.shades.filter((from) => answers >= from).length;

export default function StatsPanel({ languageLabel, words, rows, stages, onBack }: Props) {
    const [picked, setPicked] = useState<string | null>(null);
    const now = new Date();
    const today = dateIn(now);
    const days = activeDays(rows);
    const { current, longest } = streaks(days, today);
    /** The first Monday shown; getDay() starts on Sunday. */
    const first = addDays(today, -((now.getDay() + 6) % 7) - 7 * (STATS.weeks - 1));
    const weeks = Array.from({ length: STATS.weeks }, (_, week) => addDays(first, week * 7));
    // Days are only known since version 1.5 of the file.
    const older = rows.reduce((sum, row) => (row.day ? sum : sum + row.correct + row.missed), 0);

    const describe = (date: string) => {
        const day = days.get(date);
        const name = format(date, { weekday: "long", day: "numeric", month: "long" });
        if (!day) return `${name}: not studied`;
        return `${name}: ${day.answers} ${day.answers === 1 ? "answer" : "answers"}, ${Math.round((day.correct / day.answers) * 100)}% right, ${day.learned} new`;
    };

    // Letters are no vocabulary; the table lists them on their own.
    const total = vocabulary(words.filter((word) => stageOf(word.type) !== "alphabet"));
    const share = (count: number) => `${total.all ? (count / total.all) * 100 : 0}%`;

    return (
        <section className="stats-panel panel" aria-labelledby="stats-title">
            <h2 id="stats-title" className="panel-title">Statistics: {languageLabel}</h2>
            <div className="stats">
                <div className="stats-part">
                    <h3>Active days</h3>
                    <dl className="figures">
                        <div><dt>In total</dt><dd>{days.size}</dd></div>
                        <div><dt>In a row now</dt><dd>{current}</dd></div>
                        <div><dt>Longest</dt><dd>{longest}</dd></div>
                    </dl>
                    <div className="calendar" role="group" aria-label={`Studied on ${inDays(days.size)}`} onPointerLeave={(e) => { if (e.pointerType === "mouse") setPicked(null); }}>
                        <span />
                        {weeks.map((monday, i) => {
                            const month = format(monday, { month: "short" });
                            const isNew = i === 0 ? month === format(weeks[1], { month: "short" }) : month !== format(weeks[i - 1], { month: "short" });
                            return <small key={monday}>{isNew && month}</small>;
                        })}
                        {WEEKDAYS.map((name, weekday) => [
                            <small key={weekday} aria-hidden="true">{name}</small>,
                            ...weeks.map((monday) => {
                                const date = addDays(monday, weekday);
                                if (date > today) return <span key={date} />;
                                const day = days.get(date);
                                const show = () => setPicked(date);
                                // Only days with something to tell can be reached with the keyboard.
                                return day
                                    ? <button key={date} type="button" className="day" data-shade={shadeOf(day.answers)} data-picked={date === picked || undefined} aria-label={describe(date)} onPointerEnter={show} onFocus={show} onClick={show} />
                                    : <span key={date} className="day" data-picked={date === picked || undefined} onPointerEnter={show} />;
                            }),
                        ])}
                    </div>
                    <p className="day-detail">{describe(picked ?? today)}</p>
                    <p className="shades">Answers: {STATS.shades.map((from, i) => <span key={from}><i className="day" data-shade={i + 1} /> {from}+</span>)}</p>
                    {older > 0 && <p className="stats-note">{older} older {older === 1 ? "answer is" : "answers are"} only known by week and not shown here.</p>}
                </div>
                <div className="stats-part">
                    <h3>Vocabulary</h3>
                    <dl className="figures">
                        {STATS.vocabulary.map(({ id, label }) => (
                            <div key={id}><dt><i className="swatch" data-part={id} /> {label}</dt><dd>{total[id]}</dd></div>
                        ))}
                    </dl>
                    <div className="vocabulary" aria-hidden="true">
                        <span data-part="effective" style={{ width: share(total.effective) }} />
                        <span data-part="learned" style={{ width: share(total.learned - total.effective) }} />
                    </div>
                    <table>
                        <thead>
                            <tr><th scope="col">Stage</th>{STATS.vocabulary.map(({ id, label }) => <th key={id} scope="col">{label}</th>)}</tr>
                        </thead>
                        <tbody>
                            {stages.map(({ id, label }) => {
                                const counts = vocabulary(words.filter((word) => stageOf(word.type) === id));
                                return <tr key={id}><th scope="row">{label}</th>{STATS.vocabulary.map((part) => <td key={part.id}>{counts[part.id]}</td>)}</tr>;
                            })}
                        </tbody>
                    </table>
                    <p className="stats-note">{STATS.note}</p>
                </div>
            </div>
            <div className="actions">
                <button type="button" className="bar" onClick={onBack}>Back to data</button>
            </div>
        </section>
    );
}
