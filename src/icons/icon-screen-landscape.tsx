// ----------------------------------------------------------------------------------------
//   author          : Kutay Coskuner
//   ai-contributors : Claude Opus 5.6 (claude-opus-5-6)
//   last update     : 2026-12-30
//   disclaimer      : Provided as is, without warranty of any kind; use at your own risk.
//                     Check outputs before relying on them.
// ----------------------------------------------------------------------------------------
// icon-screen-landscape.tsx -- a screen outline lying on its side.

import type { SVGProps } from "react";

export default function IconScreenLandscape(props: SVGProps<SVGSVGElement>) {
    return (
        <svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true" {...props}>
            <rect x="2" y="5" width="16" height="10" />
        </svg>
    );
}
