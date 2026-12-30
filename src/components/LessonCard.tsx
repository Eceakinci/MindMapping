// ----------------------------------------------------------------------------------------
//   author          : Kutay Coskuner
//   ai-contributors : Claude Opus 5.6 (claude-opus-5-6)
//   last update     : 2026-12-30
//   disclaimer      : Provided as is, without warranty of any kind; use at your own risk.
//                     Check outputs before relying on them.
// ----------------------------------------------------------------------------------------
// LessonCard.tsx -- a lesson: shows new words one by one, then tests them, then shows the result.
//
// A word missed in the test comes again at its end, until it is answered right. The parent gives
// every lesson a new key and decides what an answer means for the word (app/page.tsx).
// Keys: arrows turn the cards, 1 to 4 choose an answer, Space goes on.

"use client";
import { useEffect, useRef, useState } from "react";
import { meaningOf, optionsFor, shuffled } from "../utils/lesson";
import type { Word } from "../utils/storage";
import { Recall, WordFace } from "./ReviewCard";

type Props = {
    /** The words to teach; their number and order stay the same during a lesson. */
    words: Word[];
    /** All words of the stage: wrong answers are taken from them. */
    stageWords: Word[];
    /** How many words the next lesson would teach; 0 when all are learned. */
    next: number;
    onListen: (word: Word) => void;
    /** Called with the position of the word on screen. */
    onShow: (position: number) => void;
    onAnswer: (position: number, knew: boolean) => void;
    onNext: () => void;
    onClose: () => void;
};

type Test = {
    /** Positions still to ask; the first one is on screen. */
    queue: number[];
    /** Meanings to choose from; empty when the learner grades themselves. */
    options: string[];
    /** The chosen meaning; null until there is one. */
    picked: string | null;
};

export default function LessonCard({ words, stageWords, next, onListen, onShow, onAnswer, onNext, onClose }: Props) {
    const [position, setPosition] = useState(0);
    /** Null while the words are being taught. */
    const [test, setTest] = useState<Test | null>(null);
    /** Positions that were missed at least once. */
    const [missed, setMissed] = useState<number[]>([]);
    /** Counts the questions, so that each one starts fresh. */
    const [turn, setTurn] = useState(0);
    const card = useRef<HTMLDivElement>(null);

    const shown = test ? test.queue[0] : position;
    const word = words[shown];
    const isLast = position === words.length - 1;
    const right = !!test && !!word && test.picked === meaningOf(word);

    const ask = (queue: number[]) => {
        setTest({ queue, options: queue.length > 0 ? optionsFor(words[queue[0]], words, stageWords) : [], picked: null });
        setTurn(turn + 1);
    };
    const startTest = () => ask(shuffled(words.map((_, i) => i)));
    const count = (knew: boolean) => {
        if (!knew && !missed.includes(shown)) setMissed([...missed, shown]);
        onAnswer(shown, knew);
    };
    const pick = (option: string) => {
        setTest({ ...test, picked: option });
        count(option === meaningOf(word));
    };
    /** The next question; a missed word goes to the end. */
    const goOn = (knew: boolean) => ask(knew ? test.queue.slice(1) : [...test.queue.slice(1), shown]);

    useEffect(() => {
        if (shown !== undefined) onShow(shown);
        // eslint-disable-next-line react-hooks/exhaustive-deps -- only when another word is shown
    }, [shown]);

    useEffect(() => {
        const handleKey = (e: KeyboardEvent) => {
            // "inert" is set while a dialog is open. A focused button handles Space itself.
            if (e.repeat || e.ctrlKey || e.metaKey || e.altKey || !card.current || card.current.closest("[inert]")) return;
            const isSpace = e.key === " " && !(e.target as HTMLElement).closest?.("button");
            if (!test) {
                if (e.key === "ArrowLeft") setPosition(Math.max(position - 1, 0));
                if (e.key === "ArrowRight" && !isLast) setPosition(position + 1);
                if (isSpace) {
                    e.preventDefault();
                    if (isLast) startTest();
                    else setPosition(position + 1);
                }
            } else if (test.picked !== null) {
                if (isSpace) {
                    e.preventDefault();
                    goOn(right);
                }
            } else {
                // By position: a French keyboard needs Shift to type these digits.
                const digit = Number(/^(?:Digit|Numpad)([1-4])$/.exec(e.code)?.[1] ?? e.key);
                if (test.options[digit - 1]) pick(test.options[digit - 1]);
            }
        };
        window.addEventListener("keydown", handleKey);
        return () => window.removeEventListener("keydown", handleKey);
    });

    if (!test) {
        return (
            <>
                <div ref={card} className="study-card panel">
                    <div key={position} className="slide slide-next">
                        <p className="lesson-step">New: {position + 1} of {words.length}</p>
                        <WordFace word={word} open onListen={onListen} />
                    </div>
                </div>
                <div className="study-actions">
                    <button type="button" className="bar" disabled={position === 0} onClick={() => setPosition(position - 1)}>Back <kbd>←</kbd></button>
                    {!isLast && <button type="button" className="bar" onClick={startTest}>Skip to test</button>}
                    <button type="button" className="bar bar-primary" onClick={() => (isLast ? startTest() : setPosition(position + 1))}>{isLast ? "Start test" : "Next"} <kbd>Space</kbd></button>
                </div>
            </>
        );
    }

    if (!word) {
        return (
            <>
                <div className="study-card panel">
                    <div className="slide">
                        <p className="study-done">{words.length - missed.length} of {words.length} right the first time</p>
                        {missed.length > 0 && <p>Look at again: <span lang={words[0].language}>{missed.map((i) => words[i].word).join(", ")}</span></p>}
                        <p>You see them again tomorrow.</p>
                    </div>
                </div>
                <div className="study-actions">
                    <button type="button" className="bar" onClick={onClose}>Finish</button>
                    {next > 0 && <button type="button" className="bar bar-primary" onClick={onNext}>Learn {next} more</button>}
                </div>
            </>
        );
    }

    const step = <p className="lesson-step">Test: {test.queue.length} left</p>;
    if (test.options.length === 0) {
        return <Recall key={turn} word={word} top={step} onListen={onListen} onAnswer={(knew) => { count(knew); goOn(knew); }} />;
    }
    return (
        <>
            <div ref={card} className="study-card panel">
                <div key={turn} className="slide slide-next">
                    {test.picked === null ? step : (
                        <p className="lesson-step" role="status" data-right={right}>{right ? "Right" : `Not "${test.picked}"`}</p>
                    )}
                    <WordFace word={word} open={test.picked !== null} onListen={onListen} />
                </div>
            </div>
            <div className="study-actions answers">
                {test.picked === null ? test.options.map((option, i) => (
                    <button key={`${turn}-${option}`} type="button" className="bar" onClick={() => pick(option)}><kbd>{i + 1}</kbd> {option}</button>
                )) : (
                    <button key="continue" type="button" className="bar bar-primary" autoFocus onClick={() => goOn(right)}>Continue <kbd>Space</kbd></button>
                )}
            </div>
        </>
    );
}
