// ----------------------------------------------------------------------------------------
//   author          : Kutay Coskuner
//   ai-contributors : Claude Opus 5.6 (claude-opus-5-6)
//   last update     : 2026-12-30
//   disclaimer      : Provided as is, without warranty of any kind; use at your own risk.
//                     Check outputs before relying on them.
// ----------------------------------------------------------------------------------------
// ReviewCard.tsx -- the Study screen: pick a stage, then review learned words or start a lesson.
//
// Review: recall the word, show the answer, grade yourself. New words are taught in LessonCard.tsx,
// which takes the place of the card.
//
// WordFace is what a card shows; the Browse screen uses it too, with the answer always open.
// Which words come up is decided in src/utils/review.ts, the stages are listed in src/data/ui.ts.
// Keys: Space shows the answer, 1 = missed, 2 = knew it.

"use client";
import { Volume2 } from "lucide-react";
import { Fragment, useEffect, useRef, useState, type ReactNode } from "react";
import { ARTICLE, groupOf, LANGUAGES, LETTER, NOUN, TRANSLATIONS, type Stage, type StageId } from "../data/ui";
import type { Word } from "../utils/storage";
import { toProperCase } from "../utils/string";
import { Typed, TypedText, TypeLegend } from "./TypedText";

/** Longer texts (phrases, sentences) get a smaller font. */
const LONG_TEXT = 14;

type FaceProps = {
    word: Word;
    /** False hides everything that would give the answer away. */
    open: boolean;
    onListen: (word: Word) => void;
};

export function WordFace({ word, open, onListen }: FaceProps) {
    const language = LANGUAGES[word.language];
    const grammar = word.type === NOUN ? language?.noun : undefined;
    const noun = grammar?.options.find((option) => option.value === word[grammar.field]);
    const meanings = TRANSLATIONS.filter(({ id }) => word.translations[id]);
    const text = word.type === NOUN && language?.capitalNouns ? toProperCase(word.word) : word.word;
    return (
        <>
            <p className="card-type">
                <span data-group={groupOf(word.type)}>{word.type}</span>
                {open && word.gender && noun && <span className="tone" data-tone={noun.tone}> {noun.label}</span>}
            </p>
            <p className="card-word" data-long={word.word.length > LONG_TEXT ? "" : undefined} lang={word.language}>
                {open && word.article && <span className="tone" data-tone={noun?.tone}><Typed type={ARTICLE}>{word.article}</Typed> </span>}
                {/* Phrases and sentences have no type of their own, but their words do; letters have none at all. */}
                {groupOf(word.type) || word.type === LETTER ? <Typed type={word.type}>{text}</Typed> : <TypedText text={text} word={word} />}
                {/* The sound of a letter is its answer. */}
                {(open || word.type !== LETTER) && (
                    <button type="button" className="bar listen" aria-label="Listen" onClick={() => onListen(word)}>
                        <Volume2 size={18} strokeWidth={1.5} aria-hidden="true" />
                    </button>
                )}
            </p>
            {/* Hidden, not left out: the word must not jump when the answer opens. */}
            <div className="card-answer" data-open={open} aria-live="polite">
                {meanings.length > 0 && (
                    <p className="card-meaning">
                        {meanings.map(({ id }) => <span key={id} lang={id}>{word.translations[id]}</span>)}
                    </p>
                )}
                {word.note && <p className="card-note">{word.note}</p>}
                {word.example && <p className="card-example" lang={word.language}><TypedText text={word.example} word={word} /></p>}
            </div>
            <TypeLegend word={word} open={open} />
        </>
    );
}

type RecallProps = {
    word: Word;
    /** Shown above the word. */
    top?: ReactNode;
    onListen: (word: Word) => void;
    onAnswer: (knew: boolean) => void;
};

