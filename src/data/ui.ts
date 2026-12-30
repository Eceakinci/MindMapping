// ----------------------------------------------------------------------------------------
//   author          : Kutay Coskuner
//   ai-contributors : Claude Opus 5.6 (claude-opus-5-6)
//   last update     : 2026-12-30
//   disclaimer      : Provided as is, without warranty of any kind; use at your own risk.
//                     Check outputs before relying on them.
// ----------------------------------------------------------------------------------------
// ui.ts -- the fixed lists the app is built from: menu, word types, stages, languages, samples, tales.
//
// Add an entry here to add it on screen; the components only render these lists.

import { BookOpen, Database, Layers, LibraryBig, Pencil, Plus, Trash2, type LucideIcon } from "lucide-react";
import sampleGerman from "../../data/sample-de.json";
import sampleEnglish from "../../data/sample-en.json";
import sampleFinnish from "../../data/sample-fi.json";
import sampleFrench from "../../data/sample-fr.json";
import icelandicAlphabet from "../../data/sample-is-alphabet.json";
import icelandicWords from "../../data/sample-is.json";
import russianAlphabet from "../../data/sample-ru-alphabet.json";
import russianPhrases from "../../data/sample-ru-phrases.json";
import russianWords from "../../data/sample-ru.json";
import germanTales from "../../data/tales-de.json";
import englishTales from "../../data/tales-en.json";
import finnishTales from "../../data/tales-fi.json";
import frenchTales from "../../data/tales-fr.json";
import icelandicTales from "../../data/tales-is.json";
import russianTales from "../../data/tales-ru.json";
import { EFFECTIVE_FROM, EFFECTIVE_SHARE, ROUNDS } from "../utils/review";
import type { Tale } from "../utils/tales";

export type MenuAction = "study" | "read" | "browse" | "create" | "update" | "delete" | "data";

export type MenuEntry = {
    id: MenuAction;
    label: string;
    icon: LucideIcon;
    /** Entry only makes sense while there is at least one word. */
    needsWords: boolean;
};

export const MENU: MenuEntry[] = [
    { id: "study", label: "Study", icon: BookOpen, needsWords: false },
    { id: "read", label: "Read", icon: LibraryBig, needsWords: false },
    { id: "browse", label: "Browse", icon: Layers, needsWords: true },
    { id: "create", label: "Create", icon: Plus, needsWords: false },
    { id: "update", label: "Update", icon: Pencil, needsWords: true },
    { id: "delete", label: "Delete", icon: Trash2, needsWords: true },
    { id: "data", label: "Data", icon: Database, needsWords: false },
];

export type Option = { value: string; label: string };

export const NOUN = "noun";
export const ARTICLE = "article";
export const LETTER = "letter";
export const PHRASE = "phrase";
export const SENTENCE = "sentence";

