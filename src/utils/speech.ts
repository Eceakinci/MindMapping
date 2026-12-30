// ----------------------------------------------------------------------------------------
//   author          : Kutay Coskuner
//   ai-contributors : Claude Opus 5.6 (claude-opus-5-6)
//   last update     : 2026-12-30
//   disclaimer      : Provided as is, without warranty of any kind; use at your own risk.
//                     Check outputs before relying on them.
// ----------------------------------------------------------------------------------------
// speech.ts -- reads a text aloud with a voice of the user's browser.
//
// Most voices are installed on the device. Some browsers also offer online voices, which send the
// text to a server: they are left out unless the user has switched them on.

const STRESS_MARK = /\u0301/g;
/** Slightly slower than normal speech, for learners. */
const RATE = 0.85;
/** Browsers load their voices in the background; how long to wait for them, in milliseconds. */
const VOICES_TIMEOUT = 1000;
/** The browser reports these when a newer text replaces the one being read. */
const REPLACED = ["canceled", "interrupted"];

/** Alone, these are also Russian words without stress, and then "о" sounds like "а". */
const LONE_VOWEL = /^[ао]$/i;

export type VoiceSettings = {
    /** Whether online voices may be used. */
    online: boolean;
    /** The voice picked per language, as its voiceURI. */
    chosen: Record<string, string>;
};

export const DEFAULT_VOICE: VoiceSettings = { online: false, chosen: {} };

/** "missing": no voice for the language. "failed": there is one, but it didn't play. */
export type SpeechProblem = "missing" | "failed";

/** Kept until the next one: some browsers drop an utterance nobody refers to, and its events with it. */
let speaking: SpeechSynthesisUtterance | null = null;
/** Counts the requests: one that was stopped or replaced while the voices load must not start any more. */
let latest = 0;

/** Calls back with the browser's voices, now and whenever they change; returns how to stop. */
export function watchVoices(onVoices: (voices: SpeechSynthesisVoice[]) => void): () => void {
    if (!("speechSynthesis" in window)) return () => {};
    const report = () => onVoices(speechSynthesis.getVoices());
    report();
    speechSynthesis.addEventListener("voiceschanged", report);
    return () => speechSynthesis.removeEventListener("voiceschanged", report);
}

function loadVoices(): Promise<SpeechSynthesisVoice[]> {
    const voices = speechSynthesis.getVoices();
    if (voices.length > 0) return Promise.resolve(voices);
    return new Promise((resolve) => {
        const done = () => {
            clearTimeout(timer);
            speechSynthesis.removeEventListener("voiceschanged", done);
            resolve(speechSynthesis.getVoices());
        };
        const timer = setTimeout(done, VOICES_TIMEOUT);
        speechSynthesis.addEventListener("voiceschanged", done);
    });
}

/** The voices for a language, those of the device first. */
export function voicesFor(voices: SpeechSynthesisVoice[], language: string, online: boolean): SpeechSynthesisVoice[] {
    return voices
        .filter((voice) => voice.lang.toLowerCase().split(/[-_]/)[0] === language && (online || voice.localService))
        .sort((a, b) => Number(b.localService) - Number(a.localService));
}

/** The user's choice while it is available, or else the first voice. */
export const pickVoice = (usable: SpeechSynthesisVoice[], chosen?: string): SpeechSynthesisVoice | undefined =>
    usable.find(({ voiceURI }) => voiceURI === chosen) ?? usable[0];

/** Reads the text aloud; "onProblem" is called when nothing can be heard. */
export async function speak(text: string, language: string, { online, chosen }: VoiceSettings, onProblem: (problem: SpeechProblem) => void): Promise<void> {
    const request = ++latest;
    const voices = "speechSynthesis" in window ? await loadVoices() : [];
    if (request !== latest) return;
    const voice = pickVoice(voicesFor(voices, language, online), chosen[language]);
    if (!voice) {
        onProblem("missing");
        return;
    }
    // Voices know the stress themselves, and some stumble over the mark.
    const plain = text.normalize("NFC").replace(STRESS_MARK, "");
    const utterance = new SpeechSynthesisUtterance(LONE_VOWEL.test(plain) ? `${plain}\u0301` : plain);
    utterance.voice = voice;
    utterance.lang = voice.lang;
    utterance.rate = RATE;
    utterance.onerror = ({ error }) => {
        if (!REPLACED.includes(error)) onProblem("failed");
    };
    speaking = utterance;
    speechSynthesis.cancel();
    speechSynthesis.speak(speaking);
}

/** Ends the reading, e.g. when its text leaves the screen. */
export function stopSpeaking(): void {
    latest++;
    if ("speechSynthesis" in window) speechSynthesis.cancel();
}