/** One word to recall. The parent gives it a new key per turn, so every turn starts closed. */
export function Recall({ word, top, onListen, onAnswer }: RecallProps) {
    const [open, setOpen] = useState(false);
    const card = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const handleKey = (e: KeyboardEvent) => {
            // "inert" is set while a dialog is open. A focused button handles Space itself.
            if (e.repeat || e.ctrlKey || e.metaKey || e.altKey || card.current?.closest("[inert]")) return;
            if (!open && e.key === " " && !(e.target as HTMLElement).closest?.("button")) {
                e.preventDefault();
                setOpen(true);
            }
            // By position: a French keyboard needs Shift to type these digits. On-screen keyboards send no code.
            const grade = /^(?:Digit|Numpad)([12])$/.exec(e.code)?.[1] ?? e.key;
            if (open && (grade === "1" || grade === "2")) onAnswer(grade === "2");
        };
        window.addEventListener("keydown", handleKey);
        return () => window.removeEventListener("keydown", handleKey);
    }, [open, onAnswer]);

    return (
        <>
            <div ref={card} className="study-card panel">
                <div className="slide slide-next">
                    {top}
                    <WordFace word={word} open={open} onListen={onListen} />
                </div>
            </div>
            <div className="study-actions">
                {/* The keys keep React from turning "Show" into "Missed", which would leave the focus on it. */}
                {open ? (
                    <Fragment key="grades">
                        <button type="button" className="bar" onClick={() => onAnswer(false)}>Missed <kbd>1</kbd></button>
                        <button type="button" className="bar bar-primary" onClick={() => onAnswer(true)}>Knew it <kbd>2</kbd></button>
                    </Fragment>
                ) : (
                    <button key="show" type="button" className="bar bar-primary" autoFocus onClick={() => setOpen(true)}>Show <kbd>Space</kbd></button>
                )}
            </div>
        </>
    );
}

type Props = {
    /** The stages to choose from. */
    stages: Stage[];
    stage: StageId;
    /** Words left today, by stage: to review and to learn. */
    left: Record<StageId, number>;
    /** The running lesson; takes the place of everything below the stages. */
    lesson?: ReactNode;
    /** The word to recall now; none when there is nothing to review. */
    word?: Word;
    /** Changes with every turn, also when the same word comes again. */
    turn: string;
    isEmpty: boolean;
    /** Date of the next review as YYYY-MM-DD, if one is planned. */
    next?: string;
    /** How many words the next lesson teaches; 0 when all are learned. */
    toLearn: number;
    /** True when today's new words are learned; more are possible. */
    limitReached: boolean;
    onStage: (stage: StageId) => void;
    onListen: (word: Word) => void;
    onAnswer: (knew: boolean) => void;
    onLearn: () => void;
};

const readableDate = (date: string) =>
    new Date(`${date}T00:00`).toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" });

export default function ReviewCard({ stages, stage, left, lesson, word, turn, isEmpty, next, toLearn, limitReached, onStage, onListen, onAnswer, onLearn }: Props) {
    const { label, one, many } = stages.find(({ id }) => id === stage);
    const offersLesson = toLearn > 0 && !limitReached;
    const newWords = `${toLearn} new ${toLearn === 1 ? one : many}`;
    return (
        <section className="study" aria-label="Study">
            <div className="stages" role="group" aria-label="Stage">
                {stages.map(({ id, label: name }) => (
                    <button key={id} type="button" className="bar stage-entry" aria-pressed={id === stage} onClick={() => onStage(id)}>
                        <span>{name}</span>
                        <small aria-label={`${left[id]} left today`}>{left[id]}</small>
                    </button>
                ))}
            </div>
            {lesson ?? (word ? (
                <Recall key={turn} word={word} onListen={onListen} onAnswer={onAnswer} />
            ) : (
                <>
                    <div className="study-card panel">
                        <div className="slide">
                            <p className="study-done">{isEmpty ? `No ${label.toLowerCase()} yet` : offersLesson ? newWords : "Done for today"}</p>
                            {isEmpty && <p>Add some with Create, or load a sample in Data.</p>}
                            {offersLesson && <p>First you see them one by one, then comes a short test.</p>}
                            {next && !offersLesson && <p>Next review: {readableDate(next)}</p>}
                        </div>
                    </div>
                    <div className="study-actions">
                        {offersLesson && <button key="learn" type="button" className="bar bar-primary" autoFocus onClick={onLearn}>Learn {newWords}</button>}
                        {toLearn > 0 && limitReached && <button key="more" type="button" className="bar" onClick={onLearn}>Learn {toLearn} more</button>}
                    </div>
                </>
            ))}
        </section>
    );
}