/** The colour of a type; the styles set it as --type-<group>. Types can share one. */
export type TypeGroup = "noun" | "article" | "verb" | "adjective" | "adverb" | "pronoun" | "preposition" | "number" | "other";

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
            fi: { text: "Tämä on *talo*.", meaning: "This is a house." },
            is: { text: "Þetta er *húsið* mitt.", meaning: "This is my house.", basic: "hús" },
        },
    },
    {
        value: ARTICLE, label: "article", group: "article", tip: "The small word that comes with a noun: a, the. Not every language has one.",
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
            fi: { text: "*Asun* Helsingissä.", meaning: "I live in Helsinki.", basic: "asua" },
            is: { text: "Ég *bý* í Reykjavík.", meaning: "I live in Reykjavík.", basic: "búa" },
        },
    },
    {
        value: "adjective", label: "adjective", group: "adjective", tip: "Describes a noun: a big city.",
        examples: {
            en: { text: "It is a *big* garden." },
            fr: { text: "C'est un *grand* jardin.", meaning: "It is a big garden." },
            ru: { text: "Э́то *большо́й* го́род.", meaning: "It is a big city." },
            de: { text: "Das ist ein *großer* Garten.", meaning: "It is a big garden.", basic: "groß" },
            fi: { text: "Se on *suuri* puutarha.", meaning: "It is a big garden." },
            is: { text: "Þetta er *stór* garður.", meaning: "It is a big garden." },
        },
    },
    {
        value: "adverb", label: "adverb", group: "adverb", tip: "Says how, when or where: quickly, today, here.",
        examples: {
            en: { text: "I am working *today*." },
            fr: { text: "Je travaille *aujourd'hui*.", meaning: "I am working today." },
            ru: { text: "Я рабо́таю *сего́дня*.", meaning: "I am working today." },
            de: { text: "Ich arbeite *heute*.", meaning: "I am working today." },
            fi: { text: "Työskentelen *tänään*.", meaning: "I am working today." },
            is: { text: "Ég er að vinna *núna*.", meaning: "I am working now." },
        },
    },
    {
        value: "pronoun", label: "pronoun", group: "pronoun", tip: "Stands in for a noun: I, you, this.",
        examples: {
            en: { text: "*She* is reading a book." },
            fr: { text: "*Elle* lit un livre.", meaning: "She is reading a book." },
            ru: { text: "*Она́* чита́ет кни́гу.", meaning: "She is reading a book." },
            de: { text: "*Sie* liest ein Buch.", meaning: "She is reading a book." },
            fi: { text: "*Hän* lukee kirjaa.", meaning: "He or she is reading a book." },
            is: { text: "*Hún* les bók.", meaning: "She is reading a book." },
        },
    },
    {
        value: "preposition", label: "preposition", group: "preposition", tip: "A small word before a noun: in, on, with.",
        examples: {
            en: { text: "The book is *on* the table." },
            fr: { text: "Le livre est *sur* la table.", meaning: "The book is on the table." },
            ru: { text: "Кни́га *на* столе́.", meaning: "The book is on the table." },
            de: { text: "Das Buch liegt *auf* dem Tisch.", meaning: "The book is on the table." },
            fi: { text: "Kirja on pöydän *alla*.", meaning: "The book is under the table." },
            is: { text: "Bókin er *á* borðinu.", meaning: "The book is on the table." },
        },
    },
    {
        value: "number", label: "number", group: "number", tip: "Counts or orders: five, first.",
        examples: {
            en: { text: "I have *two* brothers." },
            fr: { text: "J'ai *deux* frères.", meaning: "I have two brothers." },
            ru: { text: "У меня́ *два* бра́та.", meaning: "I have two brothers." },
            de: { text: "Ich habe *zwei* Brüder.", meaning: "I have two brothers." },
            fi: { text: "Minulla on *kaksi* veljeä.", meaning: "I have two brothers." },
            is: { text: "Ég á *tvo* bræður.", meaning: "I have two brothers.", basic: "tveir" },
        },
    },
    {
        value: PHRASE, label: "phrase", tip: "Words that belong together, but no full sentence: good morning.", keepsCase: true,
        examples: {
            en: { text: "*Good morning*, Anna!" },
            fr: { text: "*Bonne nuit*, Anna !", meaning: "Good night, Anna!" },
            ru: { text: "*До́брое у́тро*, А́нна!", meaning: "Good morning, Anna!" },
            de: { text: "*Guten Morgen*, Anna!", meaning: "Good morning, Anna!" },
            fi: { text: "*Hyvää huomenta*, Anna!", meaning: "Good morning, Anna!" },
            is: { text: "*Góða nótt*, Anna!", meaning: "Good night, Anna!" },
        },
    },
    {
        value: SENTENCE, label: "sentence", tip: "A full sentence to learn as a whole.", keepsCase: true,
        examples: {
            en: { text: "*How are you?*" },
            fr: { text: "*Comment ça va ?*", meaning: "How are you?" },
            ru: { text: "*Как дела́?*", meaning: "How are you?" },
            de: { text: "*Wie geht es dir?*", meaning: "How are you?" },
            fi: { text: "*Mitä kuuluu?*", meaning: "How are you?" },
            is: { text: "*Hvernig hefur þú það?*", meaning: "How are you?" },
        },
    },
    { value: LETTER, label: "letter", tip: "One letter of the alphabet; its translation is its sound.", examples: {}, keepsCase: true, provided: true },
    {
        value: "other", label: "other", group: "other", tip: "Anything else: and, not, oh.",
        examples: {
            en: { text: "tea *and* coffee" },
            fr: { text: "thé *et* café", meaning: "tea and coffee" },
            ru: { text: "чай *и* ко́фе", meaning: "tea and coffee" },
            de: { text: "Tee *und* Kaffee", meaning: "tea and coffee" },
            fi: { text: "tee *ja* kahvi", meaning: "tea and coffee" },
            is: { text: "te *og* kaffi", meaning: "tea and coffee" },
        },
    },
];

