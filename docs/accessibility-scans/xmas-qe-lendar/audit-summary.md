# Accessibility audit: Xmas QE-lendar 2026

Audited 1 December 2026 with [Agentic QE](https://github.com/proffesor-for-testing/agentic-qe) 3.14.8 (`qe-accessibility-auditor` agent, `a11y-ally` skill), target **WCAG 2.2 AA** (EN 301 549).

## Executive summary

| | Before | After fixes |
|---|---|---|
| Critical/serious axe violations (our code) | 3 rules: 7 distinct elements, in every scenario | **0** |
| Third-party (YouTube iframe) violations | 3 | 3 (not fixable by us, see below) |
| Measured contrast failures | 1 axe + 2 by pixel measurement + 1 during animation | 0 |
| Lighthouse accessibility score | 100 / 96 | 100 / 100 |

**Verdict: production ready for WCAG 2.2 AA**, as far as automated rules and the scripted manual checks below can tell. Automated tools catch only some of the issues, and here they disagreed with each other (see below). A real screen reader pass is still recommended (see "Not verified").

## How it was tested

| Tool | Status | Notes |
|---|---|---|
| axe-core 4.14 via `@axe-core/playwright` | ✅ ran | 13 scenarios, tags `wcag2a/aa, wcag21a/aa, wcag22aa, best-practice` |
| Playwright scripted checks | ✅ ran | keyboard, focus, dialogs, reflow, text spacing, reduced motion |
| pa11y 10 (HTML_CodeSniffer + axe 4.13) | ✅ ran | 3 views, before and after the fixes |
| Lighthouse 13.6 (accessibility) | ✅ ran | 2 views × mobile/desktop, before and after |
| Pixel contrast measurement | ✅ ran | for the elements axe marked "needs review" (gradient backgrounds), also through the glitter animation |
| Visual review of screenshots | ✅ done | desktop, 320 px, 320 px + 200 % text, open door |

Scenarios: before December, 12 December in FI/EN/SV/FR/Savo, 1 January all doors open, door 1 open (with video), an unreleased door open, contributors dialog, Jingle Bells easter egg, 375 px mobile, dark mode + reduced motion.

Repeat with `npm run dev` and `npm run a11y`. The run fails on critical or serious violations in our own code.

## The three tools side by side

"Before" is the code at commit `8751890`, served from a separate worktree. The views are 12 December (most doors open) and 1 January (all open).

| Tool | Before | After | What it told us |
|---|---|---|---|
| axe-core (Playwright) | 7 serious issues (6 Label in Name, 1 contrast) | 0 | Found every name problem |
| Lighthouse | 100 (12 Dec) / 96 (1 Jan) | 100 / 100 | **Gave 100 to a view with six Label in Name errors**: Lighthouse doesn't weigh that rule |
| pa11y | 13 (12 Dec) / 25 (1 Jan) contrast errors | 13 / 24 | HTML_CodeSniffer: 0. All errors came from pa11y's axe, flagging door numbers and even the red-on-white "Today" badge |

pa11y's contrast errors were checked by measuring rendered pixels. At rest the white door numbers pass the 3:1 for large text (typically 4–9:1). They are false alarms caused by `backdrop-filter` and pseudo-element backgrounds. But **behind them was a real problem no tool named**: the glitter sheen that slides over the doors every 5 s washed the numbers out to about 1.3:1. Fixed in finding 8.

Commands (Chrome for Testing from Playwright):

```sh
CHROME=$(node -e "import('playwright').then(p=>console.log(p.chromium.executablePath()))")
pa11y --config pa11y.json "http://localhost:5173/?lang=en&now=2026-12-12T12:00:00"   # runners: htmlcs, axe; chromeLaunchConfig.executablePath = $CHROME
CHROME_PATH="$CHROME" lighthouse "http://localhost:5173/?lang=en&now=2026-12-12T12:00:00" --only-categories=accessibility --chrome-flags="--headless=new"
```

## Findings and fixes

| # | Issue | WCAG | Impact | Users | Status |
|---|---|---|---|---|---|
| 1 | Language buttons show `FI` but are named `Suomi`: a voice control user saying "click FI" gets nothing | 2.5.3 Label in Name (A) | Serious | voice control | ✅ fixed: name is now `FI Suomi` |
| 2 | Today's door shows `TODAY` but its name doesn't contain it | 2.5.3 (A) | Serious | voice control | ✅ fixed: `Door 12, Today, 12 December` |
| 3 | New year door shows `bar-b-QE` but was named `Door 25…`, a number never shown anywhere | 2.5.3 (A), also confusing for screen reader users | Serious | voice control, screen reader | ✅ fixed: named by its visible text, status as hidden text |
| 4 | Open new year door: hint `Happy New Year! Open me` 4.05:1 (red with 85 % opacity on white) | 1.4.3 Contrast (AA) | Serious | low vision | ✅ fixed: opacity removed, now 4.87:1 |
| 5 | Locked new year door: date 3.43:1, hint 2.64:1 at 12 px | 1.4.3 (AA)* | Serious | low vision | ✅ fixed: now 7.0–7.8:1 |
| 6 | Door 1 table: the ❔ "unclear fate" mark (U+2754, white question mark) is nearly invisible on the white card | 1.4.11 Non-text Contrast (AA) | Moderate | low vision | ✅ fixed: ❓ (U+2753, red) in all languages, also in `upcoming/01/` |
| 8 | The glitter sheen on unopened doors washes the white numbers out to ~1.3:1 for a moment every 5 s. Found behind pa11y's false alarms | 1.4.3 (AA) | Moderate | low vision | ✅ fixed: number above the sheen, dark halo, softer sheen |
| 7 | YouTube player inside door 1: `aria-level` on a link, `aria-label` on a div, a nameless avatar button | 4.1.2 (A) | Critical/serious | screen reader | ⚠️ third party. Our iframe has a `title` and the caption links to YouTube |

\* Locked doors are arguably "inactive components" exempt from 1.4.3, but the new year door's text carries information, so it was fixed anyway. The locked numbered doors measure 3.82:1 at 41.6 px bold, which passes the 3:1 for large text.

## What already worked well (verified)

- **Keyboard:** every door, language button and "Who we are" is reachable by Tab. The focus ring is a clear 3 px white outline. Enter opens a door.
- **Dialogs:** native `<dialog>` with `showModal()`. Focus moves to Close, Esc closes, and focus returns to the door that opened it.
- **Language:** `<html lang>` follows the selected language, and English bits (`Xmas QE-lendar`, `bar-b-QE`, contributor titles) are marked `lang="en"`.
- **Locked doors** say when they open ("Door 20, opens 20 December at midnight Finnish time") and use `aria-disabled`, so they stay focusable.
- **Countdown** is `aria-live="off"`, so it doesn't chatter every second.
- **Motion:** with `prefers-reduced-motion` no animations run. The easter egg music has a Stop button (1.4.2 Audio Control).
- **Reflow:** no horizontal scrolling at 320 px (= 400 % zoom). Text spacing overrides (1.4.12) don't hide content.
- **Video:** the YouTube iframe has a title and is not autoplaying. The video is a live webcam of the goat with no speech, so captions (1.2.4) don't add content. The AQE video caption pipeline was therefore not run.

## Observations (not WCAG failures)

- **Shuffled doors:** Tab order follows the visual, shuffled order, which is correct, but finding "door 12" by keyboard can take up to 24 presses. That's the nature of an advent calendar. "Today" is now announced in the name, which helps.
- **320 px with 200 % text size only:** door numbers 10–12 and "CHRISTMAS" get clipped. Plain zoom works fine, so this is beyond 1.4.4, but it's a cheap thing to improve if someone has time.

## Not verified (needs a human)

- A real screen reader pass: VoiceOver (macOS/iOS) and NVDA. Use the checklist in remediation.md.
- Content of doors 2–24 as they are released. Run `npm run a11y -- "http://localhost:5173/"` with `?drafts` scenarios, or open each door in the audit.
