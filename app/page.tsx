// ----------------------------------------------------------------------------------------
//   author          : loory, Kutay Coskuner
//   ai-contributors : Claude Opus 5.6 (claude-opus-5-6)
//   last update     : 2026-12-30
//   disclaimer      : Provided as is, without warranty of any kind; use at your own risk.
//                     Check outputs before relying on them.
// ----------------------------------------------------------------------------------------
// page.tsx -- the app: lessons, daily review, tales, browsing, create / update / delete words, and control over the data.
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
import LessonCard from "../src/components/LessonCard";
import Menu from "../src/components/Menu";
import Overlay from "../src/components/Overlay";
import ReadPanel, { type Place } from "../src/components/ReadPanel";
import ReviewCard, { WordFace } from "../src/components/ReviewCard";
import SettingsPanel, { type Setting, type SettingsTab } from "../src/components/SettingsPanel";
import Slider from "../src/components/Slider";
import StatsPanel from "../src/components/StatsPanel";
import { WordColours } from "../src/components/TypedText";
import VersionInfo from "../src/components/VersionInfo";
import VoicePanel from "../src/components/VoicePanel";
import WordForm, { emptyWord } from "../src/components/WordForm";
import WordList from "../src/components/WordList";
import { LANGUAGE_OPTIONS, LESSON_SIZE, LETTER, NEW_PER_DAY_OPTIONS, STAGES, stageOf, type MenuAction, type Option, type Sample, type StageId, TALES, WORD_COLOURS } from "../src/data/ui";
import { DEFAULT_STYLE, STYLES } from "../src/styles";
import { answer, NEW_PER_DAY, newLeft, nextDue, todaysQueue } from "../src/utils/review";
import { DEFAULT_VOICE, speak, type VoiceSettings } from "../src/utils/speech";
import { countUp, type StatRow } from "../src/utils/stats";
import { downloadData, eraseSaved, loadSaved, parseWords, saveAll, wordKey, type Theme, type Word } from "../src/utils/storage";

const SHOW_DEV_TOOLS = process.env.NODE_ENV === "development";
const MESSAGE_DURATION = 5000;
const START_HINT_DURATION = 5000;

/** What the hint line explains: the button pointed at, or how to open the settings. */
type Hinted = "start" | "style" | "theme" | "settings";

/** What is on screen; the statistics are opened from the Data screen. */
type Mode = Exclude<MenuAction, "delete"> | "stats";

const countWords = (count: number) => `${count} ${count === 1 ? "word" : "words"}`;

/**
 * Where to start: the first stage with words to review, or else the first that isn't fully learned.
 * So the alphabet comes before the words, also when its new letters for today are done.
 */