export type StageId = "alphabet" | "words" | "phrases" | "sentences";

export type Stage = {
    id: StageId;
    label: string;
    /** What it holds: "1 new letter", "5 new letters". */
    one: string;
    many: string;
    /** Can't be filled by the user, so it is only shown while the list has words for it. */
    provided?: boolean;
};

export const groupOf = (type: string): TypeGroup | undefined => WORD_TYPES.find(({ value }) => value === type)?.group;

/** The steps of the word ladder, in learning order. A word's type decides its stage. */
export const STAGES: Stage[] = [
    { id: "alphabet", label: "Alphabet", one: "letter", many: "letters", provided: true },
    { id: "words", label: "Words", one: "word", many: "words" },
    { id: "phrases", label: "Phrases", one: "phrase", many: "phrases" },
    { id: "sentences", label: "Sentences", one: "sentence", many: "sentences" },
];

const STAGE_BY_TYPE: Record<string, StageId> = { [LETTER]: "alphabet", [PHRASE]: "phrases", [SENTENCE]: "sentences" };

export const stageOf = (type: string): StageId => STAGE_BY_TYPE[type] ?? "words";

export type Language = {
    label: string;
    /** What a voice says when it is tested. */
    greeting: string;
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
        greeting: "Hello, how are you?",
        meaningLabel: "Meaning",
    },
    fr: {
        label: "French",
        greeting: "Bonjour, comment ça va ?",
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
        greeting: "Hallo, wie geht es dir?",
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
        greeting: "Привет, как дела?",
        noun: {
            field: "gender",
            label: "Gender",
            options: [MASCULINE, FEMININE, NEUTER],
            tip: "Last letter: a consonant or -й is usually masculine, -а or -я feminine, -о or -е neuter. Look up words ending in -ь.",
        },
    },
    fi: {
        label: "Finnish",
        greeting: "Hei, mitä kuuluu?",
    },
    is: {
        label: "Icelandic",
        greeting: "Halló, hvernig hefur þú það?",
        noun: {
            field: "gender",
            label: "Gender",
            options: [MASCULINE, FEMININE, NEUTER],
            tip: "Words in -ur, -ll or -i are often masculine, in -a or -ing feminine. Look up the others.",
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

/** How many new words one lesson teaches: few enough to remember until its test. */
export const LESSON_SIZE = 5;

/** Choices for how many new words a stage gives per day; the default is NEW_PER_DAY in review.ts. */
export const NEW_PER_DAY_OPTIONS: Option[] = ["5", "10", "15", "20"].map((count) => ({ value: count, label: count }));

/** Switch for the highlights behind words; off until the user decides. */
export const WORD_COLOURS = {
    label: "Colour words by type",
    options: [{ value: "off", label: "Off" }, { value: "on", label: "On" }] as Option[],
};

/** Switch for voices that don't run on the device; off until the user decides. */
export const ONLINE_VOICES = {
    label: "Online voices",
    options: [{ value: "off", label: "Off" }, { value: "on", label: "On" }] as Option[],
    note: "They need no setup, but the browser sends every text it reads to a server on the internet. Not every browser has them.",
};

export type VoiceSystem = Option & {
    /** Found in the browser's user agent. */
    sign: RegExp;
    /** "{language}" is replaced by the language to add. */
    steps: string[];
};

const RESTART = "Close the browser completely, open it again and come back here. Still no voice? Try another browser: not every one finds all voices.";

/** How to add a voice, per system. The first match counts: Android also calls itself Linux. */
export const VOICE_SYSTEMS: VoiceSystem[] = [
    {
        value: "windows", label: "Windows", sign: /Windows/,
        steps: [
            "Open Settings > Time & Language > Language (Windows 11: Language & region).",
            "Choose Add a language and pick {language}. An icon shows whether it has text-to-speech.",
            "Keep Text-to-speech ticked, untick Set as my Windows display language, then choose Install.",
            RESTART,
        ],
    },
    {
        value: "ios", label: "iPhone, iPad", sign: /iPhone|iPad/,
        steps: [
            "Open Settings > Accessibility > Spoken Content (or Read & Speak) > Voices.",
            "Choose {language}, then a voice, and download it.",
            RESTART,
        ],
    },
    {
        value: "mac", label: "Mac", sign: /Macintosh/,
        steps: [
            "Open System Settings > Accessibility > Read & Speak (older: Spoken Content).",
            "Click the info button next to System voice.",
            "Choose {language} on the left, then click a voice to download it.",
            RESTART,
        ],
    },
    {
        value: "android", label: "Android", sign: /Android/,
        steps: [
            "Open Settings and search for text-to-speech. It is often under Accessibility; names differ between phones.",
            "Open the settings of the speech engine and choose Install voice data.",
            "Choose {language} and download it.",
            RESTART,
        ],
    },
    {
        value: "linux", label: "Linux", sign: /Linux/,
        steps: [
            "Install speech-dispatcher and a speech engine for {language}, e.g. espeak-ng, with your package manager.",
            RESTART,
        ],
    },
];

/** The statistics view. */
export const STATS = {
    /** Weeks in the calendar. */
    weeks: 12,
    /** Answers from which a day gets the next darker shade. */
    shades: [1, 10, 25, 50],
    vocabulary: [
        { id: "effective", label: "Effective" },
        { id: "learned", label: "Learned" },
        { id: "all", label: "In your list" },
    ] as const,
    note: `Learned: right in the test of its lesson. Effective: right in at least ${EFFECTIVE_SHARE * ROUNDS} of its last ${ROUNDS} rounds, or the same share from ${EFFECTIVE_FROM} rounds on. A round is the first answer on a day.`,
};

/** The tales to read, by language id. */
export const TALES: Record<string, Tale[]> = {
    en: englishTales.tales,
    fr: frenchTales.tales,
    de: germanTales.tales,
    ru: russianTales.tales,
    fi: finnishTales.tales,
    is: icelandicTales.tales,
};

/** Texts of the Read screen. */
export const READ = {
    hint: "Tap a word to look it up in your list.",
    unknown: "Not in your list.",
    noMeaning: "In your list, without a translation.",
    empty: "There are no tales in this language yet.",
};

/** All shortcuts, as listed in the settings. */
export const KEYS = [
    { keys: ["Esc"], text: "Open or close the settings, cancel a question" },
    { keys: ["Space"], text: "Study: show the answer, go on" },
    { keys: ["1"], text: "Review: missed" },
    { keys: ["2"], text: "Review: knew it" },
    { keys: ["1", "–", "4"], text: "Test: choose an answer" },
    { keys: ["←", "→"], text: "Browse, lesson and tale: previous and next" },
];

export const REPOSITORY = "https://github.com/Eceakinci/MindMapping";

/** One sample per language; "contents" are files in data/, loaded together as one list. */
export type Sample = { language: string; label: string; contents: unknown[] };

export const SAMPLES: Sample[] = [
    { language: "en", label: "English sample", contents: [sampleEnglish] },
    { language: "fr", label: "French sample", contents: [sampleFrench] },
    { language: "ru", label: "Russian sample", contents: [russianAlphabet, russianWords, russianPhrases] },
    { language: "de", label: "German sample", contents: [sampleGerman] },
    { language: "fi", label: "Finnish sample", contents: [sampleFinnish] },
    { language: "is", label: "Icelandic sample", contents: [icelandicAlphabet, icelandicWords] },
];
