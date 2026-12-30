// ----------------------------------------------------------------------------------------
//   author          : Kutay Coskuner
//   ai-contributors : Claude Opus 5.6 (claude-opus-5-6)
//   last update     : 2026-12-30
//   disclaimer      : Provided as is, without warranty of any kind; use at your own risk.
//                     Check outputs before relying on them.
// ----------------------------------------------------------------------------------------
// Menu.tsx -- the main menu: bottom bar on mobile, top row on tablet, left column on PC.
//
// Entries come from src/data/ui.ts; the position is decided in globals.css only.

import { MENU, type MenuAction } from "../data/ui";

type Props = {
    active: MenuAction;
    hasWords: boolean;
    onSelect: (action: MenuAction) => void;
};

export default function Menu({ active, hasWords, onSelect }: Props) {
    return (
        <nav className="menu" aria-label="Main menu">
            {MENU.map(({ id, label, icon: Icon, needsWords }) => (
                <button
                    key={id}
                    type="button"
                    className="bar menu-entry"
                    aria-current={active === id ? "page" : undefined}
                    disabled={needsWords && !hasWords}
                    onClick={() => onSelect(id)}
                >
                    <Icon size={18} strokeWidth={1.5} aria-hidden="true" />
                    <span>{label}</span>
                </button>
            ))}
        </nav>
    );
}
