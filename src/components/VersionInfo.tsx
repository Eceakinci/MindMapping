// ----------------------------------------------------------------------------------------
//   author          : Kutay Coskuner
//   ai-contributors : Claude Opus 5.6 (claude-opus-5-6)
//   last update     : 2026-12-30
//   disclaimer      : Provided as is, without warranty of any kind; use at your own risk.
//                     Check outputs before relying on them.
// ----------------------------------------------------------------------------------------
// VersionInfo.tsx -- link to the repository, the app's version and the day it was built.
//
// Shown at the bottom left, on phones inside the settings (globals.css). The version comes from
// package.json and the date from the build, both through next.config.js.

import { Github } from "lucide-react";
import { REPOSITORY } from "../data/ui";

export default function VersionInfo() {
    return (
        <p className="version">
            <a href={REPOSITORY} target="_blank" rel="noopener noreferrer" aria-label="GitHub repository">
                <Github size={18} strokeWidth={1.5} aria-hidden="true" />
            </a>
            <span>v{process.env.NEXT_PUBLIC_VERSION} · last update {process.env.NEXT_PUBLIC_BUILD_DATE}</span>
        </p>
    );
}
