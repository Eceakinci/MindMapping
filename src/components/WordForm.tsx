// ----------------------------------------------------------------------------------------
//   author          : loory, Kutay Coskuner
//   ai-contributors : Claude Opus 5.6 (claude-opus-5-6)
//   last update     : 2026-12-30
//   disclaimer      : Provided as is, without warranty of any kind; use at your own risk.
//                     Check outputs before relying on them.
// ----------------------------------------------------------------------------------------
// WordForm.tsx -- the form for a word, used both to create a new one and to update one.
//
// The language is the one being trained. The type comes first, because it decides what else is asked; "Not sure?" explains the types.
// Languages, types, tips and translations come from src/data/ui.ts.

"use client";
import React, { useState } from "react";
import { groupOf, LANGUAGES, LETTER, NOTE, NOUN, TRANSLATIONS, WORD_TYPES, type Option, type TypeExample } from "../data/ui";
import { plainWord, type Word } from "../utils/storage";
import { toProperCase } from "../utils/string";

type Props = {
    title: string;
    /** The word being updated, or a new one; a word from a tale comes with its text and example. */
    initial: Word;
    /** True for a new word: its type has to be chosen first. */
    isNew?: boolean;
    /** Words the entered one must not repeat. */
    otherWords: Word[];
    onSave: (word: Word) => void;
    onCancel: () => void;
};

type ChoiceProps = {
    label: string;
    name: string;
    options: Option[];
    value: string;
    onChange: (value: string) => void;
};

const OWN_TYPES = WORD_TYPES.filter(({ provided }) => !provided);

export const emptyWord = (language: string): Word => ({
    language, type: "", article: "", gender: "", word: "", translations: {}, note: "", example: "",
});

/** "This is my *house*." with the word between the asterisks highlighted, its meaning and basic form. */
function Example({ language, example }: { language: string; example?: TypeExample }) {
    if (!example) return null;
    const [before, word, after] = example.text.split("*");
    return (
        <span className="example">
            <span lang={language}>{before}<b>{word}</b>{after}</span>
            {example.meaning && <span lang="en">{example.meaning}</span>}
            {example.basic && <span>Basic form: <b lang={language}>{example.basic}</b></span>}
        </span>
    );
}

/** All types explained, for someone who doesn't know the grammar terms. */
function TypeTips({ language, onChoose }: { language: string; onChoose: (type: string) => void }) {
    return (
        <ul className="tips">
            {OWN_TYPES.map(({ value, label, tip, examples }) => (
                <li key={value}>
                    <button type="button" className="bar tip" onClick={() => onChoose(value)}>
                        <span data-group={groupOf(value)}>{label}</span>
                        <span>{tip}<Example language={language} example={examples[language]} /></span>
                    </button>
                </li>
            ))}
        </ul>
    );
}

export function Choice({ label, name, options, value, onChange }: ChoiceProps) {
    // Imported data may use a value that isn't listed: show it instead of losing it.
    const shown = !value || options.some((option) => option.value === value) ? options : [...options, { value, label: value }];
    return (
        <fieldset className="field">
            <legend>{label}</legend>
            <div className="choices">
                {shown.map((option) => (
                    <label key={option.value} className="bar choice">
                        <input
                            type="radio"
                            name={name}
                            value={option.value}
                            checked={value === option.value}
                            onChange={() => onChange(option.value)}
                        />
                        <span data-group={name === "type" ? groupOf(option.value) : undefined}>{option.label}</span>
                    </label>
                ))}
            </div>
        </fieldset>
    );
}

