// ----------------------------------------------------------------------------------------
//   author          : loory, Kutay Coskuner
//   ai-contributors : Claude Opus 5.6 (claude-opus-5-6)
//   last update     : 2026-12-30
//   disclaimer      : Provided as is, without warranty of any kind; use at your own risk.
//                     Check outputs before relying on them.
// ----------------------------------------------------------------------------------------
// page.tsx -- the app: daily review, browsing, create / update / delete words, and control over the data.
//
// Holds the state; the components show it. Nothing is written to the browser unless the user
// switches saving on in the Data screen. Saved data is read after the first render, because the
// page is exported as static HTML and localStorage only exists in the browser.

"use client";
import { Moon, Palette, Settings as Gear, Sun } from "lucide-react";
import React, { useEffect, useRef, useState } from "react";
import DataPanel from "../src/components/DataPanel";
import DeleteComponent, { type Confirmation } from "../src/components/DeleteComponent";
import DevTools, { frameStyle, type Device, type Orientation } from "../src/components/DevTools";
import HintLine from "../src/components/HintLine";
import Menu from "../src/components/Menu";
import Overlay from "../src/components/Overlay";
import ReviewCard, { WordFace } from "../src/components/ReviewCard";
import SettingsPanel, { type Setting } from "../src/components/SettingsPanel";
import Slider from "../src/components/Slider";
import VersionInfo from "../src/components/VersionInfo";
import WordForm, { emptyWord } from "../src/components/WordForm";
import WordList from "../src/components/WordList";
import { LANGUAGE_OPTIONS, LETTER, NEW_PER_DAY_OPTIONS, STAGES, stageOf, type MenuAction, type Option, type Sample, type StageId } from "../src/data/ui";
import { DEFAULT_STYLE, STYLES } from "../src/styles";
import { answer, dateIn, NEW_PER_DAY, nextDue, startedOn, todaysQueue } from "../src/utils/review";
import { speak } from "../src/utils/speech";
import { countUp, type StatRow } from "../src/utils/stats";
import { downloadData, eraseSaved, loadSaved, parseWords, saveAll, wordKey, type Theme, type Word } from "../src/utils/storage";

const SHOW_DEV_TOOLS = process.env.NODE_ENV === "development";
const MESSAGE_DURATION = 5000;
const START_HINT_DURATION = 5000;

/** What the hint line explains: the button pointed at, or how to open the settings. */
type Hinted = "start" | "style" | "theme" | "settings";

type Mode = Exclude<MenuAction, "delete">;

const countWords = (count: number) => `${count} ${count === 1 ? "word" : "words"}`;

/** Where to start: the first stage with something to do today, or else the first with words. */
const firstStage = (words: Word[], newPerDay: number): StageId => {
    const hasTask = ({ id }: { id: StageId }) => todaysQueue(words, (word) => stageOf(word.type) === id, new Date(), newPerDay).length > 0;
    const hasWords = ({ id }: { id: StageId }) => words.some((word) => stageOf(word.type) === id);
    return (STAGES.find(hasTask) ?? STAGES.find(hasWords) ?? STAGES[0]).id;
};

