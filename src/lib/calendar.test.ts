import { describe, expect, it } from 'vitest';
import {
  ADVENT_ORDER,
  finnishTime,
  isUnlocked,
  nextUnlock,
  parseFinnishDateTime,
  todaysDoor,
  unlockedDoors,
} from './calendar';

const at = (iso: string) => Date.parse(iso);

describe('door unlocking at Finnish midnight', () => {
  it('keeps door 1 shut until 1 Dec 00:00 in Finland (22:00 UTC the evening before)', () => {
    expect(isUnlocked(1, at('2026-11-30T21:59:59.999Z'))).toBe(false);
    expect(isUnlocked(1, at('2026-11-30T22:00:00.000Z'))).toBe(true);
  });

  it('opens door 24 on Christmas Eve', () => {
    expect(isUnlocked(24, at('2026-12-23T21:59:59Z'))).toBe(false);
    expect(isUnlocked(24, at('2026-12-23T22:00:00Z'))).toBe(true);
  });

  it('opens the new year door at 1 Jan 2027 00:00 in Finland', () => {
    expect(isUnlocked(25, at('2026-12-31T21:59:59Z'))).toBe(false);
    expect(isUnlocked(25, at('2026-12-31T22:00:00Z'))).toBe(true);
  });

  it('leaves a gap between Christmas and New Year', () => {
    expect(unlockedDoors(at('2026-12-30T12:00:00Z'))).toHaveLength(24);
  });

  it('unlocks doors in order, never skipping one', () => {
    expect(unlockedDoors(at('2026-12-12T22:00:00Z'))).toEqual(Array.from({ length: 13 }, (_, i) => i + 1));
  });

  it('rejects doors that do not exist', () => {
    expect(() => isUnlocked(0, Date.now())).toThrow(RangeError);
    expect(() => isUnlocked(26, Date.now())).toThrow(new RangeError('No such door: 26'));
  });
});

describe("today's door", () => {
  it('follows the Finnish date, not UTC', () => {
    expect(todaysDoor(at('2026-12-12T21:59:59Z'))).toBe(12);
    expect(todaysDoor(at('2026-12-12T22:00:00Z'))).toBe(13);
  });

  it('is empty between Christmas and New Year, and is door 25 on 1 Jan', () => {
    expect(todaysDoor(at('2026-12-28T10:00:00Z'))).toBeNull();
    expect(todaysDoor(at('2027-01-01T10:00:00Z'))).toBe(25);
  });

  it('is door 24 all through Christmas Eve, and nothing the day after', () => {
    expect(todaysDoor(at('2026-12-24T21:59:59Z'))).toBe(24);
    expect(todaysDoor(at('2026-12-24T22:00:00Z'))).toBeNull();
  });

  it('is empty before the calendar starts and outside this season', () => {
    expect(todaysDoor(at('2026-11-15T12:00:00Z'))).toBeNull();
    expect(todaysDoor(at('2026-11-30T12:00:00Z'))).toBeNull();
    expect(todaysDoor(at('2025-12-12T12:00:00Z'))).toBeNull();
    expect(todaysDoor(at('2027-12-12T12:00:00Z'))).toBeNull();
    expect(todaysDoor(at('2027-01-02T12:00:00Z'))).toBeNull();
    expect(todaysDoor(at('2027-02-01T12:00:00Z'))).toBeNull();
    expect(todaysDoor(at('2028-01-01T12:00:00Z'))).toBeNull();
  });
});

describe('next unlock countdown', () => {
  it('points at door 25 after Christmas, and at nothing once everything is open', () => {
    expect(nextUnlock(at('2026-12-26T10:00:00Z'))).toEqual({ door: 25, at: at('2026-12-31T22:00:00Z') });
    expect(nextUnlock(at('2027-01-01T10:00:00Z'))).toBeNull();
  });

  it('moves on to the next door at the very moment a door opens', () => {
    expect(nextUnlock(at('2026-12-02T22:00:00Z'))).toEqual({ door: 4, at: at('2026-12-03T22:00:00Z') });
  });
});

describe('Finnish time conversion', () => {
  it('uses summer time (EEST, UTC+3) in summer and winter time (EET, UTC+2) in winter', () => {
    expect(finnishTime(2026, 7, 1)).toBe(at('2026-06-30T21:00:00Z'));
    expect(finnishTime(2026, 12, 1)).toBe(at('2026-11-30T22:00:00Z'));
  });

  it('stays right in the hours before the clocks change', () => {
    // Summer time starts at 04:00 on 29 March 2026; the evening before is still UTC+2.
    expect(finnishTime(2026, 3, 28, 23)).toBe(at('2026-03-28T21:00:00Z'));
    // Summer time ends at 04:00 on 25 October 2026; the evening before is still UTC+3.
    expect(finnishTime(2026, 10, 24, 23)).toBe(at('2026-10-24T20:00:00Z'));
  });

  it('reads preview times without an offset as Finnish wall-clock time', () => {
    expect(parseFinnishDateTime('2026-12-12T00:00')).toBe(at('2026-12-11T22:00:00Z'));
    expect(parseFinnishDateTime('2026-12-12')).toBe(at('2026-12-11T22:00:00Z'));
    expect(parseFinnishDateTime('2026-12-12T00:00Z')).toBe(at('2026-12-12T00:00:00Z'));
    expect(parseFinnishDateTime('tomorrow')).toBeNull();
  });

  it('reads preview times with seconds, a space, or an explicit offset', () => {
    expect(parseFinnishDateTime('2026-12-12 23:59:30')).toBe(at('2026-12-12T21:59:30Z'));
    expect(parseFinnishDateTime('2026-12-12T00:00+02:00')).toBe(at('2026-12-11T22:00:00Z'));
    expect(parseFinnishDateTime('2026-12-12T00:00-0500')).toBe(at('2026-12-12T05:00:00Z'));
    expect(parseFinnishDateTime('2026-12-12T00:00+0x:00')).toBeNull();
    expect(parseFinnishDateTime('2026-12-12T00:00 02:00')).toBeNull();
    expect(parseFinnishDateTime('2026-12-12T00:00+02:00 later')).toBeNull();
    expect(parseFinnishDateTime('on 2026-12-12')).toBeNull();
    expect(parseFinnishDateTime('2026-12-12 at noon')).toBeNull();
    expect(parseFinnishDateTime('2026-12-12T00:00:5x')).toBeNull();
  });
});

describe('page layout', () => {
  it('shows each of the 24 advent doors exactly once', () => {
    expect([...ADVENT_ORDER].sort((a, b) => a - b)).toEqual(Array.from({ length: 24 }, (_, i) => i + 1));
  });
});
