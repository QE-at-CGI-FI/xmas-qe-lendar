// Bombadil spec for the hosted Xmas QE-lendar, built from the black-box
// property catalog in scratchbook/property-catalog.md. Each export name
// matches a catalog slug (camelCase) so violations map back to the catalog.
//
// Run: npm run bombadil   (see package.json)

import { always, next, now } from "@antithesishq/bombadil";
import {
  actions,
  registerCustomAction,
  weighted,
} from "@antithesishq/bombadil/browser";
import {
  clicks,
  reload,
  scroll,
  waitOnce,
} from "@antithesishq/bombadil/browser/defaults/actions";
import {
  ALL_DOORS,
  COMING_SOON,
  OPENED,
  WRAPPING_TITLES,
  countdownSeconds,
  dialogDoor,
  expectedToday,
  isUnlocked,
  lastActionIs,
  lastActionIsEscape,
  snapshot,
  storedOpened,
  timeIsSettled,
  unlockAt,
} from "./helpers.ts";

export {
  noConsoleErrors,
  noHttpErrorCodes,
  noUncaughtExceptions,
  noUnhandledPromiseRejections,
} from "@antithesishq/bombadil/browser/defaults/properties";

// ---------------------------------------------------------------------------
// Custom actions
// ---------------------------------------------------------------------------

// Time travel: the published site reads the clock only through Date.now(), so
// replacing it moves the whole calendar. A reload returns to real time.
const timeTravel = registerCustomAction(
  "timeTravel",
  async (_document, window, target: number) => {
    const w = window as Window & {
      __xmasRealNow?: () => number;
      __xmasTravelAt?: number;
    };
    const realNow = (w.__xmasRealNow ??= w.Date.now.bind(w.Date));
    const offset = target - realNow();
    w.Date.now = () => realNow() + offset;
    w.__xmasTravelAt = w.performance.now();
  },
);

// A second tab: a same-origin iframe shares localStorage with the page.
// It loads the calendar, opens door n there if it is unlocked, and goes away.
const openDoorInOtherTab = registerCustomAction(
  "openDoorInOtherTab",
  async (document, window, n: number) => {
    const frame = document.createElement("iframe");
    frame.style.cssText = "position:fixed;left:-2000px;width:800px;height:600px";
    frame.src = window.location.origin + window.location.pathname;
    const loaded = new Promise<void>((resolve) =>
      frame.addEventListener("load", () => resolve(), { once: true }),
    );
    document.body.appendChild(frame);
    await loaded;
    await new Promise((r) => setTimeout(r, 1500));
    const doc = frame.contentDocument;
    const button = doc
      ? Array.from(doc.querySelectorAll<HTMLButtonElement>("button.door")).find(
          (b) =>
            (b.classList.contains("door--new-year")
              ? 25
              : parseInt(b.querySelector(".door__number")?.textContent ?? "0", 10)) === n,
        )
      : undefined;
    if (button && button.getAttribute("aria-disabled") !== "true") {
      button.click();
      await new Promise((r) => setTimeout(r, 300));
    }
    frame.remove();
  },
);

// The easter egg: seven quick clicks on the same locked door.
const hammerLockedDoor = registerCustomAction(
  "hammerLockedDoor",
  async (document) => {
    const locked = document.querySelector<HTMLButtonElement>(
      'button.door[aria-disabled="true"]',
    );
    if (!locked) return;
    for (let i = 0; i < 7; i++) {
      locked.click();
      await new Promise((r) => setTimeout(r, 150));
    }
  },
);

// The other easter egg trigger: the Konami code.
const konamiCode = registerCustomAction("konamiCode", async (_document, window) => {
  const keys = [
    "ArrowUp", "ArrowUp", "ArrowDown", "ArrowDown",
    "ArrowLeft", "ArrowRight", "ArrowLeft", "ArrowRight", "b", "a",
  ];
  for (const key of keys) {
    window.dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true }));
    await new Promise((r) => setTimeout(r, 50));
  }
});

