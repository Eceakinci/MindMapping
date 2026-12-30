// ----------------------------------------------------------------------------------------
//   author          : loory, Kutay Coskuner
//   ai-contributors : Claude Opus 5.6 (claude-opus-5-6)
//   last update     : 2026-12-30
//   disclaimer      : Provided as is, without warranty of any kind; use at your own risk.
//                     Check outputs before relying on them.
// ----------------------------------------------------------------------------------------
// Slider.tsx -- shows one card at a time, with previous / next by button, swipe and arrow keys.
//
// The parent owns the index. Only the current card is rendered, so long lists stay fast.

"use client";
import React, { useEffect, useRef, useState } from "react";
import IconArrowLeft from "../icons/icon-arrow-left";

/** Shortest finger movement, in pixels, that counts as a swipe. */
const SWIPE_DISTANCE = 50;

type Direction = "prev" | "next";

type Props = {
    count: number;
    index: number;
    onIndexChange: (index: number) => void;
    children: React.ReactNode;
};

export default function Slider({ count, index, onIndexChange, children }: Props) {
    const [direction, setDirection] = useState<Direction>("next");
    const startX = useRef<number | null>(null);

    const go = (to: Direction) => {
        if (count < 2) return;
        setDirection(to);
        // Wraps around at both ends.
        onIndexChange((index + (to === "next" ? 1 : count - 1)) % count);
    };

    useEffect(() => {
        const onKeyDown = (e: KeyboardEvent) => {
            if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
            if (e.key === "ArrowLeft") go("prev");
            if (e.key === "ArrowRight") go("next");
        };
        window.addEventListener("keydown", onKeyDown);
        return () => window.removeEventListener("keydown", onKeyDown);
    });

    const onTouchEnd = (e: React.TouchEvent) => {
        if (startX.current === null) return;
        const distance = startX.current - e.changedTouches[0].clientX;
        startX.current = null;
        if (Math.abs(distance) > SWIPE_DISTANCE) go(distance > 0 ? "next" : "prev");
    };

    return (
        <div
            className="slider"
            onTouchStart={(e) => { startX.current = e.touches[0].clientX; }}
            onTouchEnd={onTouchEnd}
        >
            <button type="button" className="bar slider-prev" aria-label="Previous word" disabled={count < 2} onClick={() => go("prev")}>
                <IconArrowLeft />
            </button>
            <div className="slider-card panel" aria-live="polite">
                <div key={index} className={`slide slide-${direction}`}>{children}</div>
            </div>
            <button type="button" className="bar slider-next" aria-label="Next word" disabled={count < 2} onClick={() => go("next")}>
                <IconArrowLeft className="flip" />
            </button>
        </div>
    );
}
