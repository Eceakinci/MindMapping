// ----------------------------------------------------------------------------------------
//   author          : Kutay Coskuner
//   ai-contributors : Claude Opus 5.6 (claude-opus-5-6)
//   last update     : 2026-12-30
//   disclaimer      : Provided as is, without warranty of any kind; use at your own risk.
//                     Check outputs before relying on them.
// ----------------------------------------------------------------------------------------
// tales.ts -- the tales of the Read screen: splits a text into words, finds a word in the user's
// list, and cuts out the sentence around it as an example.
//
// The tales are data: data/tales-<language>.json, listed in src/data/ui.ts.

import { plainWord, type Word } from "./storage";

export type TalePart = {
    /** Short enough for one card; "\n" starts a new line. */
    text: string;
    /** In English; missing for English tales. */
    meaning?: string;
};

export type Tale = {
    id: string;
    title: string;
    /** The title in English; missing for English tales. */
    meaning?: string;
    author: string;
    year: string;
    /** Address of the page the text was taken from. */
    source: string;
    licence: string;
    /** What the reader should know: old words, changed spelling. */
    note?: string;
    parts: TalePart[];
};

export type Token = { text: string; isWord: boolean };

/** A word with the apostrophes and hyphens inside it: "mère-grand", "aujourd’hui", "тянет-потянет". */
const WORD = /([\p{L}\p{M}]+(?:['’-][\p{L}\p{M}]+)*)/u;
/** French short words that lost their vowel are words of their own: "l’" + "arbre". */
const ELISION = /^((?:[cdjlmnst]|qu|jusqu|lorsqu|puisqu)['’])(?=\p{L})/iu;
/** Longer examples don't fit on a card. */
const EXAMPLE_LENGTH = 110;

/** Splits a text into words and what stands between them; joined together, they are the text again. */
export function splitWords(text: string, language: string): Token[] {
    // split() with a group puts the matches at the odd positions.
    return text.split(WORD).flatMap((piece, i): Token[] => {
        if (i % 2 === 0) return piece ? [{ text: piece, isWord: false }] : [];
        const pieces: Token[] = [];
        let rest = piece;
        while (language === "fr" && ELISION.test(rest)) {
            const [short] = ELISION.exec(rest);
            pieces.push({ text: short, isWord: true });
            rest = rest.slice(short.length);
        }
        return [...pieces, { text: rest, isWord: true }];
    });
}

/** Russian texts often print "ё" as "е", so both count as the same letter. */
const wordForm = (word: string): string => plainWord(word).replace(/ё/g, "е");

/** The word of the list that is written like this one; other forms of it are not recognised. */
export const findWord = (words: Word[], form: string): Word | undefined =>
    words.find(({ word }) => wordForm(word) === wordForm(form));

/** The sentence around a position in the text; of a long one only the part between two commas. */
export function exampleAt(text: string, position: number, language: string): string {
    const line = text.replace(/\n/g, " ");
    const { segment, index } = new Intl.Segmenter(language, { granularity: "sentence" }).segment(line).containing(position);
    const sentence = segment.trim();
    if (sentence.length <= EXAMPLE_LENGTH) return sentence;
    let end = index;
    const clause = segment.split(/(?<=[,;:])/).find((piece) => (end += piece.length) > position);
    return clause.trim().replace(/[,;:]$/, "");
}

/** How much there is to read, for the order in the list. */
export const taleLength = ({ parts }: Tale): number => parts.reduce((sum, { text }) => sum + text.length, 0);