// Time travel targets: just around a few door boundaries, plus far jumps.
const BOUNDARY_DOORS = [1, 4, 5, 12, 24, 25];
const OFFSETS_MS = [-4_000, -1_500, 2_500, 5_000];
const travelTargets: number[] = [
  ...BOUNDARY_DOORS.flatMap((n) => OFFSETS_MS.map((o) => unlockAt(n) + o)),
  Date.UTC(2026, 10, 15, 12), // before the campaign
  Date.UTC(2026, 11, 27, 12), // between Christmas and New Year
  Date.UTC(2027, 1, 1, 12), // after the campaign
];

const travel = actions(() => travelTargets.map((t) => timeTravel(t)));
const otherTab = actions(() => [1, 2, 3, 4].map((n) => openDoorInOtherTab(n)));
const escapeKey = actions(() => [{ PressKey: { code: 27 } }]);
const eggs = actions(() => [hammerLockedDoor(), konamiCode()]);

export const calendarActions = weighted([
  [40, clicks],
  [6, scroll],
  [6, escapeKey],
  [5, waitOnce],
  [5, travel],
  [4, otherTab],
  [2, reload],
  [1, eggs],
]);

// ---------------------------------------------------------------------------
// A. Time gating
// ---------------------------------------------------------------------------

/** locked-door-never-shows-content: a door dialog only ever opens on an unlocked door. */
export const lockedDoorNeverShowsContent = always(
  now(() => snapshot.current.openDialogs === 0).implies(
    next(() => {
      const s = snapshot.current;
      const n = dialogDoor(s);
      if (n === null || !timeIsSettled(s)) return true;
      return s.now >= unlockAt(n);
    }),
  ),
);

/** unlock-at-helsinki-midnight-any-timezone: door n is open exactly from Finnish midnight. */
export const unlockAtHelsinkiMidnight = always(() => {
  const s = snapshot.current;
  if (!s.rootRendered || !timeIsSettled(s)) return true;
  return s.doors.every((d) => isUnlocked(d) === s.now >= unlockAt(d.n));
});

/** unlocked-doors-form-date-prefix: open doors are always 1..k (25 only after 24). */
export const unlockedDoorsFormDatePrefix = always(() => {
  const s = snapshot.current;
  const open = s.doors.filter(isUnlocked).map((d) => d.n).sort((a, b) => a - b);
  const advent = open.filter((n) => n <= 24);
  const isPrefix = advent.every((n, i) => n === i + 1);
  const newYearOk = !open.includes(25) || advent.length === 24;
  return isPrefix && newYearOk;
});

/** today-marker-matches-helsinki-date: one "today" door during the campaign, none outside. */
export const todayMarkerMatchesHelsinkiDate = always(() => {
  const s = snapshot.current;
  if (!s.rootRendered || !timeIsSettled(s)) return true;
  const marked = s.doors.filter((d) => d.cls.includes("door--today")).map((d) => d.n);
  const want = expectedToday(s.now);
  return want === null ? marked.length === 0 : marked.length === 1 && marked[0] === want;
});

/** countdown-targets-next-locked-door: countdown shows time to the next unlock, or nothing once all are open. */
export const countdownTargetsNextLockedDoor = always(() => {
  const s = snapshot.current;
  if (!s.rootRendered || !timeIsSettled(s)) return true;
  const nextDoor = ALL_DOORS.find((n) => unlockAt(n) > s.now);
  if (nextDoor === undefined) return s.countdownTime === null;
  if (s.countdownTime === null) return false;
  const shown = countdownSeconds(s.countdownTime);
  if (shown === null) return false;
  const expected = Math.floor((unlockAt(nextDoor) - s.now) / 1000);
  return Math.abs(shown - expected) <= 2;
});

