// ----------------------------------------------------------------------------------------
//   author          : Kutay Coskuner
//   ai-contributors : Claude Opus 5.6 (claude-opus-5-6)
//   last update     : 2026-12-30
//   disclaimer      : Provided as is, without warranty of any kind; use at your own risk.
//                     Check outputs before relying on them.
// ----------------------------------------------------------------------------------------
// VoicePanel.tsx -- the Voice tab of the settings: which languages can be read aloud, and how to
// add a voice to the device.
//
// The app can't install a voice, so it shows the steps for the user's system. The texts are in
// src/data/ui.ts; app/page.tsx holds the voice settings.

"use client";
import { ChevronLeft, ChevronRight, Volume2 } from "lucide-react";
import { useEffect, useState } from "react";
import { LANGUAGES, ONLINE_VOICES, VOICE_SYSTEMS, type Option } from "../data/ui";
import { pickVoice, speak, voicesFor, watchVoices, type VoiceSettings } from "../utils/speech";
import { Choice } from "./WordForm";

type Props = {
    languages: Option[];
    value: VoiceSettings;
    onChange: (value: VoiceSettings) => void;
    /** Opens with the steps for this language instead of the list. */
    setUp?: string;
};

/** The user's system, as far as the browser tells; the steps of the others are one click away. */
function currentSystem(): string {
    const { userAgent, maxTouchPoints } = navigator;
    // An iPad calls itself a Mac, but no Mac has a touch screen.
    if (/Macintosh/.test(userAgent) && maxTouchPoints > 1) return "ios";
    return VOICE_SYSTEMS.find(({ sign }) => sign.test(userAgent))?.value ?? VOICE_SYSTEMS[0].value;
}

export default function VoicePanel({ languages, value, onChange, setUp }: Props) {
    const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
    /** The language whose steps are shown; null shows the list. */
    const [guide, setGuide] = useState<string | null>(setUp ?? null);
    const [system, setSystem] = useState(currentSystem);
    /** The language whose voice didn't play. */
    const [failed, setFailed] = useState<string | null>(null);

    // Reads the voices again when the steps close: the user may have added one.
    useEffect(() => watchVoices(setVoices), [guide]);

    const test = (language: string, settings: VoiceSettings) => {
        setFailed(null);
        speak(LANGUAGES[language]?.greeting ?? "1, 2, 3", language, settings, () => setFailed(language));
    };

    if (guide) {
        const label = languages.find((option) => option.value === guide)?.label ?? guide;
        return (
            <>
                <Choice label={`Add a voice for ${label} on`} name="voice-system" options={VOICE_SYSTEMS} value={system} onChange={setSystem} />
                <ol className="steps">
                    {VOICE_SYSTEMS.find((option) => option.value === system)?.steps.map((step) => <li key={step}>{step.replaceAll("{language}", label)}</li>)}
                </ol>
                <button type="button" className="bar" onClick={() => setGuide(null)}>Check again</button>
            </>
        );
    }

    return (
        <>
            <ul className="voices">
                {languages.map(({ value: language, label }) => {
                    const usable = voicesFor(voices, language, value.online);
                    const voice = pickVoice(usable, value.chosen[language]);
                    const position = voice ? usable.indexOf(voice) : 0;
                    const online = voicesFor(voices, language, true).length;
                    const found = voice
                        ? `${voice.name}${voice.localService ? "" : " (online)"}${usable.length > 1 ? `, ${position + 1} of ${usable.length}` : ""}`
                        : `No voice on this device${online ? `, ${online} online` : ""}`;
                    /** Picks the voice before or after this one and lets it speak. */
                    const turn = (by: number) => {
                        const { voiceURI } = usable[(position + by + usable.length) % usable.length];
                        const next = { ...value, chosen: { ...value.chosen, [language]: voiceURI } };
                        onChange(next);
                        test(language, next);
                    };
                    return (
                        <li key={language}>
                            <div>
                                <b>{label}</b>
                                <small>{found}</small>
                                {failed === language && <small role="alert">This voice didn't play.</small>}
                            </div>
                            {usable.length > 1 && (
                                <>
                                    <button type="button" className="bar" aria-label={`Previous ${label} voice`} onClick={() => turn(-1)}><ChevronLeft size={18} strokeWidth={1.5} /></button>
                                    <button type="button" className="bar" aria-label={`Next ${label} voice`} onClick={() => turn(1)}><ChevronRight size={18} strokeWidth={1.5} /></button>
                                </>
                            )}
                            {voice && <button type="button" className="bar" aria-label={`Test ${label} voice`} onClick={() => test(language, value)}><Volume2 size={18} strokeWidth={1.5} /></button>}
                            {(!voice || failed === language) && (
                                <button type="button" className="bar" aria-label={`Set up ${label} voice`} onClick={() => { setFailed(null); setGuide(language); }}>Set up</button>
                            )}
                        </li>
                    );
                })}
            </ul>
            <Choice
                label={ONLINE_VOICES.label}
                name="voice-online"
                options={ONLINE_VOICES.options}
                value={value.online ? "on" : "off"}
                onChange={(online) => onChange({ ...value, online: online === "on" })}
            />
            <p className="voice-note">{ONLINE_VOICES.note}</p>
        </>
    );
}
