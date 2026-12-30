// ----------------------------------------------------------------------------------------
//   author          : Kutay Coskuner
//   ai-contributors : Claude Opus 5.6 (claude-opus-5-6)
//   last update     : 2026-12-30
//   disclaimer      : Provided as is, without warranty of any kind; use at your own risk.
//                     Check outputs before relying on them.
// ----------------------------------------------------------------------------------------
// icon-arrow-left.tsx -- a thin angle pointing left; flip it for the other direction.

import type { SVGProps } from "react";

export default function IconArrowLeft(props: SVGProps<SVGSVGElement>) {
    return (
        <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true" {...props}>
            <path d="M15 5 8 12l7 7" />
        </svg>
    );
}