// ---------------------------------------------------------------------------
// C. Persistent state
// ---------------------------------------------------------------------------

/** opened-marks-not-lost-across-tabs: a door stored as opened stays stored. */
export const openedMarksNotLostAcrossTabs = always(
  now(() => {
    const before = storedOpened(snapshot.current);
    return next(() => {
      const after = storedOpened(snapshot.current);
      return before.every((n) => after.includes(n));
    });
  }),
);

/** opened-mark-only-after-content-shown: a newly stored door has its content dialog open. */
export const openedMarkOnlyAfterContentShown = always(
  now(() => {
    const before = storedOpened(snapshot.current);
    return next(() => {
      const s = snapshot.current;
      if (lastActionIs(s, "openDoorInOtherTab")) return true;
      const added = storedOpened(s).filter((n) => !before.includes(n));
      return added.every(
        (n) =>
          dialogDoor(s) === n &&
          s.dialogTitle !== null &&
          !WRAPPING_TITLES.includes(s.dialogTitle),
      );
    });
  }),
);

// ---------------------------------------------------------------------------
// D. Language
// ---------------------------------------------------------------------------

/** content-language-fallback-is-announced: the "only available in" notice shows exactly when the content language differs. */
export const contentLanguageFallbackIsAnnounced = always(() => {
  const s = snapshot.current;
  if (s.dialogContentLang === null) return true;
  return s.dialogNotice === (s.dialogContentLang !== s.htmlLang);
});

/** language-resolution-precedence (observable part): the pressed language button matches <html lang>. */
export const languageSwitcherMatchesHtmlLang = always(() => {
  const s = snapshot.current;
  if (!s.rootRendered) return true;
  return s.pressedLang === s.htmlLang;
});

// ---------------------------------------------------------------------------
// E. Interaction and accessibility
// ---------------------------------------------------------------------------

/** door-accessible-name-matches-state: aria-disabled, classes and the accessible name agree. */
export const doorAccessibleNameMatchesState = always(() => {
  const s = snapshot.current;
  return s.doors.every((d) => {
    const locked = d.disabled === "true";
    if (locked !== d.cls.includes("door--locked")) return false;
    if (d.n === 25 || d.label === null) return true;
    const saysOpened = OPENED.some((x) => d.label!.includes(x));
    const saysComingSoon = COMING_SOON.some((x) => d.label!.includes(x));
    if (locked) return !saysOpened && !saysComingSoon;
    return saysOpened === d.cls.includes("door--opened");
  });
});

/** dialog-always-closable: never more than one dialog open. */
export const atMostOneDialogOpen = always(() => snapshot.current.openDialogs <= 1);

/** dialog-always-closable: Escape closes an open dialog. */
export const escapeClosesDialog = always(
  now(() => snapshot.current.openDialogs > 0).implies(
    next(() => {
      const s = snapshot.current;
      return !lastActionIsEscape(s) || s.openDialogs === 0;
    }),
  ),
);

/** released-content-assets-resolve: no broken image in an open door. */
export const noBrokenImagesInDialog = always(
  () => snapshot.current.brokenDialogImages === 0,
);

/** jingle-plays-at-most-once-concurrently. */
export const jinglePlaysAtMostOnce = always(() => {
  const s = snapshot.current;
  return s.jingleToasts <= 1 && s.snowLayers <= 1;
});

/** draft-banner-unreachable-in-production: the local preview banner never shows. */
export const noDraftBannerInProduction = always(
  () => snapshot.current.draftBanners === 0,
);

/** draft-banner-unreachable-in-production: no door content is marked as a draft. */
export const noDraftChipInProduction = always(
  () => snapshot.current.draftChips === 0,
);

/** corrupt-storage-never-breaks-board (healthy-storage part): the board always has 25 doors. */
export const boardHas25Doors = always(() => {
  const s = snapshot.current;
  return !s.rootRendered || s.doors.length === 25;
});
