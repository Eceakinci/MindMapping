# Release

Version, build and website.

## Version

| Place | How it gets the version |
|---|---|
| `package.json` | by hand; the main source, follows the newest entry of the changelog |
| `package-lock.json` | by hand (two lines at the top), or with `npm install` |
| Version line in the app | from `package.json` when the site is built, with the build date |

## Build

```bash
# Writes the finished site to docs/
npm run build
```

- stop the development server first (Ctrl+C in its terminal): both use `docs/`, and the build removes what the running server needs
- the site expects to be served under `/MindMapping` (`basePath` in `next.config.js`)
- `docs/` is not in git on the development branches
- `npm run build:prod` does the same today: it sets `GITHUB_PAGES`, but nothing reads it. It only works in a Windows command line

## Website

- the built site is kept on the `deploy` branch, in its `docs/` folder
- why a branch of its own: the built files change with every build and would fill the history of the other branches
- why the documentation is not in `docs/`: every build writes there
- before publishing, check that the version line in the built app shows the new version and today's date

The exact steps from a build to the published site are not written down yet. Whoever publishes next should add them here.

## Changes

- 2026-12-30 — created; the part about the version taken over from the project README
