// ----------------------------------------------------------------------------------------
//   author          : Kutay Coskuner
//   ai-contributors : Claude Opus 5.6 (claude-opus-5-6)
//   last update     : 2026-12-30
//   disclaimer      : Provided as is, without warranty of any kind; use at your own risk.
//                     Check outputs before relying on them.
// ----------------------------------------------------------------------------------------
// ui.ts -- the fixed lists the app is built from: menu, word types, stages, languages, samples.
//
// Add an entry here to add it on screen; the components only render these lists.

import { BookOpen, Database, Layers, Pencil, Plus, Trash2, type LucideIcon } from "lucide-react";
import sampleGerman from "../../data/sample-de.json";
import sampleEnglish from "../../data/sample-en.json";
import sampleFrench from "../../data/sample-fr.json";
import russianAlphabet from "../../data/sample-ru-alphabet.json";
import russianPhrases from "../../data/sample-ru-phrases.json";
import russianWords from "../../data/sample-ru.json";

export type MenuAction = "study" | "browse" | "create" | "update" | "delete" | "data";

export type MenuEntry = {
    id: MenuAction;
    label: string;
    icon: LucideIcon;
    /** Entry only makes sense while there is at least one word. */
    needsWords: boolean;
};

export const MENU: MenuEntry[] = [
    { id: "study", label: "Study", icon: BookOpen, needsWords: false },
    { id: "browse", label: "Browse", icon: Layers, needsWords: true },
    { id: "create", label: "Create", icon: Plus, needsWords: false },
    { id: "update", label: "Update", icon: Pencil, needsWords: true },
    { id: "delete", label: "Delete", icon: Trash2, needsWords: true },
    { id: "data", label: "Data", icon: Database, needsWords: false },
];

export type Option = { value: string; label: string };

export const NOUN = "noun";
export const LETTER = "letter";
export const PHRASE = "phrase";
export const SENTENCE = "sentence";

/** Types that share a colour; the styles set it as --type-<group>. */
export type TypeGroup = "noun" | "verb" | "adjective" | "adverb" | "small";

export type TypeExample = {
    /** The word itself stands between asterisks and is highlighted. */
    text: string;
    /** In English; missing for English. */
    meaning?: string;
    /** The form to enter, where the example shows another one. */
    basic?: string;
};

export type WordType = Option & {
    /** Missing for phrases, sentences and letters: they are no word types and get no colour. */
    group?: TypeGroup;
    /** Helps someone who doesn't know the grammar term. */
    tip: string;
    /** By language id; a language can lack one, e.g. Russian has no articles. */
    examples: Record<string, TypeExample>;
    /** Capitals and punctuation belong to the text, so it is kept exactly as typed. */
    keepsCase?: boolean;
    /** Comes with the data only: a fixed set that nobody has to add to. */
    provided?: boolean;
};

