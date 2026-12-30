// ----------------------------------------------------------------------------------------
//   author          : Kutay Coskuner
//   ai-contributors : Claude Opus 5.6 (claude-opus-5-6)
//   last update     : 2026-12-30
//   disclaimer      : Provided as is, without warranty of any kind; use at your own risk.
//                     Check outputs before relying on them.
// ----------------------------------------------------------------------------------------
// next.config.js -- how the site is built: static files in docs/, served under /MindMapping.
//
// Also hands the app its version (package.json, the only place to change it) and the day it was
// built, which src/components/VersionInfo.tsx shows. In development that is the server's start.

const { version } = require('./package.json');

const now = new Date();
const month = now.toLocaleDateString('en-US', { month: 'short' });
const buildDate = `${String(now.getDate()).padStart(2, '0')}-${month}-${now.getFullYear()}`;

const nextConfig = {
    output: 'export',
    env: { NEXT_PUBLIC_VERSION: version, NEXT_PUBLIC_BUILD_DATE: buildDate },
    distDir: 'docs',
    basePath: '/MindMapping',
    trailingSlash: true,
    images: {
        unoptimized: true,
    },
};

module.exports = nextConfig;