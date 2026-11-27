/**
 * When does each door open?
 *
 * All doors open at 00:00 Finnish time (Europe/Helsinki). In December that is
 * EET, UTC+2. The zone rules come from Intl, so the viewer's own timezone
 * never matters and summer/winter time is handled for us.
 */

export const TIME_ZONE = 'Europe/Helsinki';
export const SEASON_YEAR = 2026;
export const ADVENT_DAYS = 24;
/** Door 25 is the new year door: 1 January of the following year. */
export const NEW_YEAR_DOOR = 25;
export const ALL_DOORS = Array.from({ length: NEW_YEAR_DOOR }, (_, i) => i + 1);

/** Order the 24 advent doors appear on the page – shuffled, like a real calendar. */
export const ADVENT_ORDER = [
  7, 15, 1, 20, 11, 4, 18, 23, 9, 2, 13, 24, 5, 16, 10, 21, 3, 12, 19, 8, 22, 14, 6, 17,
];

const formatter = new Intl.DateTimeFormat('en-GB', {
  timeZone: TIME_ZONE,
  year: 'numeric',
  month: 'numeric',
  day: 'numeric',
  hour: 'numeric',
  minute: 'numeric',
  second: 'numeric',
  hourCycle: 'h23',
});

export interface ZonedParts {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  second: number;
}

/** Wall-clock time in Finland for a given instant (ms since epoch). */
export function finnishParts(instant: number): ZonedParts {
  const p = Object.fromEntries(formatter.formatToParts(instant).map((x) => [x.type, x.value]));
  return {
    year: Number(p.year),
    month: Number(p.month),
    day: Number(p.day),
    hour: Number(p.hour),
    minute: Number(p.minute),
    second: Number(p.second),
  };
}

function offsetMs(instant: number): number {
  const p = finnishParts(instant);
  const wallAsUtc = Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second);
  return wallAsUtc - Math.floor(instant / 1000) * 1000;
}

/** The instant when the Finnish wall clock shows the given date and time. */
export function finnishTime(year: number, month: number, day: number, hour = 0, minute = 0, second = 0): number {
  const wallAsUtc = Date.UTC(year, month - 1, day, hour, minute, second);
  const firstGuess = wallAsUtc - offsetMs(wallAsUtc);
  // Second pass corrects the guess if it landed on the other side of a DST switch.
  return wallAsUtc - offsetMs(firstGuess);
}

export function isAdventDoor(door: number): boolean {
  return Number.isInteger(door) && door >= 1 && door <= ADVENT_DAYS;
}

export function unlockTime(door: number): number {
  if (door === NEW_YEAR_DOOR) return finnishTime(SEASON_YEAR + 1, 1, 1);
  if (isAdventDoor(door)) return finnishTime(SEASON_YEAR, 12, door);
  throw new RangeError(`No such door: ${door}`);
}

export function isUnlocked(door: number, now: number): boolean {
  return now >= unlockTime(door);
}

export function unlockedDoors(now: number): number[] {
  return ALL_DOORS.filter((door) => isUnlocked(door, now));
}

/** The door that belongs to today's Finnish date, if any. */
export function todaysDoor(now: number): number | null {
  const { year, month, day } = finnishParts(now);
  if (year === SEASON_YEAR && month === 12 && day <= ADVENT_DAYS) return day;
  if (year === SEASON_YEAR + 1 && month === 1 && day === 1) return NEW_YEAR_DOOR;
  return null;
}

export function nextUnlock(now: number): { door: number; at: number } | null {
  for (const door of ALL_DOORS) {
    const at = unlockTime(door);
    if (at > now) return { door, at };
  }
  return null;
}

/** "12 Dec" / "1 Jan 2027" – how a door's date is shown to people. */
export function doorDateLabel(door: number): string {
  return door === NEW_YEAR_DOOR ? `1 Jan ${SEASON_YEAR + 1}` : `${door} Dec`;
}

/**
 * Parse a time-travel value for local previews. With an explicit offset or Z
 * it is taken as-is; otherwise it is read as Finnish wall-clock time.
 */
export function parseFinnishDateTime(value: string): number | null {
  if (/(Z|[+-]\d\d:?\d\d)$/i.test(value)) {
    const t = Date.parse(value);
    return Number.isNaN(t) ? null : t;
  }
  const m = value.match(/^(\d{4})-(\d\d)-(\d\d)(?:[T ](\d\d):(\d\d)(?::(\d\d))?)?$/);
  if (!m) return null;
  const [, y, mo, d, h = '0', mi = '0', s = '0'] = m;
  return finnishTime(+y, +mo, +d, +h, +mi, +s);
}
