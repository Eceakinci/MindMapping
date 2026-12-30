// ----------------------------------------------------------------------------------------
//   author          : Kutay Coskuner
//   ai-contributors : Claude Opus 5.6 (claude-opus-5-6)
//   last update     : 2026-12-30
//   disclaimer      : Provided as is, without warranty of any kind; use at your own risk.
//                     Check outputs before relying on them.
// ----------------------------------------------------------------------------------------
// speech.ts -- reads a text aloud with a voice installed on the user's device.
//
// Uses offline voices only: some browsers also offer online voices, and those would send the
// text to a server. Which languages work depends on the device.

const STRESS_MARK = /\u0301/g;
/** Slightly slower than normal speech, for learners. */
const RATE = 0.85;
/** Browsers load their voices in the background; how long to wait for them, in milliseconds. */
const VOICES_TIMEOUT = 1000;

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

/** Speaks the text; returns false when the device has no offline voice for the language. */
export async function speak(text: string, language: string): Promise<boolean> {
    if (!("speechSynthesis" in window)) return false;
    const voice = (await loadVoices()).find((v) => v.localService && v.lang.toLowerCase().startsWith(language));
    if (!voice) return false;
    // Voices know the stress themselves, and some stumble over the mark.
    const utterance = new SpeechSynthesisUtterance(text.normalize("NFC").replace(STRESS_MARK, ""));
    utterance.voice = voice;
    utterance.lang = voice.lang;
    utterance.rate = RATE;
    speechSynthesis.cancel();
    speechSynthesis.speak(utterance);
    return true;
}
