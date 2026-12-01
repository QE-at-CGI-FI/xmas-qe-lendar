# Remediation: Xmas QE-lendar 2026

## Done in code

1. **Label in Name, language switcher** (`src/components/LanguageSwitcher.tsx`): `aria-label={`${code.toUpperCase()} ${nativeName}`}` gives "FI Suomi", "EN English"…
2. **Label in Name, today's door** (`src/components/Door.tsx`): `Door 12, Today, 12 December`. Plus a space between the number and the badge, so the visible text reads "12 Today".
3. **Label in Name, new year door** (`Door.tsx`): no `aria-label`. The visible text names it ("1 January 2027 bar-b-QE The final door, after the wait"), the opening time comes from `title` as the description, and "opened"/"coming soon" are in a `.sr-only` span.
4. **Contrast, new year door** (`src/styles.css`): removed `opacity: 0.85` from `.door__hint`, and `.door--new-year.door--locked` uses `rgba(255,255,255,0.78)` instead of 0.45.
5. **Glitter sheen over door numbers** (`styles.css`): `.door__number` gets `z-index: 1` and a dark halo (`text-shadow`), and the sheen is softer (peak white 0.85 → 0.6).
6. **❔ → ❓ in door 1**, all languages, in both `src/content/days/` and `upcoming/01/`.

## Content fix applied (was: suggested)

Door 1's table uses ❔ (U+2754 WHITE QUESTION MARK ORNAMENT) for "unclear fate". It renders pale grey, which on the white card is close to invisible, while 🔥 ✅ 💥 are strong colours. Swap it for ❓ (U+2753, red) in **`upcoming/01/index*.md`** (the private repo; the evening release overwrites `src/content/days/`) and in the legend line:

```sh
cd upcoming && sed -i '' 's/❔/❓/g' 01/index*.md
```

## Keep it that way: authoring checklist for new doors

- Images: `![What the picture shows and why it matters](./photo.jpg)`, or `![](./x.jpg)` for decoration only.
- Video iframes: always a `title`, and a link to the source in the caption (as door 1 does).
- Videos with speech: check that captions exist (YouTube: CC button). If not, add a short summary in the text.
- Emoji or colour as data: always a text legend (door 1 does this well).
- Run `npm run a11y` before removing `draft: true`.

> Note: the door title is rendered as `<h2>` and Markdown `##` also becomes `<h2>`. Screen reader users navigating by headings get the sections at the same level as the title. Not a WCAG failure, but `###` for sections inside a door would give a cleaner outline.

## Screen reader checklist (manual)

VoiceOver: Cmd+F5 (macOS). NVDA: Ctrl+Alt+N (Windows).

- [ ] The page title and "Xmas QE-lendar 2026" heading are announced
- [ ] The language group is announced, with the selected language as "pressed"/"selected"
- [ ] A locked door says when it opens, and an opened door says "opened"
- [ ] Opening a door moves to the dialog, its heading is read, and Esc returns to the door
- [ ] Switching to FI/SV/FR changes the pronunciation (html lang)
- [ ] The door 1 table can be read cell by cell, and the legend is found
- [ ] The easter egg "now playing" toast is announced, and Stop works