export const WORD_TYPES: WordType[] = [
    {
        value: NOUN, label: "noun", group: "noun", tip: "A person, place, thing or idea: friend, house, time.",
        examples: {
            en: { text: "This is my *house*." },
            fr: { text: "C'est ma *maison*.", meaning: "This is my house." },
            ru: { text: "Э́то мой *дом*.", meaning: "This is my house." },
            de: { text: "Das ist mein *Haus*.", meaning: "This is my house." },
        },
    },
    {
        value: "article", label: "article", group: "small", tip: "The small word that comes with a noun: a, the. Russian has none.",
        examples: {
            en: { text: "*The* house is big." },
            fr: { text: "*La* maison est grande.", meaning: "The house is big." },
            de: { text: "*Das* Haus ist groß.", meaning: "The house is big." },
        },
    },
    {
        value: "verb", label: "verb", group: "verb", tip: "Something you do or are. Enter the basic form: (to) live.",
        examples: {
            en: { text: "I *live* in London." },
            fr: { text: "J'*habite* à Paris.", meaning: "I live in Paris.", basic: "habiter" },
            ru: { text: "Я *живу́* в Москве́.", meaning: "I live in Moscow.", basic: "жить" },
            de: { text: "Ich *lebe* in Berlin.", meaning: "I live in Berlin.", basic: "leben" },
        },
    },
    {
        value: "adjective", label: "adjective", group: "adjective", tip: "Describes a noun: a big city.",
        examples: {
            en: { text: "It is a *big* garden." },
            fr: { text: "C'est un *grand* jardin.", meaning: "It is a big garden." },
            ru: { text: "Э́то *большо́й* го́род.", meaning: "It is a big city." },
            de: { text: "Das ist ein *großer* Garten.", meaning: "It is a big garden.", basic: "groß" },
        },
    },
    {
        value: "adverb", label: "adverb", group: "adverb", tip: "Says how, when or where: quickly, today, here.",
        examples: {
            en: { text: "I am working *today*." },
            fr: { text: "Je travaille *aujourd'hui*.", meaning: "I am working today." },
            ru: { text: "Я рабо́таю *сего́дня*.", meaning: "I am working today." },
            de: { text: "Ich arbeite *heute*.", meaning: "I am working today." },
        },
    },
    {
        value: "pronoun", label: "pronoun", group: "small", tip: "Stands in for a noun: I, you, this.",
        examples: {
            en: { text: "*She* is reading a book." },
            fr: { text: "*Elle* lit un livre.", meaning: "She is reading a book." },
            ru: { text: "*Она́* чита́ет кни́гу.", meaning: "She is reading a book." },
            de: { text: "*Sie* liest ein Buch.", meaning: "She is reading a book." },
        },
    },
    {
        value: "preposition", label: "preposition", group: "small", tip: "A small word before a noun: in, on, with.",
        examples: {
            en: { text: "The book is *on* the table." },
            fr: { text: "Le livre est *sur* la table.", meaning: "The book is on the table." },
            ru: { text: "Кни́га *на* столе́.", meaning: "The book is on the table." },
            de: { text: "Das Buch liegt *auf* dem Tisch.", meaning: "The book is on the table." },
        },
    },
    {
        value: "number", label: "number", group: "small", tip: "Counts or orders: five, first.",
        examples: {
            en: { text: "I have *two* brothers." },
            fr: { text: "J'ai *deux* frères.", meaning: "I have two brothers." },
            ru: { text: "У меня́ *два* бра́та.", meaning: "I have two brothers." },
            de: { text: "Ich habe *zwei* Brüder.", meaning: "I have two brothers." },
        },
    },
    {
        value: PHRASE, label: "phrase", tip: "Words that belong together, but no full sentence: good morning.", keepsCase: true,
        examples: {
            en: { text: "*Good morning*, Anna!" },
            fr: { text: "*Bonne nuit*, Anna !", meaning: "Good night, Anna!" },
            ru: { text: "*До́брое у́тро*, А́нна!", meaning: "Good morning, Anna!" },
            de: { text: "*Guten Morgen*, Anna!", meaning: "Good morning, Anna!" },
        },
    },
    {
        value: SENTENCE, label: "sentence", tip: "A full sentence to learn as a whole.", keepsCase: true,
        examples: {
            en: { text: "*How are you?*" },
            fr: { text: "*Comment ça va ?*", meaning: "How are you?" },
            ru: { text: "*Как дела́?*", meaning: "How are you?" },
            de: { text: "*Wie geht es dir?*", meaning: "How are you?" },
        },
    },
    { value: LETTER, label: "letter", tip: "One letter of the alphabet; its translation is its sound.", examples: {}, keepsCase: true, provided: true },
    {
        value: "other", label: "other", group: "small", tip: "Anything else: and, not, oh.",
        examples: {
            en: { text: "tea *and* coffee" },
            fr: { text: "thé *et* café", meaning: "tea and coffee" },
            ru: { text: "чай *и* ко́фе", meaning: "tea and coffee" },
            de: { text: "Tee *und* Kaffee", meaning: "tea and coffee" },
        },
    },
];

export type StageId = "alphabet" | "words" | "phrases" | "sentences";

export type Stage = {
    id: StageId;
    label: string;
    /** Can't be filled by the user, so it is only shown while the list has words for it. */
    provided?: boolean;
};

export const groupOf = (type: string): TypeGroup | undefined => WORD_TYPES.find(({ value }) => value === type)?.group;

