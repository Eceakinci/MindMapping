// ----------------------------------------------------------------------------------------
//   author          : Kutay Coskuner
//   ai-contributors : Claude Opus 5.6 (claude-opus-5-6)
//   last update     : 2026-12-30
//   disclaimer      : Provided as is, without warranty of any kind; use at your own risk.
//                     Check outputs before relying on them.
// ----------------------------------------------------------------------------------------
// DataPanel.tsx -- the "Data" screen: where the user decides what happens to their words.
//
// Only shows the choices; app/page.tsx carries them out.

"use client";
import { SAMPLES, type Option, type Sample } from "../data/ui";
import { Choice } from "./WordForm";

type Props = {
    /** Languages to choose from, and the one being trained. */
    languages: Option[];
    language: string | null;
    onLanguage: (language: string) => void;
    /** Words of all languages. */
    count: number;
    saving: boolean;
    unsaved: boolean;
    /** Opens the statistics; missing while there is nothing to show. */
    onStats?: () => void;
    onToggleSaving: () => void;
    onExport: () => void;
    onImport: () => void;
    onLoadSample: (sample: Sample) => void;
    onErase: () => void;
};

export default function DataPanel({ languages, language, onLanguage, count, saving, unsaved, onStats, onToggleSaving, onExport, onImport, onLoadSample, onErase }: Props) {
    return (
        <section className="data-panel panel" aria-labelledby="data-title">
            <h2 id="data-title" className="panel-title">Your data</h2>
            <p className="data-status">
                {count} {count === 1 ? "word" : "words"} open.{" "}
                {saving ? "Changes are saved in this browser." : "Nothing is saved in this browser."}
                {unsaved && " You have unsaved changes."}
            </p>
            <div className="options">
                <Choice label="Language to train" name="language" options={languages} value={language ?? ""} onChange={onLanguage} />
                <button type="button" className="bar option" disabled={!onStats} onClick={onStats}>
                    <span>Statistics</span>
                    <small>active days, vocabulary</small>
                </button>
                <button type="button" role="switch" aria-checked={saving} className="bar option" onClick={onToggleSaving}>
                    <span>Save in this browser</span>
                    <small>{saving ? "on" : "off"}</small>
                </button>
                <button type="button" className="bar option" disabled={count === 0} onClick={onExport}>
                    <span>Export as JSON</span>
                    <small>words, levels, statistics</small>
                </button>
                <button type="button" className="bar option" onClick={onImport}>
                    <span>Import JSON</span>
                    <small>replaces words, keeps levels</small>
                </button>
                {SAMPLES.filter((sample) => sample.language === language).map((sample) => (
                    <button key={sample.language} type="button" className="bar option" onClick={() => onLoadSample(sample)}>
                        <span>{sample.label}</span>
                        <small>adds the words you don't have</small>
                    </button>
                ))}
                <button type="button" className="bar option" disabled={count === 0 && !saving} onClick={onErase}>
                    <span>Erase from this browser</span>
                    <small>words, levels, statistics</small>
                </button>
            </div>
        </section>
    );
}