export default function WordForm({ title, initial, isNew, otherWords, onSave, onCancel }: Props) {
    const [draft, setDraft] = useState<Word>(initial);
    const [error, setError] = useState("");
    const [showTips, setShowTips] = useState(false);
    const language = LANGUAGES[draft.language];
    const type = WORD_TYPES.find(({ value }) => value === draft.type);
    const isNoun = draft.type === NOUN;
    const noun = isNoun ? language?.noun : undefined;
    const wordLabel = type?.keepsCase ? toProperCase(type.label) : "Word";
    // Imported words may have no type; they can still be updated.
    const hasType = !!draft.type || !isNew;

    const change = (part: Partial<Word>) => {
        setDraft((prev) => ({ ...prev, ...part }));
        setError("");
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!hasType) {
            setError("Choose the type first.");
            return;
        }
        const word = type?.keepsCase ? draft.word.trim() : draft.word.trim().toLowerCase();
        if (!word) {
            setError(`Enter the ${wordLabel.toLowerCase()} first.`);
            return;
        }
        if (noun && !draft[noun.field]) {
            setError(`Choose the ${noun.label.toLowerCase()}.`);
            return;
        }
        if (otherWords.some((other) => other.language === draft.language && plainWord(other.word) === plainWord(word))) {
            setError(`"${word}" is already in your list. Use Update to change it.`);
            return;
        }
        const keeps = (field: "article" | "gender") => (isNoun && (!language || language.noun?.field === field) ? draft[field] : "");
        const translations = Object.fromEntries(
            Object.entries(draft.translations).map(([id, value]) => [id, value.trim()]).filter(([, value]) => value),
        );
        onSave({ ...draft, word, article: keeps("article"), gender: keeps("gender"), translations, note: draft.note.trim(), example: draft.example.trim() });
    };

    return (
        <form className="word-form panel" onSubmit={handleSubmit}>
            <h2 className="panel-title">{title}</h2>
            <div className="word-form-fields">
                <div className="field field-wide">
                    {showTips
                        ? <TypeTips language={draft.language} onChoose={(v) => { change({ type: v }); setShowTips(false); }} />
                        : <Choice label="Type" name="type" options={OWN_TYPES} value={draft.type} onChange={(v) => change({ type: v })} />}
                    <div className="hint">
                        <span>{!showTips && type && <>{type.tip}<Example language={draft.language} example={type.examples[draft.language]} /></>}</span>
                        <button type="button" className="bar" aria-expanded={showTips} onClick={() => setShowTips(!showTips)}>
                            {showTips ? "Close tips" : "Not sure?"}
                        </button>
                    </div>
                </div>
                {noun && (
                    <div className="field field-wide">
                        <Choice
                            label={noun.label}
                            name={noun.field}
                            options={noun.options}
                            value={draft[noun.field]}
                            onChange={(v) => change({ [noun.field]: v })}
                        />
                        <p className="hint">{noun.tip}</p>
                    </div>
                )}
                {hasType && (
                    <>
                        <label className="field field-wide">
                            <span>{wordLabel}</span>
                            <input
                                type="text"
                                name="word"
                                lang={draft.language}
                                value={draft.word}
                                onChange={(e) => change({ word: e.target.value })}
                                aria-invalid={error ? true : undefined}
                                aria-describedby="word-error"
                                autoComplete="off"
                                autoCapitalize="none"
                            />
                        </label>
                        {TRANSLATIONS.map(({ id, label }) => (
                            <label key={id} className="field">
                                <span>{language?.meaningLabel ?? label}</span>
                                <input
                                    type="text"
                                    name={`translation-${id}`}
                                    lang={id}
                                    value={draft.translations[id] ?? ""}
                                    onChange={(e) => change({ translations: { ...draft.translations, [id]: e.target.value } })}
                                    autoComplete="off"
                                />
                            </label>
                        ))}
                        <label className="field">
                            <span>{NOTE.label}</span>
                            <input type="text" name="note" value={draft.note} placeholder={NOTE.placeholder} onChange={(e) => change({ note: e.target.value })} autoComplete="off" />
                        </label>
                        <label className="field field-wide">
                            <span>{draft.type === LETTER ? "Example word" : "Example sentence"}</span>
                            <input type="text" name="example" lang={draft.language} value={draft.example} onChange={(e) => change({ example: e.target.value })} autoComplete="off" />
                        </label>
                    </>
                )}
            </div>
            <p id="word-error" className="form-error" role="alert">{error}</p>
            <div className="actions">
                <button type="button" className="bar" onClick={onCancel}>Cancel</button>
                <button type="submit" className="bar bar-primary">Save</button>
            </div>
        </form>
    );
}
