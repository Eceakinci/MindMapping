// ----------------------------------------------------------------------------------------
//   author          : loory, Kutay Coskuner
//   ai-contributors : Claude Opus 5.6 (claude-opus-5-6)
//   last update     : 2026-12-30
//   disclaimer      : Provided as is, without warranty of any kind; use at your own risk.
//                     Check outputs before relying on them.
// ----------------------------------------------------------------------------------------
// layout.tsx -- the HTML shell around every page: language, title, font and global styles.
//
// Requires: network access to Google Fonts while building or on the first dev run; the font is
// then served with the site, so visitors don't contact Google.

import type { Metadata, Viewport } from "next";
import { Commissioner } from "next/font/google";
import { DEFAULT_STYLE } from "../src/styles";
import "./globals.css";

// Chosen because it puts Russian stress marks on the right letter (вода́); Jost, for one, does not.
const commissioner = Commissioner({ subsets: ["latin", "cyrillic"], variable: "--font-commissioner" });

export const metadata: Metadata = {
    title: "Mind Mapping",
    description: "Learn vocabulary with your own word list.",
};

// "cover" lets the bottom menu account for the home bar on phones.
export const viewport: Viewport = { viewportFit: "cover" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
    return (
        <html lang="en" className={commissioner.variable} data-style={DEFAULT_STYLE} data-theme="light">
            <body>{children}</body>
        </html>
    );
}
