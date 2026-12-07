# Xmas QE-lendar with 24 days of seasons greetings, and a party for the new year

2026 deserves an advent calendar for quality engineering and software intelligence.

Count down to Christmas, brought by CGI QE FI. 24 days of insights, inspiration & software intelligence. Approaching bar-b-QE for new year!

*Fully automated, deeply human.*

## How it works

A single-page React app (Vite + TypeScript). There are 24 doors for 1–24 December, then a gap, then one last door for **1 January**: the bar-b-QE. Each door unlocks at **00:00 Finnish time** (`Europe/Helsinki`, which is EET, UTC+2, in December). The viewer's own timezone doesn't matter, and an open page unlocks the door at midnight without a reload.

Unreleased content **never goes into this public repo**. It lives in the private repo `QE-at-CGI-FI/xmas-qe-lendar-upcoming`, cloned into the gitignored `upcoming/` folder, until its door is released.

```
upcoming/12/index.md      ← draft in the private repo, plus any images next to it
src/content/days/12.md    ← released door content (committed)
public/days/12/           ← released door images and files (committed)
```

If a door has opened but its content hasn't been released yet, it says the elves are still wrapping it.

### Automatic release every evening

Every evening at **23:30 Finnish time**, the pipeline fetches the private repo, releases the doors that open at the next midnight (`npm run release -- --due`), commits them to this repo and publishes. A door is released only when `draft: true` has been removed from all of its files. So: finish the door, remove that line, commit and push in `upcoming/`, and go to sleep.

- A backup run at 23:45, because GitHub may delay or drop scheduled runs when it's busy. It finds nothing new if the 23:30 run worked.
- A door is never released before 23:25 on the evening before it opens, not even by a push or a manual run earlier in the day.
- Already released doors are refreshed from the private repo on every run, so fixes pushed there reach the live site too.
- In a hurry? **Actions → Deploy to GitHub Pages → Run workflow** releases whatever is due and publishes, from anywhere, phone included.
- The pipeline reads the private repo with a fine-grained token stored as the secret `UPCOMING_TOKEN` (read-only access to that one repo's contents). If it is missing or expired, the evening runs fail and GitHub emails you.

## Writing a door

Edit `upcoming/NN/index.md`:

```markdown
---
title: We test someone's Advent of Code with AI
draft: true         # remove when ready to release
---

Markdown content. Images go in the same folder: ![Team](./team.jpg)
```

Pictures drawn in draw.io: after exporting SVGs, run
`node scripts/svg/strip-text-fallbacks.mjs upcoming/NN/*.svg`. draw.io saves every
label twice, once as a PNG that browsers never show, and that can make up 95% of
the file. The pre-commit hook stops door pictures that still have them.

### Languages

The calendar speaks Finnish, English, Swedish and French: the languages of our team. On a first visit the calendar follows the browser's language, or English if that isn't one of ours. When viewers pick a language in the header, their browser remembers it, the same way as opened doors. A link like `?lang=fi` opens the calendar in that language.

- Page texts live in `src/lib/messages.ts`. The translations were drafted with AI, so native speakers, please review them!
- `index.md` is a door's English original. Translations go next to it as `index.fi.md`, `index.sv.md` and `index.fr.md`. A door without a translation shows the original, with a note saying which language it is in.
- A hidden Savo dialect version opens only with `?lang=savo`: it isn't in the switcher and never follows the browser language. Page texts are in Savo, doors use `index.savo.md` when there is one, and otherwise the Finnish version.

## Day-to-day

```sh
npm install
npm run dev                     # http://localhost:5173
npm test                        # all tests: logic in node, components and hooks in jsdom
npm run mutation                # mutation testing with Stryker: would the tests notice a bug?
npm run release -- 12           # release door 12 by hand, then commit & push
npm run release -- --due        # what the evening pipeline runs: every finished door that's due
```

Local preview helpers (dev server only, ignored in production):

- `?now=2026-12-12T23:59:50` – time travel (Finnish time); the clock keeps ticking from there
- `?drafts` – also show unreleased drafts from `upcoming/`
- e.g. `http://localhost:5173/?now=2026-12-24&drafts`

## Deploying

Every push to `main` runs the tests, builds, and deploys to GitHub Pages (`.github/workflows/deploy.yml`). One-time setup: repo **Settings → Pages → Source: GitHub Actions**.

## Credits

The 🎄 favicon is the Christmas tree from [Noto Emoji](https://github.com/googlefonts/noto-emoji) by Google, used under the Apache License 2.0.
