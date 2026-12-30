// ----------------------------------------------------------------------------------------
//   author          : Kutay Coskuner, loory
//   ai-contributors : Claude Opus 5.6 (claude-opus-5-6)
//   last update     : 2026-12-30
//   disclaimer      : Provided as is, without warranty of any kind; use at your own risk.
//                     Check outputs before relying on them.
// ----------------------------------------------------------------------------------------
// DeleteComponent.tsx -- asks before something is lost: a word, the open words or the saved data.
//
// The page makes everything behind it inert, so focus can't leave the box, and handles Esc: it
// cancels the question and must not open the settings with the same key press.

"use client";

export type Confirmation = {
    title: string;
    text: string;
    /** Text of the button that goes ahead. */
    action: string;
    onConfirm: () => void;
};

type Props = Confirmation & { onCancel: () => void };

export default function DeleteComponent({ title, text, action, onConfirm, onCancel }: Props) {
    return (
        <div className="backdrop">
            <div className="dialog panel" role="alertdialog" aria-modal="true" aria-labelledby="confirm-title" aria-describedby="confirm-text">
                <h2 id="confirm-title" className="panel-title">{title}</h2>
                <p id="confirm-text">{text}</p>
                <div className="actions">
                    {/* Cancel gets the focus, so a stray Enter loses nothing. */}
                    <button type="button" className="bar" autoFocus onClick={onCancel}>Cancel</button>
                    <button type="button" className="bar bar-primary" onClick={onConfirm}>{action}</button>
                </div>
            </div>
        </div>
    );
}
