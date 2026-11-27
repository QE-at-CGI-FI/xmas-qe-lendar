# Xmas QE-lendar with 24 days of seasons greetings, and a party for the new year

2026 deserves an advent calendar for quality engineering and software intelligence.

Count down to Christmas, brought by CGI QE FI. 24 days of insights, inspiration & software intelligence. Approaching bar-b-QE for new year!

*Fully automated, deeply human.*

## How it works

A single-page React app (Vite + TypeScript). There are 24 doors for 1–24 December, then a gap, then one last door for **1 January**: the bar-b-QE. Each door unlocks at **00:00 Finnish time** (`Europe/Helsinki`, which is EET, UTC+2, in December). The viewer's own timezone doesn't matter, and an open page unlocks the door at midnight without a reload.

Unreleased content **never goes into git**. It lives in the gitignored `upcoming/` folder on your machine until you release it, normally the day before its door opens.

```
upcoming/12/index.md      ← local draft (gitignored), plus any images next to it
src/content/days/12.md    ← released door content (committed)
public/days/12/           ← released door images and files (committed)
```

If a door has opened but its content hasn't been released yet, it says the elves are still wrapping it.

## Writing a door

Edit `upcoming/NN/index.md`:

```markdown
---
title: We test someone's Advent of Code with AI
draft: true         # remove when ready to release
---

Markdown content. Images go in the same folder: ![Team](./team.jpg)
```

### Languages

The calendar speaks Finnish, English, Swedish and French: the languages of our team. On a first visit the calendar follows the browser's language, or English if that isn't one of ours. When viewers pick a language in the header, their browser remembers it, the same way as opened doors. A link like `?lang=fi` opens the calendar in that language.

- Page texts live in `src/lib/messages.ts`. The translations were drafted with AI, so native speakers, please review them!
- `index.md` is a door's English original. Translations go next to it as `index.fi.md`, `index.sv.md` and `index.fr.md`. A door without a translation shows the original, with a note saying which language it is in.

## Day-to-day

```sh
npm install
npm run dev                     # http://localhost:5173
npm test                        # unlock-time tests
npm run release -- 12           # move door 12 from upcoming/ into the app, then commit & push
```

Local preview helpers (dev server only, ignored in production):

- `?now=2026-12-12T23:59:50` – time travel (Finnish time); the clock keeps ticking from there
- `?drafts` – also show unreleased drafts from `upcoming/`
- e.g. `http://localhost:5173/?now=2026-12-24&drafts`

## Deploying

Every push to `main` runs the tests, builds, and deploys to GitHub Pages (`.github/workflows/deploy.yml`). One-time setup: repo **Settings → Pages → Source: GitHub Actions**.

## Credits

The 🎄 favicon is the Christmas tree from [Noto Emoji](https://github.com/googlefonts/noto-emoji) by Google, used under the Apache License 2.0.
