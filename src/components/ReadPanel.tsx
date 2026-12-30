// ----------------------------------------------------------------------------------------
//   author          : Kutay Coskuner
//   ai-contributors : Claude Opus 5.6 (claude-opus-5-6)
//   last update     : 2026-12-30
//   disclaimer      : Provided as is, without warranty of any kind; use at your own risk.
//                     Check outputs before relying on them.
// ----------------------------------------------------------------------------------------
// ReadPanel.tsx -- the Read screen: the tales of a language, and one tale part by part.
//
// A tapped word is looked up in the user's list; a new one can be added. The page keeps the place
// in the tale, so it is still there after adding a word. The tales are listed in src/data/ui.ts.
// Keys: arrows turn the parts.

"use client";
import { ArrowRight, Volume2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { READ, WORD_TYPES } from "../data/ui";
import IconArrowLeft from "../icons/icon-arrow-left";
import { typedParts } from "../utils/grammar";
import { stopSpeaking } from "../utils/speech";
import type { Word } from "../utils/storage";
import { exampleAt, findWord, splitWords, taleLength, type Tale, type TalePart } from "../utils/tales";
import { TextLegend, TypedText } from "./TypedText";

/** Part 0 is the title page, 1 the first part of the text. */
export type Place = { tale: string; part: number };

type PartProps = {
    part: TalePart;
    language: string;
    /** The user's words of this language. */
    words: Word[];
    isLast: boolean;
    onListen: (text: string) => void;
    /** The word as it stands in the text, and the sentence around it. */
    onAdd: (word: string, example: string) => void;
    onTurn: (step: 1 | -1) => void;
};

/** One part of a tale. The parent gives it a new key per part, so the English starts hidden. */
function Part({ part, language, words, isLast, onListen, onAdd, onTurn }: PartProps) {
    const [showsMeaning, setShowsMeaning] = useState(false);
    /** The tapped word, as a position in "tokens". */
    const [picked, setPicked] = useState<number | null>(null);
    const tokens = splitWords(part.text, language);

    useEffect(() => stopSpeaking, []);

    const form = tokens[picked]?.text;
    const known = form && findWord(words, form);
    const type = form && (known?.type || typedParts(form, { language, word: "", type: "" })[0].type);
    const meaning = known && [known.translations.en, known.note].filter(Boolean).join(", ");
    const add = () => onAdd(form, exampleAt(part.text, tokens.slice(0, picked).reduce((sum, { text }) => sum + text.length, 0), language));

    return (
        <>
            <div className="study-card panel">
                <div className="tale-part" data-meaning={showsMeaning}>
                    <p className="tale-text" lang={language}>
                        {tokens.map(({ text, isWord }, i) => (isWord ? (
                            <button key={i} type="button" className="tale-word" aria-pressed={i === picked} onClick={() => setPicked(i === picked ? null : i)}>
                                <TypedText text={text} word={{ language, word: "", type: "" }} />
                            </button>
                        ) : text))}
                    </p>
                    {showsMeaning && <p className="tale-meaning" lang="en">{part.meaning}</p>}
                    <TextLegend text={part.text} language={language} />
                </div>
            </div>
            <div className="word-info" aria-live="polite">
                {!form ? <p>{READ.hint}</p> : (
                    <>
                        <p>
                            <b lang={language}>{form}</b>
                            {type && <span> {WORD_TYPES.find(({ value }) => value === type)?.label ?? type}</span>}
                            <span> {known ? meaning || READ.noMeaning : READ.unknown}</span>
                        </p>
                        <button type="button" className="bar" aria-label={`Listen to ${form}`} onClick={() => onListen(form)}>
                            <Volume2 size={18} strokeWidth={1.5} aria-hidden="true" />
                        </button>
                        {!known && <button type="button" className="bar" onClick={add}>Add</button>}
                    </>
                )}
            </div>
            <div className="tale-actions">
                <button type="button" className="bar" aria-label="Previous part" onClick={() => onTurn(-1)}><IconArrowLeft /></button>
                <button type="button" className="bar" aria-label="Listen" onClick={() => onListen(part.text)}>
                    <Volume2 size={18} strokeWidth={1.5} aria-hidden="true" />
                </button>
                {part.meaning && <button type="button" className="bar" aria-pressed={showsMeaning} onClick={() => setShowsMeaning(!showsMeaning)}>English</button>}
                <button type="button" className="bar bar-primary" autoFocus aria-label={isLast ? undefined : "Next part"} onClick={() => onTurn(1)}>
                    {isLast ? "Done" : <ArrowRight size={18} strokeWidth={1.5} aria-hidden="true" />}
                </button>
            </div>
        </>
    );
}

type Props = Pick<PartProps, "language" | "words" | "onListen" | "onAdd"> & {
    languageLabel: string;
    tales: Tale[];
    /** Null shows the list of tales. */
    place: Place | null;
    onPlace: (place: Place | null) => void;
};

export default function ReadPanel({ languageLabel, tales, place, onPlace, ...rest }: Props) {
    const root = useRef<HTMLElement>(null);
    const tale = tales.find(({ id }) => id === place?.tale);
    const part = tale?.parts[place.part - 1];

    /** Before the title page and after the last part comes the list. */
    const turn = (step: 1 | -1) => {
        const next = place.part + step;
        onPlace(next < 0 || next > tale.parts.length ? null : { tale: tale.id, part: next });
    };

    useEffect(() => {
        const handleKey = (e: KeyboardEvent) => {
            // "inert" is set while a dialog is open.
            if (!tale || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || root.current?.closest("[inert]")) return;
            // The arrows only turn pages; leaving the tale takes a button.
            if (e.key === "ArrowLeft" && place.part > 0) turn(-1);
            if (e.key === "ArrowRight" && place.part < tale.parts.length) turn(1);
        };
        window.addEventListener("keydown", handleKey);
        return () => window.removeEventListener("keydown", handleKey);
    });

    if (!tale) {
        return (
            <section ref={root} className="data-panel panel" aria-labelledby="read-title">
                <h2 id="read-title" className="panel-title">Tales: {languageLabel}</h2>
                {tales.length === 0 ? <p className="data-status">{READ.empty}</p> : (
                    <div className="options tales">
                        {[...tales].sort((a, b) => taleLength(a) - taleLength(b)).map(({ id, title, meaning, author, parts }) => (
                            <button key={id} type="button" className="bar option" onClick={() => onPlace({ tale: id, part: 0 })}>
                                <span>
                                    <b lang={rest.language}>{title}</b>
                                    <small>{[meaning, author].filter(Boolean).join(" · ")}</small>
                                </span>
                                <small>{parts.length} parts</small>
                            </button>
                        ))}
                    </div>
                )}
            </section>
        );
    }

    return (
        <section ref={root} className="reading" aria-label={tale.title}>
            {part ? (
                <Part key={place.part} {...rest} part={part} isLast={place.part === tale.parts.length} onTurn={turn} />
            ) : (
                <>
                    <div className="study-card panel">
                        <div className="tale-cover">
                            <h2 lang={rest.language}>{tale.title}</h2>
                            {tale.meaning && <p>{tale.meaning}</p>}
                            {tale.note && <p>{tale.note}</p>}
                            <p><small>{tale.author}, {tale.year}. {tale.licence}, text from <a href={tale.source} target="_blank" rel="noreferrer">Wikisource</a></small></p>
                        </div>
                    </div>
                    <div className="tale-actions">
                        <button type="button" className="bar" onClick={() => onPlace(null)}>All tales</button>
                        <button type="button" className="bar bar-primary" autoFocus onClick={() => turn(1)}>Start</button>
                    </div>
                </>
            )}
        </section>
    );
}