export default function Page() {
    const [ready, setReady] = useState(false);
    /** All words, of every language. */
    const [words, setWords] = useState<Word[]>([]);
    const [stats, setStats] = useState<StatRow[]>([]);
    /** The language being trained; every screen but Data shows only its words. */
    const [language, setLanguage] = useState<string | null>(null);
    /** The word shown outside the daily review, as a position in "own". */
    const [index, setIndex] = useState(0);
    /** The stage the user picked; "stage" below is the one shown. */
    const [pickedStage, setStage] = useState<StageId>(STAGES[0].id);
    /** Counts answers and newly shown lists, so that every review card starts closed. */
    const [turn, setTurn] = useState(0);
    /** Stages where the user asked for more new words than the daily limit. */
    const [newLimits, setNewLimits] = useState<Partial<Record<StageId, number>>>({});
    const [mode, setMode] = useState<Mode>("study");
    const [saving, setSaving] = useState(false);
    /** True while the open words hold changes that are neither saved nor exported. */
    const [unsaved, setUnsaved] = useState(false);
    const [theme, setTheme] = useState<Theme>("light");
    const [style, setStyle] = useState(DEFAULT_STYLE);
    /** New words a stage gives per day. */
    const [newPerDay, setNewPerDay] = useState(NEW_PER_DAY);
    const [settingsOpen, setSettingsOpen] = useState(false);
    const [hinted, setHinted] = useState<Hinted | null>(null);
    const [message, setMessage] = useState("");
    const [confirmation, setConfirmation] = useState<Confirmation | null>(null);
    const [device, setDevice] = useState<Device>("desktop");
    const [orientation, setOrientation] = useState<Orientation>("portrait");
    const fileInput = useRef<HTMLInputElement>(null);

    useEffect(() => {
        const saved = loadSaved();
        setWords(saved.words);
        setStats(saved.stats);
        // Saved before the choice existed: the first word decides.
        const trained = saved.language ?? saved.words[0]?.language ?? null;
        setLanguage(trained);
        setStage(firstStage(saved.words.filter((word) => word.language === trained), saved.newPerDay ?? NEW_PER_DAY));
        if (saved.newPerDay) setNewPerDay(saved.newPerDay);
        setSaving(saved.state === "on");
        setTheme(saved.theme);
        if (STYLES.some(({ id }) => id === saved.style)) setStyle(saved.style);
        if (saved.state === "broken") setMessage("The words saved in this browser can't be read. They are left as they are.");
        setReady(true);
    }, []);

    // The only place that writes to the browser.
    useEffect(() => {
        if (!ready || !saving) return;
        if (saveAll(words, stats, { theme, style, language, newPerDay })) setUnsaved(false);
        else setMessage("This browser can't save your data. Export it to keep it.");
    }, [ready, saving, words, stats, theme, style, language, newPerDay]);

    useEffect(() => {
        if (!unsaved) return;
        const warn = (e: BeforeUnloadEvent) => e.preventDefault();
        window.addEventListener("beforeunload", warn);
        return () => window.removeEventListener("beforeunload", warn);
    }, [unsaved]);

    useEffect(() => {
        document.documentElement.dataset.theme = theme;
        document.documentElement.dataset.style = style;
    }, [theme, style]);

    useEffect(() => {
        if (!message) return;
        const timer = setTimeout(() => setMessage(""), MESSAGE_DURATION);
        return () => clearTimeout(timer);
    }, [message]);

    useEffect(() => {
        // Without a mouse there is most likely no Esc key either.
        if (!window.matchMedia("(hover: hover)").matches) return;
        setHinted("start");
        const timer = setTimeout(() => setHinted((now) => (now === "start" ? null : now)), START_HINT_DURATION);
        return () => clearTimeout(timer);
    }, []);

    // The one place for Esc: a question is cancelled before the settings open or close.
    useEffect(() => {
        const handleKey = (e: KeyboardEvent) => {
            if (e.key !== "Escape" || e.repeat || e.isComposing || e.defaultPrevented) return;
            if (confirmation) setConfirmation(null);
            else setSettingsOpen((open) => !open);
        };
        window.addEventListener("keydown", handleKey);
        return () => window.removeEventListener("keydown", handleKey);
    }, [confirmation]);

    // Imported words may be in a language the app has no settings for.
    const languages: Option[] = [...new Set([...LANGUAGE_OPTIONS.map(({ value }) => value), ...words.map((word) => word.language)])]
        .map((value) => LANGUAGE_OPTIONS.find((option) => option.value === value) ?? { value, label: value });
    const languageLabel = (id: string) => languages.find(({ value }) => value === id)?.label ?? id;

    /** The words of the trained language. */
    const own = words.filter((word) => word.language === language);
    const now = new Date();
    const queues = Object.fromEntries(
        STAGES.map(({ id }) => [id, ready ? todaysQueue(own, (word) => stageOf(word.type) === id, now, newLimits[id] ?? newPerDay) : []]),
    ) as Record<StageId, number[]>;
    const stages = STAGES.filter(({ id, provided }) => !provided || own.some((word) => stageOf(word.type) === id));
    // The picked stage can disappear, e.g. with its last letter.
    const stage = stages.some(({ id }) => id === pickedStage) ? pickedStage : firstStage(own, newPerDay);
    const queue = queues[stage];
    /** Position of the word on screen: the one being reviewed, or else the browsed one. */
    const shown = mode === "study" && queue.length > 0 ? queue[0] : index;
    const current = own[shown];

    const train = (next: string | null) => {
        setLanguage(next);
        setStage(firstStage(words.filter((word) => word.language === next), newPerDay));
        setNewLimits({});
        setIndex(0);
        setTurn(turn + 1);
    };

    /** Shows a new state of the words; "nextIndex" counts in the trained language. "changed" is false when they still exist elsewhere, e.g. in a file. */
    const showWords = (next: Word[], nextIndex: number, done: string, changed = true, nextMode: Mode = "browse") => {
        setWords(next);
        setTurn(turn + 1);
        setIndex(nextIndex);
        setUnsaved(changed);
        setMode(nextMode);
        setMessage(done);
    };

    /**
     * Replaces the words of the languages in the file, and the statistics of those it has some for.
     * A word without a level keeps the one it has here. Asks first if something would be lost.
     */
    const replaceWords = (imported: Word[], importedStats: StatRow[], done: string) => {
        const incoming = new Set(imported.map((word) => word.language));
        const levels = new Map(words.map((word) => [wordKey(word), word.progress]));
        const next = imported.map((word) => ({ ...word, progress: word.progress ?? levels.get(wordKey(word)) }));
        const counted = new Set(importedStats.map((row) => row.language));
        const keptStats = stats.filter((row) => !counted.has(row.language));
        const replacesStats = keptStats.length < stats.length;
        const kept = words.filter((word) => !incoming.has(word.language));
        const replaced = words.length - kept.length;
        const nextLanguage = language && (incoming.has(language) || next.length === 0) ? language : (next[0]?.language ?? null);
        const replace = () => {
            setConfirmation(null);
            setLanguage(nextLanguage);
            setStage(firstStage(next.filter((word) => word.language === nextLanguage), newPerDay));
            setNewLimits({});
            setStats([...keptStats, ...importedStats]);
            showWords([...kept, ...next], 0, done, unsaved && kept.length + keptStats.length > 0, "study");
        };
        if ((replaced === 0 && !replacesStats) || (!saving && !unsaved)) {
            replace();
            return;
        }
        setConfirmation({
            title: "Replace words",
            text: `This replaces your ${countWords(replaced)} in ${[...incoming].map(languageLabel).join(" and ")}${replacesStats ? " and the statistics" : ""}${saving ? ", also in this browser" : ""}. Export them first if you want to keep them.`,
            action: "Replace",
            onConfirm: replace,
        });
    };

    /** Adds what is missing; the user's own words, notes and levels stay as they are. */
    const loadSample = (sample: Sample) => {
        const known = new Set(words.map(wordKey));
        const missing = sample.contents.flatMap((content) => parseWords(content).words).filter((word) => !known.has(wordKey(word)));
        const next = [...words, ...missing];
        const done = missing.length === 0 ? `You already have every word of the ${sample.label}`
            : own.length === 0 ? `${sample.label} loaded` : `Added ${countWords(missing.length)} from the ${sample.label}`;
        setStage(firstStage(next.filter((word) => word.language === sample.language), newPerDay));
        showWords(next, 0, done, unsaved, "study");
    };

    const answerWord = (knew: boolean) => {
        setStats(countUp(stats, current.language, stage, [knew ? "correct" : "missed", ...(current.progress ? [] : ["new" as const])], new Date()));
        setWords(words.map((word) => (word === current ? { ...word, progress: answer(word.progress, knew, new Date()) } : word)));
        setTurn(turn + 1);
        setUnsaved(true);
    };

    const listen = async (word: Word) => {
        // A single letter would be read as its name; the example word holds its sound.
        if (await speak((word.type === LETTER && word.example) || word.word, word.language)) return;
        setMessage(`This device has no offline ${languageLabel(word.language)} voice. Your system's language settings may offer one.`);
    };

    const importFile = async (file: File) => {
        try {
            const { words: imported, skipped, stats: importedStats } = parseWords(JSON.parse(await file.text()));
            replaceWords(imported, importedStats, `Imported ${countWords(imported.length)}${skipped ? `, skipped ${skipped} without a word` : ""}`);
        } catch {
            setMessage("This file has no word list the app can read. Your words are unchanged.");
        }
    };

    const exportFile = () => {
        downloadData(words, stats);
        setUnsaved(false);
        setMessage(`Exported ${countWords(words.length)}`);
    };

    const toggleSaving = () => {
        if (saving) {
            eraseSaved();
            setUnsaved(words.length > 0);
            setMessage("Saving is off and the saved copy is removed. Your words stay open until you close the page.");
        } else {
            setMessage("Saving is on. Your words are kept in this browser.");
        }
        setSaving(!saving);
    };

    const askErase = () => setConfirmation({
        title: "Erase data",
        text: `This removes your ${countWords(words.length)}, your statistics and everything the app saved in this browser. It can't be undone.`,
        action: "Erase",
        onConfirm: () => {
            eraseSaved();
            setSaving(false);
            setLanguage(null);
            setStats([]);
            setConfirmation(null);
            showWords([], 0, "Your data is erased from this browser", false, "study");
        },
    });

    const askDelete = () => setConfirmation({
        title: "Delete word",
        text: `Delete "${`${current.article} ${current.word}`.trim()}"? This can't be undone.`,
        action: "Delete",
        onConfirm: () => {
            setConfirmation(null);
            showWords(words.filter((word) => word !== current), Math.max(shown - 1, 0), `Deleted ${current.word}`);
        },
    });

    const handleMenu = (action: MenuAction) => {
        if (action === "delete") {
            askDelete();
            return;
        }
        setIndex(shown); // the other screens go on with the word just reviewed
        setMode(action);
    };

    const nextStyle = STYLES[(STYLES.findIndex(({ id }) => id === style) + 1) % STYLES.length];

    const otherTheme: Theme = theme === "light" ? "dark" : "light";

    const settings: Setting[] = [
        { name: "settings-style", label: "Style", options: STYLES.map(({ id, label }) => ({ value: id, label })), value: style, onChange: setStyle },
        { name: "settings-theme", label: "Theme", options: [{ value: "light", label: "Light" }, { value: "dark", label: "Dark" }], value: theme, onChange: (value) => setTheme(value as Theme) },
        { name: "settings-language", label: "Language to train", options: languages, value: language ?? "", onChange: train },
        { name: "settings-new", label: "New words per day, for each stage", options: NEW_PER_DAY_OPTIONS, value: String(newPerDay), onChange: (value) => setNewPerDay(Number(value)) },
    ];

    const HINTS: Record<Hinted, string> = {
        start: "[Esc] for settings",
        style: `Switch to ${nextStyle.label} style`,
        theme: `Switch to ${otherTheme}`,
        settings: "Settings [Esc]",
    };

    /** Shows a button's hint while a mouse is over it; a tap would leave it standing. */
    const hintOn = (id: Hinted) => ({
        onPointerEnter: (e: React.PointerEvent) => { if (e.pointerType === "mouse") setHinted(id); },
        onPointerLeave: () => setHinted(null),
    });

    const renderStage = () => {
        if (!ready) return null;
        if (mode === "data") {
            return (
                <DataPanel
                    languages={languages}
                    language={language}
                    onLanguage={(id) => { train(id); setMessage(`Training ${languageLabel(id)}`); }}
                    count={words.length}
                    saving={saving}
                    unsaved={unsaved}
                    onToggleSaving={toggleSaving}
                    onExport={exportFile}
                    onImport={() => fileInput.current?.click()}
                    onLoadSample={loadSample}
                    onErase={askErase}
                />
            );
        }
        if (mode === "create" && language) {
            return (
                <WordForm
                    key="create"
                    title={`Create word: ${languageLabel(language)}`}
                    initial={emptyWord(language)}
                    otherWords={words}
                    onSave={(word) => {
                        setStats(countUp(stats, word.language, stageOf(word.type), ["added"], new Date()));
                        showWords([...words, word], own.length, `Added ${word.word}`);
                    }}
                    onCancel={() => setMode("browse")}
                />
            );
        }
        if (!current) {
            return (
                <Overlay
                    language={languages.find(({ value }) => value === language)}
                    onLanguage={train}
                    onUseSample={loadSample}
                    onCreate={() => setMode("create")}
                    onPickFile={() => fileInput.current?.click()}
                    onDropFile={importFile}
                />
            );
        }
        if (mode === "update") {
            return (
                <WordForm
                    key={`update-${index}`}
                    title="Update word"
                    initial={current}
                    otherWords={words.filter((word) => word !== current)}
                    onSave={(word) => showWords(words.map((old) => (old === current ? word : old)), index, `Updated ${word.word}`)}
                    onCancel={() => setMode("browse")}
                />
            );
        }
        if (mode === "browse") {
            return (
                <Slider count={own.length} index={index} onIndexChange={setIndex}>
                    <WordFace word={current} open onListen={listen} />
                </Slider>
            );
        }
        const stageWords = own.filter(({ type }) => stageOf(type) === stage);
        const started = startedOn(stageWords, dateIn(now));
        return (
            <ReviewCard
                stages={stages}
                stage={stage}
                left={Object.fromEntries(STAGES.map(({ id }) => [id, queues[id].length])) as Record<StageId, number>}
                word={queue.length > 0 ? current : undefined}
                turn={`${turn}-${shown}`}
                isEmpty={stageWords.length === 0}
                next={nextDue(stageWords)}
                more={Math.min(stageWords.filter(({ progress }) => !progress).length, newPerDay)}
                onStage={setStage}
                onListen={listen}
                onAnswer={answerWord}
                onMore={() => setNewLimits({ ...newLimits, [stage]: started + newPerDay })}
            />
        );
    };

    return (
        <div className="app-root">
            <div className="app-frame" style={SHOW_DEV_TOOLS ? frameStyle(device, orientation) : undefined}>
                <div className="app" inert={!!confirmation || settingsOpen}>
                    <header className="app-header">
                        <h1>Mind Mapping</h1>
                        {unsaved && <span className="unsaved" role="img" aria-label="Unsaved changes" />}
                        <span className="counter">{!current ? "" : mode === "study" ? `${queue.length} left` : `${index + 1} / ${own.length}`}</span>
                        <button type="button" className="bar" aria-label={HINTS.style} {...hintOn("style")} onClick={() => { setStyle(nextStyle.id); setMessage(`Style: ${nextStyle.label}`); }}>
                            <Palette size={18} strokeWidth={1.5} />
                        </button>
                        <button type="button" className="bar" aria-label={HINTS.theme} {...hintOn("theme")} onClick={() => setTheme(otherTheme)}>
                            {theme === "light" ? <Moon size={18} strokeWidth={1.5} /> : <Sun size={18} strokeWidth={1.5} />}
                        </button>
                        <button type="button" className="bar" aria-label="Settings" {...hintOn("settings")} onClick={() => { setHinted(null); setSettingsOpen(true); }}>
                            <Gear size={18} strokeWidth={1.5} />
                        </button>
                    </header>
                    <Menu active={mode} hasWords={own.length > 0} onSelect={handleMenu} />
                    <main className="stage">{renderStage()}</main>
                    {own.length > 0 && (
                        <WordList words={own} index={shown} onSelect={(i) => { setIndex(i); setMode("browse"); }} />
                    )}
                    <HintLine message={message} hint={hinted ? HINTS[hinted] : ""} />
                    <VersionInfo />
                </div>
                {settingsOpen && <SettingsPanel settings={settings} onClose={() => setSettingsOpen(false)} />}
                {confirmation && <DeleteComponent {...confirmation} onCancel={() => setConfirmation(null)} />}
            </div>
            <input
                ref={fileInput}
                type="file"
                accept="application/json,.json"
                hidden
                onChange={(e) => {
                    const file = e.target.files?.[0];
                    e.target.value = ""; // lets the same file be picked again
                    if (file) importFile(file);
                }}
            />
            {SHOW_DEV_TOOLS && (
                <DevTools device={device} orientation={orientation} setDevice={setDevice} setOrientation={setOrientation} />
            )}
        </div>
    );
}
