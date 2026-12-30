// ----------------------------------------------------------------------------------------
//   author          : Kutay Coskuner
//   ai-contributors : Claude Opus 5.6 (claude-opus-5-6)
//   last update     : 2026-12-30
//   disclaimer      : Provided as is, without warranty of any kind; use at your own risk.
//                     Check outputs before relying on them.
// ----------------------------------------------------------------------------------------
// storage.ts -- reads, checks, saves, erases and exports the user's data.
//
// Used by app/page.tsx. Nothing is sent anywhere. The browser's localStorage is written only by
// saveAll(), which the page calls only while the user has saving switched on.
// Import accepts the app's own export, a plain list (older exports) and the files in data/.

import { parseProgress, type Progress } from "./review";
import { DEFAULT_VOICE, type VoiceSettings } from "./speech";
import { parseStats, type StatRow } from "./stats";

export type Word = {
    /** "de" or "ru"; see LANGUAGES in src/data/ui.ts. */
    language: string;
    type: string;
    article: string;
    gender: string;
    /** Russian words carry their stress as an accent: "вода́". */
    word: string;
    /** By language: { en: "water" }. */
    translations: Record<string, string>;
    /** The user's own words: their language, a memory hook, anything. */
    note: string;
    example: string;
    /** What the daily review remembers; missing until the word is studied. */
    progress?: Progress;
};

export type ParsedWords = {
    words: Word[];
    /** Entries left out because they have no word. */
    skipped: number;
    /** Empty for files without statistics. */
    stats: StatRow[];
};

export type Theme = "light" | "dark";
/** What is saved besides the words; "language" is the one being trained. */
export type Settings = { theme: Theme; style: string; language: string | null; newPerDay: number; voice: VoiceSettings; wordColours: boolean };

export type SavedData = {
    /** "off": nothing saved. "broken": something is saved but can't be read. */
    state: "off" | "on" | "broken";
    words: Word[];
    stats: StatRow[];
    theme: Theme;
    style: string | null;
    language: string | null;
    newPerDay: number | null;
    voice: VoiceSettings;
    /** Highlights behind words, by word type. */
    wordColours: boolean;
};

const KEYS = { words: "mindmapping.words", stats: "mindmapping.stats", theme: "mindmapping.theme", style: "mindmapping.style", language: "mindmapping.language", newPerDay: "mindmapping.newPerDay", voice: "mindmapping.voice", wordColours: "mindmapping.wordColours" };

const CYRILLIC = /[\u0400-\u04FF]/;
const STRESS_MARK = /\u0301/g;

const text = (value: unknown): string => (typeof value === "string" ? value.trim() : "");

const texts = (value: unknown): Record<string, string> =>
    value && typeof value === "object"
        ? Object.fromEntries(Object.entries(value).map(([key, item]) => [key, text(item)]).filter(([, item]) => item))
        : {};

/** English stays a translation; other languages, from files before notes existed, become part of the note. */
function splitTranslations(record: Record<string, unknown>): Pick<Word, "translations" | "note"> {
    const { en, ...others } = texts(record.translations);
    return { translations: en ? { en } : {}, note: [text(record.note), ...Object.values(others)].filter(Boolean).join(", ") };
}

/** The word as it is compared: without stress marks and capitals. */
export const plainWord = (word: string): string => word.trim().toLowerCase().normalize("NFC").replace(STRESS_MARK, "");

/**
 * Turns any supported file content into a word list.
 * Unknown fields (e.g. "meanings") are kept, so an export doesn't lose them.
 * Throws when the content holds no word list at all.
 */
