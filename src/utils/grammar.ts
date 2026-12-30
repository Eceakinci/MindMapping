// ----------------------------------------------------------------------------------------
//   author          : Kutay Coskuner
//   ai-contributors : Claude Opus 5.6 (claude-opus-5-6)
//   last update     : 2026-12-30
//   disclaimer      : Provided as is, without warranty of any kind; use at your own risk.
//                     Check outputs before relying on them.
// ----------------------------------------------------------------------------------------
// grammar.ts -- splits a text into words and finds the type of each: noun, verb, article ...
//
// Used by src/components/TypedText.tsx for "Colour words by type". The word forms are data:
// data/grammar-<language>.json. This is a lookup, no real grammar analysis: a word with two types
// gets the usual one, unless the file lists the text as an exception. Unknown words get no type.

import german from "../../data/grammar-de.json";
import english from "../../data/grammar-en.json";
import finnish from "../../data/grammar-fi.json";
import french from "../../data/grammar-fr.json";
import icelandic from "../../data/grammar-is.json";
import russian from "../../data/grammar-ru.json";
import { plainWord, type Word } from "./storage";

type GrammarFile = {
    /** Word forms by word type. */
    forms: Record<string, string[]>;
    /** Texts in which a word has another type than usual: { text: { word: type } }. */
    exceptions: Record<string, Record<string, string>>;
};

type Grammar = {
    types: Map<string, string>;
    exceptions: Map<string, Map<string, string>>;
};

export type Part = {
    text: string;
    /** A value of WORD_TYPES in src/data/ui.ts; missing for unknown words, spaces and punctuation. */
    type?: string;
};

/** The form as it is compared; the apostrophe of "l'" is cut, the one in "aujourd'hui" stays. */
const formKey = (form: string): string => plainWord(form).replace(/’/g, "'").replace(/'$/, "");

const typeMap = (entries: [string, string][]) => new Map(entries.map(([form, type]) => [formKey(form), type]));

const prepare = ({ forms, exceptions }: GrammarFile): Grammar => ({
    types: typeMap(Object.entries(forms).flatMap(([type, list]) => list.map((form): [string, string] => [form, type]))),
    exceptions: new Map(Object.entries(exceptions).map(([text, types]) => [formKey(text), typeMap(Object.entries(types))])),
});

const GRAMMARS: Record<string, Grammar> = {
    de: prepare(german),
    en: prepare(english),
    fi: prepare(finnish),
    fr: prepare(french),
    is: prepare(icelandic),
    ru: prepare(russian),
};

/** A word with the apostrophes and hyphens inside it: "l'eau", "aujourd'hui", "по-ру́сски". */
const WORD = /([\p{L}\p{M}]+(?:['’-][\p{L}\p{M}]+)*)/u;
/** The words such a group may consist of: "l'" + "eau", "sommes" + "nous". */
const PIECE = /([\p{L}\p{M}]+['’]?)/u;

/** Splits a text of the word's card; joined together, the parts are the text again. */
export function typedParts(text: string, { language, word, type }: Pick<Word, "language" | "word" | "type">): Part[] {
    const grammar = GRAMMARS[language];
    const exceptions = grammar?.exceptions.get(formKey(text));
    // The word of the card has a type from the list, also when the file doesn't know it.
    const typeOf = (form: string): string | undefined => {
        const key = formKey(form);
        return exceptions?.get(key) ?? grammar?.types.get(key) ?? (key === formKey(word) ? type : undefined);
    };
    // split() with a group puts the matches at the odd positions.
    return text.split(WORD).flatMap((part, i): Part[] => {
        if (i % 2 === 0) return [{ text: part }];
        const whole = typeOf(part);
        if (whole) return [{ text: part, type: whole }];
        return part.split(PIECE).map((piece, k) => ({ text: piece, type: k % 2 === 1 ? typeOf(piece) : undefined }));
    }).filter((part) => part.text);
}
