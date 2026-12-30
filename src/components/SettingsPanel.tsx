// ----------------------------------------------------------------------------------------
//   author          : Kutay Coskuner
//   ai-contributors : Claude Opus 5.6 (claude-opus-5-6)
//   last update     : 2026-12-30
//   disclaimer      : Provided as is, without warranty of any kind; use at your own risk.
//                     Check outputs before relying on them.
// ----------------------------------------------------------------------------------------
// SettingsPanel.tsx -- the settings window: how the app looks and behaves, the voices, the keys.
//
// Opened by the gear button or Esc; app/page.tsx holds the values and makes everything behind
// the window inert. What happens to the words is decided in the Data screen, not here.

"use client";
import { X } from "lucide-react";
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { KEYS, type Option } from "../data/ui";
import VersionInfo from "./VersionInfo";
import { Choice } from "./WordForm";

export type Setting = {
    /** Unique name of the choice in the page. */
    name: string;
    label: string;
    options: Option[];
    value: string;
    onChange: (value: string) => void;
};

const TABS = ["Settings", "Voice", "Keys"] as const;
export type SettingsTab = (typeof TABS)[number];

type Props = {
    settings: Setting[];
    /** Content of the Voice tab. */
    voice: ReactNode;
    startTab: SettingsTab;
    onClose: () => void;
};

export default function SettingsPanel({ settings, voice, startTab, onClose }: Props) {
    const [tab, setTab] = useState<SettingsTab>(startTab);
    const panel = useRef<HTMLElement>(null);
    const before = useRef<Element | null>(null);

    // The focus moves into the window and goes back to where it was.
    useLayoutEffect(() => {
        before.current ??= document.activeElement; // only once: React runs effects twice in development
        panel.current?.focus();
    }, []);
    useEffect(() => () => (before.current as HTMLElement | null)?.focus?.(), []);

    return (
        <div className="backdrop" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
            <section
                ref={panel}
                className="settings panel"
                role="dialog"
                aria-modal="true"
                aria-labelledby="settings-title"
                tabIndex={-1}
                onKeyDown={(e) => {
                    // Arrow keys move between the choices here and must not turn the cards behind.
                    if (e.key.startsWith("Arrow")) e.stopPropagation();
                }}
            >
                <h2 id="settings-title" className="panel-title">Settings</h2>
                <div className="settings-head">
                    <div className="settings-tabs" role="tablist">
                        {TABS.map((name) => (
                            <button key={name} type="button" role="tab" className="bar" aria-selected={tab === name} onClick={() => setTab(name)}>{name}</button>
                        ))}
                    </div>
                    <button type="button" className="bar" aria-label="Close settings" onClick={onClose}>
                        <kbd>Esc</kbd> <X size={18} strokeWidth={1.5} aria-hidden="true" />
                    </button>
                </div>
                <div className="settings-body" role="tabpanel">
                    {tab === "Settings" ? (
                        settings.map((setting) => <Choice key={setting.name} {...setting} />)
                    ) : tab === "Voice" ? voice : (
                        <dl className="keys">
                            {KEYS.map(({ keys, text }) => (
                                <div key={text}>
                                    <dt>{keys.map((key) => <kbd key={key}>{key}</kbd>)}</dt>
                                    <dd>{text}</dd>
                                </div>
                            ))}
                        </dl>
                    )}
                </div>
                <VersionInfo />
            </section>
        </div>
    );
}