export function parseWords(raw: unknown): ParsedWords {
    const file = Array.isArray(raw) ? { data: raw } : (raw as { data?: unknown; meta?: { language?: unknown } } | null);
    const content = file?.data;
    if (!content || typeof content !== "object") throw new Error("No word list found");

    const fileLanguage = text((file as { meta?: { language?: unknown } }).meta?.language);
    const entries: unknown[] = Array.isArray(content) ? content : Object.values(content);
    const words: Word[] = [];
    for (const entry of entries) {
        if (!entry || typeof entry !== "object") continue;
        const record = entry as Record<string, unknown>;
        const word = text(record.word);
        if (!word) continue;
        const examples = Array.isArray(record.examples) ? record.examples : [];
        words.push({
            ...record,
            // Files from before languages existed were German.
            language: text(record.language) || fileLanguage || (CYRILLIC.test(word) ? "ru" : "de"),
            type: text(record.type),
            article: text(record.article),
            gender: text(record.gender),
            word,
            ...splitTranslations(record),
            example: text(record.example) || text(examples[0]),
            progress: parseProgress(record.progress),
        });
    }
    if (entries.length > 0 && words.length === 0) throw new Error("No words found");
    return { words, skipped: entries.length - words.length, stats: parseStats((file as { stats?: unknown }).stats) };
}

/** Damaged settings fall back to the default, which sends nothing to a server. */
function parseVoice(saved: string | null): VoiceSettings {
    try {
        const { online, chosen } = JSON.parse(saved ?? "{}");
        return { online: online === true, chosen: texts(chosen) };
    } catch {
        return DEFAULT_VOICE;
    }
}

/** Reads what this browser holds. Saved words mean that the user has saving switched on. */
export function loadSaved(): SavedData {
    const saved: SavedData = { state: "off", words: [], stats: [], theme: "light", style: null, language: null, newPerDay: null, voice: DEFAULT_VOICE, wordColours: false };
    try {
        if (localStorage.getItem(KEYS.theme) === "dark") saved.theme = "dark";
        saved.style = localStorage.getItem(KEYS.style);
        saved.language = localStorage.getItem(KEYS.language);
        const newPerDay = Number(localStorage.getItem(KEYS.newPerDay));
        if (Number.isInteger(newPerDay) && newPerDay > 0) saved.newPerDay = newPerDay;
        saved.voice = parseVoice(localStorage.getItem(KEYS.voice));
        saved.wordColours = localStorage.getItem(KEYS.wordColours) === "on";
        const words = localStorage.getItem(KEYS.words);
        if (words === null) return saved;
        saved.state = "broken";
        // Both are read before either is used, so damaged data is never half loaded and then saved over.
        const stats = parseStats(JSON.parse(localStorage.getItem(KEYS.stats) ?? "[]"));
        saved.words = parseWords(JSON.parse(words)).words;
        saved.stats = stats;
        saved.state = "on";
    } catch {
        // The state says it: "off" when storage is blocked, "broken" when the content is damaged.
    }
    return saved;
}

/** Saves everything; returns false when the browser refuses (private mode, storage full). */
export function saveAll(words: Word[], stats: StatRow[], settings: Settings): boolean {
    try {
        localStorage.setItem(KEYS.words, JSON.stringify(words));
        localStorage.setItem(KEYS.stats, JSON.stringify(stats));
        localStorage.setItem(KEYS.theme, settings.theme);
        localStorage.setItem(KEYS.style, settings.style);
        localStorage.setItem(KEYS.newPerDay, String(settings.newPerDay));
        localStorage.setItem(KEYS.voice, JSON.stringify(settings.voice));
        localStorage.setItem(KEYS.wordColours, settings.wordColours ? "on" : "off");
        if (settings.language) localStorage.setItem(KEYS.language, settings.language);
        return true;
    } catch {
        return false;
    }
}

/** Removes everything the app has saved in this browser. */
export function eraseSaved(): void {
    try {
        Object.values(KEYS).forEach((key) => localStorage.removeItem(key));
    } catch {
        // Storage is blocked, so nothing was saved in the first place.
    }
}

/** The same word, whatever its stress marks and capitals. */
export const wordKey = ({ language, word }: Word): string => `${language} ${plainWord(word)}`;

/** Offers the words and statistics as a JSON file download. */
export function downloadData(words: Word[], stats: StatRow[], filename = "vocab.json"): void {
    const blob = new Blob([JSON.stringify({ meta: { version: "1.5" }, data: words, stats }, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    link.click();
    URL.revokeObjectURL(url);
}
