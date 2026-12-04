// Pure helpers for the Bombadil specs. They run in the spec runtime, not in
// the browser, so they only work on the JSON snapshot that `snapshot` extracts.
//
// Black-box: everything here comes from the published site's behaviour and
// its UI texts, not from the repository source.

import { extract } from "@antithesishq/bombadil/browser";

export type DoorSnap = {
  n: number;
  cls: string;
  disabled: string | null;
  label: string | null;
};

export type Snap = {
  now: number;
  msSinceTravel: number;
  rootRendered: boolean;
  htmlLang: string;
  doors: DoorSnap[];
  openDialogs: number;
  dialogMeta: string | null;
  dialogTitle: string | null;
  dialogContentLang: string | null;
  dialogNotice: boolean;
  brokenDialogImages: number;
  stored: string | null;
  countdownTime: string | null;
  pressedLang: string | null;
  draftBanners: number;
  draftChips: number;
  jingleToasts: number;
  snowLayers: number;
  lastAction: unknown;
};

// Everything inside this callback runs in the browser, so it must not refer to
// anything outside its own body.
export const snapshot = extract((state): Snap => {
  const d = state.document;
  const w = state.window as Window & { __xmasTravelAt?: number };
  const dialog = d.querySelector("dialog[open]");
  const contentDiv = dialog?.querySelector(".dialog__card > div[lang]") ?? null;
  let stored: string | null = null;
  try {
    stored = w.localStorage.getItem("xmas-qe-lendar:opened");
  } catch {
    stored = null;
  }
  const brokenDialogImages = dialog
    ? Array.from(dialog.querySelectorAll("img")).filter(
        (img) => img.complete && img.naturalWidth === 0,
      ).length
    : 0;
  return {
    now: w.Date.now(),
    msSinceTravel:
      w.__xmasTravelAt === undefined
        ? 1e9
        : w.performance.now() - w.__xmasTravelAt,
    rootRendered: (d.getElementById("root")?.childElementCount ?? 0) > 0,
    htmlLang: d.documentElement.lang,
    doors: Array.from(d.querySelectorAll("button.door")).map((b) => ({
      n: b.classList.contains("door--new-year")
        ? 25
        : parseInt(b.querySelector(".door__number")?.textContent ?? "0", 10),
      cls: b.className,
      disabled: b.getAttribute("aria-disabled"),
      label: b.getAttribute("aria-label"),
    })),
    openDialogs: d.querySelectorAll("dialog[open]").length,
    dialogMeta: dialog?.querySelector(".dialog__meta")?.textContent ?? null,
    dialogTitle: dialog?.querySelector("h2")?.textContent ?? null,
    dialogContentLang: contentDiv?.getAttribute("lang") ?? null,
    dialogNotice: !!dialog?.querySelector(".dialog__notice"),
    brokenDialogImages,
    stored,
    countdownTime: d.querySelector(".countdown__time")?.textContent ?? null,
    pressedLang:
      d
        .querySelector('.lang-switcher__option[aria-pressed="true"]')
        ?.getAttribute("lang") ?? null,
    draftBanners: d.querySelectorAll(".draft-banner").length,
    draftChips: d.querySelectorAll(".chip--draft").length,
    jingleToasts: d.querySelectorAll(".jingle-toast").length,
    snowLayers: d.querySelectorAll(".snow").length,
    lastAction: (state.lastAction ?? null) as unknown as null,
  } as Snap;
});

// --- Calendar time model (Europe/Helsinki is UTC+2 from November to March) ---

const HOUR = 3_600_000;

/** The instant door n unlocks: midnight Finnish time. */
export function unlockAt(n: number): number {
  if (n === 25) return Date.UTC(2026, 11, 31, 22, 0, 0); // 2027-01-01 00:00 EET
  return Date.UTC(2026, 11, n - 1, 22, 0, 0); // 2026-12-n 00:00 EET (day 0 = 30 November)
}

/** The Finnish calendar date of an instant (valid November to March). */
export function helsinkiDate(now: number): { y: number; m: number; d: number } {
  const t = new Date(now + 2 * HOUR);
  return { y: t.getUTCFullYear(), m: t.getUTCMonth() + 1, d: t.getUTCDate() };
}

/** The door the site should mark as "today", or null. */
export function expectedToday(now: number): number | null {
  const { y, m, d } = helsinkiDate(now);
  if (y === 2026 && m === 12 && d <= 24) return d;
  if (y === 2027 && m === 1 && d === 1) return 25;
  return null;
}

export const ALL_DOORS = Array.from({ length: 25 }, (_, i) => i + 1);

/** The site renders on a 1 s tick, so skip time checks right at a boundary or a jump. */
export function timeIsSettled(s: Snap): boolean {
  if (s.msSinceTravel < 2_000) return false;
  return ALL_DOORS.every((n) => Math.abs(s.now - unlockAt(n)) > 2_000);
}

export function isUnlocked(door: DoorSnap): boolean {
  return door.disabled !== "true";
}

export function storedOpened(s: Snap): number[] {
  try {
    const v = JSON.parse(s.stored ?? "[]");
    return Array.isArray(v) ? v.filter((x) => typeof x === "number") : [];
  } catch {
    return [];
  }
}

/** Door number shown in an open dialog: "Door 4 · 4 December"; no number before "·" means door 25. */
export function dialogDoor(s: Snap): number | null {
  if (s.dialogMeta === null) return null;
  const head = s.dialogMeta.split("·")[0];
  const m = head.match(/\d+/);
  return m ? parseInt(m[0], 10) : 25;
}

// UI texts from the published site, in all five languages.
export const WRAPPING_TITLES = [
  "The elves are still wrapping this one",
  "Tontut paketoivat tätä vielä",
  "Tomtarna slår fortfarande in den här",
  "Les lutins emballent encore celle-ci",
  "Tontut kiärii tätä vielä pakettiin",
];
export const COMING_SOON = [
  ", coming soon",
  ", tulossa pian",
  ", kommer snart",
  ", bientôt disponible",
  ", tulloo kohta",
];
export const OPENED = [", opened", ", avattu", ", öppnad", ", ouverte"];

/** Seconds shown in the countdown ("1 d 03:04:05" or "03:04:05"). */
export function countdownSeconds(text: string): number | null {
  const m = text.match(/^(?:(\d+)\s*\S+\s+)?(\d{2}):(\d{2}):(\d{2})$/);
  if (!m) return null;
  const days = m[1] ? parseInt(m[1], 10) : 0;
  return days * 86400 + parseInt(m[2], 10) * 3600 + parseInt(m[3], 10) * 60 + parseInt(m[4], 10);
}

export function lastActionIs(s: Snap, customName: string): boolean {
  const a = s.lastAction as { Custom?: { name?: string } } | null;
  return !!a && typeof a === "object" && a.Custom?.name === customName;
}

export function lastActionIsEscape(s: Snap): boolean {
  const a = s.lastAction as { PressKey?: { code?: number } } | null;
  return !!a && typeof a === "object" && a.PressKey?.code === 27;
}