const firstStage = (words: Word[]): StageId => {
    const stageHas = (test: (word: Word) => boolean) => STAGES.find(({ id }) => words.some((word) => stageOf(word.type) === id && test(word)));
    const due = todaysQueue(words, () => true, new Date()).map((i) => words[i]);
    return (stageHas((word) => due.includes(word)) ?? stageHas((word) => !word.progress) ?? stageHas(() => true) ?? STAGES[0]).id;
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
    /**
     * The running lesson as positions in "words". Everything that adds, removes or replaces words
     * ends it, so the positions stay right.
     */
    const [lesson, setLesson] = useState<number[] | null>(null);
    /** Words missed in the running lesson, as positions in "words"; never shown, so no state. */
    const missedInLesson = useRef(new Set<number>());
    const [mode, setMode] = useState<Mode>("study");
    /** The open tale; null shows the list of tales. */
    const [place, setPlace] = useState<Place | null>(null);
    /** The word taken from a tale to be created; null for an empty form. */
    const [found, setFound] = useState<Pick<Word, "word" | "example"> | null>(null);
    const [saving, setSaving] = useState(false);
    /** True while the open words hold changes that are neither saved nor exported. */
    const [unsaved, setUnsaved] = useState(false);
    const [theme, setTheme] = useState<Theme>("light");
    const [style, setStyle] = useState(DEFAULT_STYLE);
    /** New words a stage gives per day. */
    const [newPerDay, setNewPerDay] = useState(NEW_PER_DAY);
    const [voice, setVoice] = useState<VoiceSettings>(DEFAULT_VOICE);
    const [wordColours, setWordColours] = useState(false);
    /** The settings window while it is open; "setUp" is a language that needs a voice. */
    const [settingsAt, setSettingsAt] = useState<{ tab: SettingsTab; setUp?: string } | null>(null);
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
        setStage(firstStage(saved.words.filter((word) => word.language === trained)));
        if (saved.newPerDay) setNewPerDay(saved.newPerDay);
        setVoice(saved.voice);
        setWordColours(saved.wordColours);
        setSaving(saved.state === "on");
        setTheme(saved.theme);
        if (STYLES.some(({ id }) => id === saved.style)) setStyle(saved.style);
        if (saved.state === "broken") setMessage("The words saved in this browser can't be read. They are left as they are.");
        setReady(true);
    }, []);

    // The only place that writes to the browser.
    useEffect(() => {
        if (!ready || !saving) return;
        if (saveAll(words, stats, { theme, style, language, newPerDay, voice, wordColours })) setUnsaved(false);
        else setMessage("This browser can't save your data. Export it to keep it.");
    }, [ready, saving, words, stats, theme, style, language, newPerDay, voice, wordColours]);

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
            else setSettingsAt((open) => (open ? null : { tab: "Settings" }));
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
    const ownStats = stats.filter((row) => row.language === language);
    const now = new Date();
    const queues = Object.fromEntries(
        STAGES.map(({ id }) => [id, ready ? todaysQueue(own, (word) => stageOf(word.type) === id, now) : []]),
    ) as Record<StageId, number[]>;
    /** What is left today, by stage: reviews and new words. */
    const left = Object.fromEntries(
        STAGES.map(({ id }) => [id, ready ? queues[id].length + newLeft(own.filter((word) => stageOf(word.type) === id), now, newPerDay) : 0]),
    ) as Record<StageId, number>;
    const stages = STAGES.filter(({ id, provided }) => !provided || own.some((word) => stageOf(word.type) === id));
    // The picked stage can disappear, e.g. with its last letter.
    const stage = stages.some(({ id }) => id === pickedStage) ? pickedStage : firstStage(own);
    const queue = queues[stage];
    /** Position of the word on screen: the one being reviewed, or else the taught or browsed one. */
    const shown = mode === "study" && !lesson && queue.length > 0 ? queue[0] : index;
    const current = own[shown];

    const tales = TALES[language] ?? [];
    /** Missing also when the open tale belongs to a language that isn't trained any more. */
    const tale = tales.find(({ id }) => id === place?.tale);

    const stageWords = own.filter(({ type }) => stageOf(type) === stage);
    const newToday = newLeft(stageWords, now, newPerDay);
    /** Words in the next lesson; the daily limit ends a lesson early but never forbids one. */
    const lessonSize = Math.min(newToday || LESSON_SIZE, LESSON_SIZE, stageWords.filter(({ progress }) => !progress).length);

    const train = (next: string | null) => {
        setLanguage(next);
        setStage(firstStage(words.filter((word) => word.language === next)));
        setLesson(null);
        setPlace(null);
        setFound(null);
        setIndex(0);
        setTurn(turn + 1);
    };

    /** Shows a new state of the words; "nextIndex" counts in the trained language. "changed" is false when they still exist elsewhere, e.g. in a file. */
    const showWords = (next: Word[], nextIndex: number, done: string, changed = true, nextMode: Mode = "browse") => {
        setWords(next);
        setLesson(null);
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
            setStage(firstStage(next.filter((word) => word.language === nextLanguage)));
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
        setStage(firstStage(next.filter((word) => word.language === sample.language)));
        showWords(next, 0, done, unsaved, "study");
    };

    const answerWord = (knew: boolean) => {
        setStats(countUp(stats, current.language, stage, [knew ? "correct" : "missed"], new Date()));
        setWords(words.map((word) => (word === current ? { ...word, progress: answer(word.progress, knew, new Date()) } : word)));
        setTurn(turn + 1);
        setUnsaved(true);
    };

    const startLesson = () => {
        const fresh = words.flatMap((word, i) => (word.language === language && stageOf(word.type) === stage && !word.progress ? [i] : []));
        setLesson(fresh.slice(0, lessonSize));
        missedInLesson.current.clear();
        setTurn(turn + 1);
    };

    /** A word counts as learned once it is answered right; until then a stopped lesson teaches it again. */
    const answerLesson = (position: number, knew: boolean) => {
        const target = lesson[position];
        setStats(countUp(stats, language, stage, knew ? ["correct", "new"] : ["missed"], new Date()));
        if (!knew) missedInLesson.current.add(target);
        else setWords(words.map((word, i) => (i === target ? { ...word, progress: answer(word.progress, true, new Date(), !missedInLesson.current.has(target)) } : word)));
        setUnsaved(true);
    };

    const endLesson = () => {
        setLesson(null);
        // The next stage follows once everything in this one has been taught.
        if (!stageWords.some(({ progress }) => !progress)) setStage(firstStage(own));
    };

    const readAloud = (text: string, textLanguage: string) => {
        const label = languageLabel(textLanguage);
        speak(text, textLanguage, voice, (problem) => setConfirmation({
            title: problem === "missing" ? `No ${label} voice` : "The voice didn't play",
            text: problem === "missing"
                ? `There is no voice for ${label} on this device yet. You can add one, or allow online voices if your browser has them.`
                : `The ${label} voice may not be fully installed, or it is an online voice and there is no connection.`,
            action: "Set up voice",
            onConfirm: () => {
                setConfirmation(null);
                setSettingsAt({ tab: "Voice", setUp: problem === "missing" ? textLanguage : undefined });
            },
        }));
    };

    // A letter is written as "Б б"; the small one alone is read once, by its name.
    const listen = (word: Word) => readAloud(word.type === LETTER ? word.word.split(" ").at(-1) : word.word, word.language);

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
        if (action !== "study") setLesson(null);
        setFound(null);
        // Chosen again, Read goes back from the tale to the list.
        if (action === "read" && mode === "read") setPlace(null);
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
        { ...WORD_COLOURS, name: "settings-colours", value: wordColours ? "on" : "off", onChange: (value) => setWordColours(value === "on") },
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
                    onStats={language && (own.length > 0 || ownStats.length > 0) ? () => setMode("stats") : undefined}
                    onToggleSaving={toggleSaving}
                    onExport={exportFile}
                    onImport={() => fileInput.current?.click()}
                    onLoadSample={loadSample}
                    onErase={askErase}
                />
            );
        }
        if (mode === "stats" && language) {
            return <StatsPanel key={language} languageLabel={languageLabel(language)} words={own} rows={ownStats} stages={stages} onBack={() => setMode("data")} />;
        }
        if (mode === "read" && language) {
            return (
                <ReadPanel
                    languageLabel={languageLabel(language)}
                    language={language}
                    tales={tales}
                    words={own}
                    place={place}
                    onPlace={setPlace}
                    onListen={(text) => readAloud(text, language)}
                    onAdd={(word, example) => { setFound({ word, example }); setMode("create"); }}
                />
            );
        }
        if (mode === "create" && language) {
            // A word from a tale leads back to the tale.
            const back: Mode = found ? "read" : "browse";
            return (
                <WordForm
                    key="create"
                    title={found ? `Create "${found.word}": ${languageLabel(language)}` : `Create word: ${languageLabel(language)}`}
                    initial={{ ...emptyWord(language), ...found }}
                    isNew
                    otherWords={words}
                    onSave={(word) => {
                        setStats(countUp(stats, word.language, stageOf(word.type), ["added"], new Date()));
                        showWords([...words, word], own.length, `Added ${word.word}`, true, back);
                        setFound(null);
                    }}
                    onCancel={() => { setFound(null); setMode(back); }}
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
        return (
            <ReviewCard
                stages={stages}
                stage={stage}
                left={left}
                lesson={lesson && (
                    <LessonCard
                        key={turn}
                        words={lesson.map((i) => words[i])}
                        stageWords={stageWords}
                        next={lessonSize}
                        onListen={listen}
                        onShow={(position) => setIndex(own.indexOf(words[lesson[position]]))}
                        onAnswer={answerLesson}
                        onNext={startLesson}
                        onClose={endLesson}
                    />
                )}
                word={queue.length > 0 ? current : undefined}
                turn={`${turn}-${shown}`}
                isEmpty={stageWords.length === 0}
                next={nextDue(stageWords)}
                toLearn={lessonSize}
                limitReached={newToday === 0}
                onStage={(id) => { if (id !== stage) setLesson(null); setStage(id); }}
                onListen={listen}
                onAnswer={answerWord}
                onLearn={startLesson}
            />
        );
    };

    return (
        <div className="app-root">
            <div className="app-frame" style={SHOW_DEV_TOOLS ? frameStyle(device, orientation) : undefined}>
                <div className="app" inert={!!confirmation || !!settingsAt}>
                    <header className="app-header">
                        <h1>Mind Mapping</h1>
                        {unsaved && <span className="unsaved" role="img" aria-label="Unsaved changes" />}
                        <span className="counter">{mode === "read" ? (tale && place.part > 0 ? `${place.part} / ${tale.parts.length}` : "") : !current ? "" : mode === "study" ? `${left[stage]} left` : `${index + 1} / ${own.length}`}</span>
                        <button type="button" className="bar" aria-label={HINTS.style} {...hintOn("style")} onClick={() => { setStyle(nextStyle.id); setMessage(`Style: ${nextStyle.label}`); }}>
                            <Palette size={18} strokeWidth={1.5} />
                        </button>
                        <button type="button" className="bar" aria-label={HINTS.theme} {...hintOn("theme")} onClick={() => setTheme(otherTheme)}>
                            {theme === "light" ? <Moon size={18} strokeWidth={1.5} /> : <Sun size={18} strokeWidth={1.5} />}
                        </button>
                        <button type="button" className="bar" aria-label="Settings" {...hintOn("settings")} onClick={() => { setHinted(null); setSettingsAt({ tab: "Settings" }); }}>
                            <Gear size={18} strokeWidth={1.5} />
                        </button>
                    </header>
                    <Menu active={mode === "stats" ? "data" : mode} hasWords={own.length > 0} onSelect={handleMenu} />
                    <main className="stage">
                        <WordColours.Provider value={wordColours}>{renderStage()}</WordColours.Provider>
                    </main>
                    {own.length > 0 && (
                        <WordList words={own} index={shown} onSelect={(i) => { setIndex(i); setMode("browse"); }} />
                    )}
                    <HintLine message={message} hint={hinted ? HINTS[hinted] : ""} />
                    <VersionInfo />
                </div>
                {settingsAt && (
                    <SettingsPanel
                        settings={settings}
                        voice={<VoicePanel languages={languages} value={voice} onChange={setVoice} setUp={settingsAt.setUp} />}
                        startTab={settingsAt.tab}
                        onClose={() => setSettingsAt(null)}
                    />
                )}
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
