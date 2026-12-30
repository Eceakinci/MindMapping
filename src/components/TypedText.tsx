// ----------------------------------------------------------------------------------------
//   author          : Kutay Coskuner
//   ai-contributors : Claude Opus 5.6 (claude-opus-5-6)
//   last update     : 2026-12-30
//   disclaimer      : Provided as is, without warranty of any kind; use at your own risk.
//                     Check outputs before relying on them.
// ----------------------------------------------------------------------------------------
// TypedText.tsx -- "Colour words by type": highlights behind words, and the legend that names them.
//
// WordFace in ReviewCard.tsx and ReadPanel.tsx use it. app/page.tsx passes the user's choice through WordColours, so
// the components between need not know about it; without it every text looks as usual.
// The types come from src/utils/grammar.ts, the colours from the style (--type-...).

"use client";
import { createContext, useContext, type ReactNode } from "react";
import { ARTICLE, groupOf, LETTER, WORD_TYPES } from "../data/ui";
import { typedParts } from "../utils/grammar";
import type { Word } from "../utils/storage";

/** True while the user wants words coloured by type. */
export const WordColours = createContext(false);

/** One word of a known type. */
export function Typed({ type, children }: { type?: string; children: ReactNode }) {
    const group = groupOf(type);
    return useContext(WordColours) && group ? <mark className="typed" data-group={group}>{children}</mark> : children;
}

/** The card a text belongs to; a text without a card has an empty word and type. */
type Card = Pick<Word, "language" | "word" | "type">;

/** A text: a phrase, a sentence, the example of a word, a piece of a tale. */
export function TypedText({ text, word }: { text: string; word: Card }) {
    if (!useContext(WordColours)) return text;
    return typedParts(text, word).map((part, i) => <Typed key={i} type={part.type}>{part.text}</Typed>);
}

const typesIn = (text: string, word: Card) => typedParts(text, word).map(({ type }) => type);

const labelOf = (type: string) => WORD_TYPES.find(({ value }) => value === type).label;

/** Names the colours in a text without a card. */
export function TextLegend({ text, language }: { text: string; language: string }) {
    if (!useContext(WordColours)) return null;
    const types = [...new Set(typesIn(text, { language, word: "", type: "" }))].filter((type) => groupOf(type));
    if (types.length === 0) return null;
    return (
        <ul className="type-legend" aria-label="Word types">
            {types.map((type) => <li key={type} data-group={groupOf(type)}>{labelOf(type)}</li>)}
        </ul>
    );
}

/** Names the colours on a card; the ones in the answer show up with it. */
export function TypeLegend({ word, open }: { word: Word; open: boolean }) {
    if (!useContext(WordColours)) return null;
    const front = word.type === LETTER ? [] : groupOf(word.type) ? [word.type] : typesIn(word.word, word);
    const back = [...(word.article ? [ARTICLE] : []), ...typesIn(word.example, word)];
    const types = [...new Set([...front, ...back])].filter((type) => groupOf(type));
    if (types.length === 0) return null;
    return (
        <ul className="type-legend" aria-label="Word types">
            {types.map((type) => (
                // Hidden, not left out: the word must not jump when the answer opens.
                <li key={type} data-group={groupOf(type)} data-open={open || front.includes(type)}>
                    {labelOf(type)}
                </li>
            ))}
        </ul>
    );
}
