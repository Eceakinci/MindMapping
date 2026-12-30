// ----------------------------------------------------------------------------------------
//   author          : Kutay Coskuner
//   ai-contributors : Claude Opus 5.6 (claude-opus-5-6)
//   last update     : 2026-12-30
//   disclaimer      : Provided as is, without warranty of any kind; use at your own risk.
//                     Check outputs before relying on them.
// ----------------------------------------------------------------------------------------
// icon-screen-portrait.tsx -- an upright screen outline.

import type { SVGProps } from "react";

export default function IconScreenPortrait(props: SVGProps<SVGSVGElement>) {
    return (
        <svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true" {...props}>
            <rect x="5" y="2" width="10" height="16" />
        </svg>
    );
}
