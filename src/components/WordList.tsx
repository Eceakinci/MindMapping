// ----------------------------------------------------------------------------------------
//   author          : Kutay Coskuner
//   ai-contributors : Claude Opus 5.6 (claude-opus-5-6)
//   last update     : 2026-12-30
//   disclaimer      : Provided as is, without warranty of any kind; use at your own risk.
//                     Check outputs before relying on them.
// ----------------------------------------------------------------------------------------
// WordList.tsx -- all words as a list beside the card; shown on PC only (globals.css).

"use client";
import { useEffect, useRef } from "react";
import { groupOf } from "../data/ui";
import { MAX_LEVEL } from "../utils/review";
import type { Word } from "../utils/storage";

type Props = {
    words: Word[];
    index: number;
    onSelect: (index: number) => void;
};

export default function WordList({ words, index, onSelect }: Props) {
    const current = useRef<HTMLButtonElement>(null);

    // Keep the current word visible when it changes through the card or the arrow keys.
    useEffect(() => {
        current.current?.scrollIntoView({ block: "nearest" });
    }, [index]);

    return (
        <aside className="word-list panel" aria-label="Word list">
            <h2 className="panel-title">Words</h2>
            <ul className="word-list-items">
                {words.map((item, i) => (
                    <li key={`${item.word}-${i}`}>
                        <button
                            ref={i === index ? current : undefined}
                            type="button"
                            className="bar"
                            aria-current={i === index ? "true" : undefined}
                            onClick={() => onSelect(i)}
                        >
                            <span data-group={groupOf(item.type)} title={item.type}>{item.word}</span>
                            <small title="Level in the daily review">{item.progress ? `${item.progress.level}/${MAX_LEVEL}` : "new"}</small>
                        </button>
                    </li>
                ))}
            </ul>
        </aside>
    );
}
