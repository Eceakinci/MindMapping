// ----------------------------------------------------------------------------------------
//   author          : Kutay Coskuner
//   ai-contributors : Claude Opus 5.6 (claude-opus-5-6)
//   last update     : 2026-12-30
//   disclaimer      : Provided as is, without warranty of any kind; use at your own risk.
//                     Check outputs before relying on them.
// ----------------------------------------------------------------------------------------
// Overlay.tsx -- the start screen: choose the language to train, then where its words come from.
//
// Shown while no language is chosen, or while the chosen one has no words.

"use client";
import { LANGUAGE_OPTIONS, SAMPLES, type Option, type Sample } from "../data/ui";

type Props = {
    /** The chosen language, if any. */
    language?: Option;
    /** Called without a language to choose again. */
    onLanguage: (language: string | null) => void;
    onUseSample: (sample: Sample) => void;
    onCreate: () => void;
    onPickFile: () => void;
    onDropFile: (file: File) => void;
};

export default function Overlay({ language, onLanguage, onUseSample, onCreate, onPickFile, onDropFile }: Props) {
    return (
        <section
            className="start panel"
            aria-labelledby="start-title"
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
                e.preventDefault();
                const file = e.dataTransfer.files?.[0];
                if (file) onDropFile(file);
            }}
        >
            <h2 id="start-title" className="panel-title">{language ? `Start ${language.label}` : "Which language do you want to train?"}</h2>
            {language ? (
                <div className="options">
                    {SAMPLES.filter((sample) => sample.language === language.value).map((sample) => (
                        <button key={sample.language} type="button" className="bar option" onClick={() => onUseSample(sample)}>
                            <span>{sample.label}</span>
                            <small>ready to study</small>
                        </button>
                    ))}
                    <button type="button" className="bar option" onClick={onPickFile}>
                        <span>Use my own file</span>
                        <small>JSON, click or drop it here</small>
                    </button>
                    <button type="button" className="bar option" onClick={onCreate}>
                        <span>Start empty</span>
                        <small>create your first word</small>
                    </button>
                    <button type="button" className="bar option" onClick={() => onLanguage(null)}>
                        <span>Choose another language</span>
                    </button>
                </div>
            ) : (
                <div className="options">
                    {LANGUAGE_OPTIONS.map(({ value, label }) => (
                        <button key={value} type="button" className="bar option" onClick={() => onLanguage(value)}>
                            <span>{label}</span>
                        </button>
                    ))}
                </div>
            )}
        </section>
    );
}
