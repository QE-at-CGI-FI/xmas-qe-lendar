// Bombadil spec: corrupt or odd localStorage values must never break the
// hosted calendar (corrupt-storage-never-breaks-board). Kept apart from
// calendar.spec.ts because these actions overwrite stored state on purpose.

import { always, eventually } from "@antithesishq/bombadil";
import { actions, registerCustomAction, weighted } from "@antithesishq/bombadil/browser";
import { clicks, waitOnce } from "@antithesishq/bombadil/browser/defaults/actions";
import { snapshot } from "./helpers.ts";

export {
  noUncaughtExceptions,
  noUnhandledPromiseRejections,
} from "@antithesishq/bombadil/browser/defaults/properties";

// Writes a value (null removes the key) and reloads the page.
const setStorageAndReload = registerCustomAction(
  "setStorageAndReload",
  async (_document, window, key: string, value: string | null) => {
    if (value === null) window.localStorage.removeItem(key);
    else window.localStorage.setItem(key, value);
    window.location.reload();
  },
);

const OPENED_VALUES: (string | null)[] = [
  "{", "5", "null", "{}", '"abc"', '["3",3,99,-1]', "[1,2,3,4]",
  JSON.stringify(Array.from({ length: 5000 }, (_, i) => i)), "", null,
];
const LANG_VALUES: (string | null)[] = ["xx", "", "savo", "fi", "EN", "<b>", null];

const corrupt = actions(() => [
  ...OPENED_VALUES.map((v) => setStorageAndReload("xmas-qe-lendar:opened", v)),
  ...LANG_VALUES.map((v) => setStorageAndReload("xmas-qe-lendar:lang", v)),
]);

export const storageActions = weighted([
  [5, clicks],
  [3, corrupt],
  [2, waitOnce],
]);

/** corrupt-storage-never-breaks-board: whatever is stored, 25 doors come back within 5 s. */
export const boardRecoversFromAnyStorage = always(
  eventually(() => snapshot.current.doors.length === 25).within(5, "seconds"),
);

/** The page language is always one the site supports. */
export const htmlLangIsSupported = always(() => {
  const s = snapshot.current;
  return !s.rootRendered || ["fi", "en", "sv", "fr", "fi-x-savo"].includes(s.htmlLang);
});
