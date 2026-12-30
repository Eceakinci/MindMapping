// ----------------------------------------------------------------------------------------
//   author          : Kutay Coskuner
//   ai-contributors : Claude Opus 5.6 (claude-opus-5-6)
//   last update     : 2026-12-30
//   disclaimer      : Provided as is, without warranty of any kind; use at your own risk.
//                     Check outputs before relying on them.
// ----------------------------------------------------------------------------------------
// index.ts -- the list of styles the app can switch between.
//
// To add a style: copy plain.css, change its name and values, then import it and list it here.
// A style holds values only (colours, font, shape); layouts are in app/globals.css.

import "./automata.css";
import "./plain.css";

/** "id" is the name used in the CSS file: :root[data-style="<id>"]. */
export const STYLES = [
    { id: "automata", label: "Automata" },
    { id: "plain", label: "Plain" },
];

export const DEFAULT_STYLE = STYLES[0].id;