/** The steps of the word ladder, in learning order. A word's type decides its stage. */
export const STAGES: Stage[] = [
    { id: "alphabet", label: "Alphabet", provided: true },
    { id: "words", label: "Words" },
    { id: "phrases", label: "Phrases" },
    { id: "sentences", label: "Sentences" },
];

const STAGE_BY_TYPE: Record<string, StageId> = { [LETTER]: "alphabet", [PHRASE]: "phrases", [SENTENCE]: "sentences" };

export const stageOf = (type: string): StageId => STAGE_BY_TYPE[type] ?? "words";

export type Language = {
    label: string;
    /** What a noun needs besides the word itself; missing when there is nothing to learn. */
    noun?: {
        field: "article" | "gender";
        label: string;
        /** "tone" picks the style's colour, 1 to 3. */
        options: (Option & { tone: number })[];
        /** Help for choosing the right option. */
        tip: string;
    };
    capitalNouns?: boolean;
    /** Replaces "English" where a translation into English makes no sense. */
    meaningLabel?: string;
};

const MASCULINE = { value: "m", label: "masculine", tone: 1 };
const FEMININE = { value: "f", label: "feminine", tone: 2 };
const NEUTER = { value: "n", label: "neuter", tone: 3 };

export const LANGUAGES: Record<string, Language> = {
    en: {
        label: "English",
        meaningLabel: "Meaning",
    },
    fr: {
        label: "French",
        // The gender and not the article: "l'eau" doesn't show which one it is.
        noun: {
            field: "gender",
            label: "Gender",
            options: [MASCULINE, FEMININE],
            tip: "Words in -tion, -té or -ette are usually feminine, in -ment, -age or -eau masculine. Look up the others.",
        },
    },
    de: {
        label: "German",
        noun: {
            field: "article",
            label: "Article",
            options: [
                { value: "der", label: "der", tone: 1 },
                { value: "die", label: "die", tone: 2 },
                { value: "das", label: "das", tone: 3 },
            ],
            tip: "Words in -ung, -heit or -keit are die, in -chen das. Look up most others.",
        },
        capitalNouns: true,
    },
    ru: {
        label: "Russian",
        noun: {
            field: "gender",
            label: "Gender",
            options: [MASCULINE, FEMININE, NEUTER],
            tip: "Last letter: a consonant or -й is usually masculine, -а or -я feminine, -о or -е neuter. Look up words ending in -ь.",
        },
    },
};

export const LANGUAGE_OPTIONS: Option[] = Object.entries(LANGUAGES).map(([value, { label }]) => ({ value, label }));

/** The translation the shared samples come with. Any other language belongs in the user's own note. */
export const TRANSLATIONS = [
    { id: "en", label: "English" },
];

/** The user's own field: free text, never filled by the samples. */
export const NOTE = { label: "In your words", placeholder: "Your language or a memory hook" };

/** Choices for how many new words a stage gives per day; the default is NEW_PER_DAY in review.ts. */
export const NEW_PER_DAY_OPTIONS: Option[] = ["5", "10", "15", "20"].map((count) => ({ value: count, label: count }));

/** All shortcuts, as listed in the settings. */
export const KEYS = [
    { keys: ["Esc"], text: "Open or close the settings, cancel a question" },
    { keys: ["Space"], text: "Study: show the answer" },
    { keys: ["1"], text: "Study: missed" },
    { keys: ["2"], text: "Study: knew it" },
    { keys: ["←", "→"], text: "Browse: previous and next word" },
];

export const REPOSITORY = "https://github.com/Eceakinci/MindMapping";

/** One sample per language; "contents" are files in data/, loaded together as one list. */
export type Sample = { language: string; label: string; contents: unknown[] };

export const SAMPLES: Sample[] = [
    { language: "en", label: "English sample", contents: [sampleEnglish] },
    { language: "fr", label: "French sample", contents: [sampleFrench] },
    { language: "ru", label: "Russian sample", contents: [russianAlphabet, russianWords, russianPhrases] },
    { language: "de", label: "German sample", contents: [sampleGerman] },
];
