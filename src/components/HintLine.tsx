// ----------------------------------------------------------------------------------------
//   author          : Kutay Coskuner
//   ai-contributors : Claude Opus 5.6 (claude-opus-5-6)
//   last update     : 2026-12-30
//   disclaimer      : Provided as is, without warranty of any kind; use at your own risk.
//                     Check outputs before relying on them.
// ----------------------------------------------------------------------------------------
// HintLine.tsx -- the line at the bottom of the screen: what just happened, or a short hint.
//
// A message always wins over a hint. Parts of a hint in square brackets become key caps:
// "[Esc] for settings".

"use client";

type Props = {
    message: string;
    /** Not read out: it repeats the label of the button it belongs to. */
    hint: string;
};

export default function HintLine({ message, hint }: Props) {
    // "text [key] text" splits into text and keys in turn; the odd parts are keys.
    const parts = message ? [] : hint.split(/\[([^\]]+)\]/);
    return (
        <p className="message" data-empty={message || hint ? undefined : ""}>
            <span role="status">{message}</span>
            <span aria-hidden="true">{parts.map((part, i) => (i % 2 ? <kbd key={i}>{part}</kbd> : part))}</span>
        </p>
    );
}
