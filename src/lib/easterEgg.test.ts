// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { KONAMI, MELODY, TUNE_SECONDS, createClickCounter, createSequenceMatcher, playJingleBells } from './easterEgg';

describe('the Konami code', () => {
  it('is ↑ ↑ ↓ ↓ ← → ← → B A', () => {
    expect(KONAMI).toEqual(['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a']);
  });

  it('matches again only after being typed again in full', () => {
    const matches = createSequenceMatcher(['x', 'y']);
    expect(['x', 'y'].map(matches)).toEqual([false, true]);
    expect(matches('y')).toBe(false);
    expect(['x', 'y'].map(matches)).toEqual([false, true]);
  });

  it('keeps key names like Enter as they are and ignores the case of letters only', () => {
    const matches = createSequenceMatcher(['Enter', 'a']);
    expect(matches('ENTER')).toBe(false);
    expect(matches('A')).toBe(false);
    expect(['Enter', 'A'].map(matches)).toEqual([false, true]);
  });

  it('does not match a part of the code', () => {
    const matches = createSequenceMatcher(['a', 'b', 'c']);
    expect(['b', 'c'].map(matches)).toEqual([false, false]);
  });
});

describe('clicks on a locked door', () => {
  it('count to seven within 2.5 seconds of each other by default', () => {
    const click = createClickCounter();
    const results = Array.from({ length: 7 }, (_, i) => click(5, i * 2500));
    expect(results).toEqual([false, false, false, false, false, false, true]);
  });

  it('start over after the egg, and after a pause longer than allowed', () => {
    const click = createClickCounter(2, 1000);
    expect([click(1, 0), click(1, 1000)]).toEqual([false, true]);
    expect(click(1, 1500)).toBe(false);
    expect(click(1, 2501)).toBe(false);
    expect(click(1, 3000)).toBe(true);
  });

  it('can be set to need just one click', () => {
    expect(createClickCounter(1)(9, 0)).toBe(true);
  });
});

/** Notes as written in a songbook: name, then - for each extra beat, . for half a beat. */
const score = (melody: readonly (readonly [string, number])[]) =>
  melody.map(([note, beats]) => note[0] + (beats === 0.5 ? '.' : beats === 1.5 ? '+' : '-'.repeat(beats - 1))).join(' ');

describe('the tune', () => {
  it('is the Jingle Bells chorus, twice with its two endings', () => {
    const line = 'E E E- E E E- E G C+ D. E--- F F F+ F. F E E E. E.';
    expect(score(MELODY)).toBe(`${line} E D D E D- G- ${line} G G F D C---`);
  });

  it('ends on the tonic, a whole bar long, and every note is a known one', () => {
    expect(MELODY.at(-1)).toEqual(['C5', 4]);
    expect(MELODY[0]).toEqual(['E5', 1]);
    expect(MELODY).toHaveLength(51);
    expect(TUNE_SECONDS).toBeCloseTo((64 * 60) / 168, 6);
  });
});

type Spy = ReturnType<typeof vi.fn>;
interface FakeGain {
  connect: Spy;
  gain: { value: number; setValueAtTime: Spy; linearRampToValueAtTime: Spy; exponentialRampToValueAtTime: Spy; setTargetAtTime: Spy };
}

/** Just enough of Web Audio to see what gets scheduled. */
class FakeAudioContext {
  static instances: FakeAudioContext[] = [];
  currentTime = 10;
  sampleRate = 1000;
  destination = {};
  oscillators: { connect: Spy; frequency: { value: number }; type: string; start: Spy; stop: Spy }[] = [];
  sources: { connect: Spy; buffer: unknown; start: Spy; stop: Spy }[] = [];
  filters: { type: string; frequency: { value: number } }[] = [];
  gains: FakeGain[] = [];
  buffers: Float32Array[] = [];
  close = vi.fn(() => Promise.resolve());
  constructor() {
    FakeAudioContext.instances.push(this);
  }
  private node() {
    const node = { connect: vi.fn((next: unknown) => next) };
    return node;
  }
  createGain(): FakeGain {
    const gain: FakeGain = {
      ...this.node(),
      gain: { value: 1, setValueAtTime: vi.fn(), linearRampToValueAtTime: vi.fn(), exponentialRampToValueAtTime: vi.fn(), setTargetAtTime: vi.fn() },
    };
    this.gains.push(gain);
    return gain;
  }
  createOscillator() {
    const osc = { ...this.node(), type: '', frequency: { value: 0 }, start: vi.fn(), stop: vi.fn() };
    this.oscillators.push(osc);
    return osc;
  }
  createBufferSource() {
    const src = { ...this.node(), buffer: null as unknown, start: vi.fn(), stop: vi.fn() };
    this.sources.push(src);
    return src;
  }
  createBiquadFilter() {
    const filter = { ...this.node(), type: '', frequency: { value: 0 } };
    this.filters.push(filter);
    return filter;
  }
  createBuffer(_channels: number, length: number) {
    const data = new Float32Array(length);
    this.buffers.push(data);
    return { getChannelData: () => data };
  }
}

describe('playing Jingle Bells', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    FakeAudioContext.instances = [];
    vi.stubGlobal('AudioContext', FakeAudioContext);
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it('schedules the melody and bass as bells with overtones, and a sleigh bell on every beat', () => {
    playJingleBells(() => {});
    const [ctx] = FakeAudioContext.instances;
    const beat = 60 / 168;
    const start = 10.08;

    // Three partials per note: melody notes plus 16 bass notes.
    expect(ctx.oscillators).toHaveLength((MELODY.length + 16) * 3);
    expect(ctx.oscillators.every((o) => o.type === 'sine')).toBe(true);
    const [first, second, third] = ctx.oscillators;
    expect(first.frequency.value).toBeCloseTo(659.25); // E5
    expect(second.frequency.value).toBeCloseTo(659.25 * 2);
    expect(third.frequency.value).toBeCloseTo(659.25 * 3);
    expect(first.start).toHaveBeenCalledWith(start);
    expect(first.stop.mock.calls[0][0]).toBeCloseTo(start + beat * 1.6 + 0.05);
    const shortNote = ctx.oscillators[9 * 3]; // D5, half a beat: rings at least 0.25 s
    expect(shortNote.frequency.value).toBeCloseTo(587.33);
    expect(shortNote.start.mock.calls[0][0]).toBeCloseTo(start + 11.5 * beat);
    expect(shortNote.stop.mock.calls[0][0]).toBeCloseTo(start + 11.5 * beat + 0.25 * 1.6 + 0.05);
    expect(ctx.oscillators[3].start.mock.calls[0][0]).toBeCloseTo(start + beat); // second note, one beat later
    const lastMelody = ctx.oscillators[(MELODY.length - 1) * 3];
    expect(lastMelody.frequency.value).toBeCloseTo(523.25); // C5, four beats long
    expect(lastMelody.start.mock.calls[0][0]).toBeCloseTo(start + 60 * beat);
    expect(lastMelody.stop.mock.calls[0][0]).toBeCloseTo(start + 60 * beat + 4 * beat * 1.6 + 0.05);
    const firstBass = ctx.oscillators[MELODY.length * 3];
    expect(firstBass.frequency.value).toBeCloseTo(261.63 / 2); // C4 an octave down
    const bass = Array.from({ length: 16 }, (_, bar) => ctx.oscillators[(MELODY.length + bar) * 3].frequency.value * 2);
    const name = (freq: number) => ({ 261.63: 'C', 349.23: 'F', 293.66: 'D', 392: 'G' })[Math.round(freq * 100) / 100];
    expect(bass.map(name).join('')).toBe('CCCCFCDGCCCCFCGC');
    const secondBass = ctx.oscillators[(MELODY.length + 1) * 3];
    expect(secondBass.start.mock.calls[0][0]).toBeCloseTo(start + 4 * beat); // one per bar
    expect(secondBass.stop.mock.calls[0][0]).toBeCloseTo(start + 4 * beat + 2 * beat * 1.6 + 0.05); // two beats long

    // Sleigh bells: bright noise, louder on the beat than off it.
    expect(ctx.sources).toHaveLength(64);
    expect(ctx.filters.every((f) => f.type === 'highpass' && f.frequency.value === 7000)).toBe(true);
    expect(ctx.sources[1].start.mock.calls[0][0]).toBeCloseTo(start + beat);
    expect(ctx.sources[1].stop.mock.calls[0][0]).toBeCloseTo(start + beat + 0.13);
    expect(ctx.buffers[0]).toHaveLength(150);
    expect(ctx.buffers[0].some((x) => x < -0.5) && ctx.buffers[0].some((x) => x > 0.5)).toBe(true);
    expect(ctx.buffers[0].every((x) => x >= -1 && x <= 1)).toBe(true);
    // Every sound is wired through to the master volume.
    expect(first.connect).toHaveBeenCalledTimes(1);
    expect(ctx.gains[1].connect).toHaveBeenCalledWith(ctx.gains[0]);
    expect(ctx.filters.length).toBe(64);
    expect(ctx.sources[0].connect).toHaveBeenCalledWith(ctx.filters[0]);
  });

  it('plays at a gentle volume, with bells struck and fading out', () => {
    playJingleBells(() => {});
    const [ctx] = FakeAudioContext.instances;
    const [master, firstBell] = ctx.gains;
    expect(master.gain.value).toBe(0.35);
    expect(master.connect).toHaveBeenCalledWith(ctx.destination);
    expect(firstBell.gain.setValueAtTime).toHaveBeenCalledWith(0, 10.08);
    expect(firstBell.gain.linearRampToValueAtTime.mock.calls[0][0]).toBeCloseTo(0.5);
    expect(firstBell.gain.linearRampToValueAtTime.mock.calls[0][1]).toBeCloseTo(10.09);
    expect(firstBell.gain.exponentialRampToValueAtTime.mock.calls[0][0]).toBe(0.0001);
    expect(firstBell.gain.exponentialRampToValueAtTime.mock.calls[0][1]).toBeCloseTo(10.08 + (60 / 168) * 1.6);
    const overtone = ctx.gains[2];
    expect(overtone.gain.linearRampToValueAtTime.mock.calls[0][0]).toBeCloseTo(0.5 * 0.25);
    const jingleGains = ctx.gains.slice(-64);
    expect(jingleGains[0].gain.setValueAtTime.mock.calls[0][0]).toBe(0.14);
    expect(jingleGains[1].gain.setValueAtTime.mock.calls[0][0]).toBe(0.08);
    expect(jingleGains[2].gain.setValueAtTime.mock.calls[0][0]).toBe(0.14);
    expect(jingleGains[0].gain.exponentialRampToValueAtTime.mock.calls[0][1]).toBeCloseTo(10.08 + 0.12);
  });

  it('stops by itself after the tune, fades out and closes the audio', () => {
    const onEnd = vi.fn();
    playJingleBells(onEnd);
    const [ctx] = FakeAudioContext.instances;
    vi.advanceTimersByTime((TUNE_SECONDS + 1.2) * 1000 - 10);
    expect(onEnd).not.toHaveBeenCalled();
    vi.advanceTimersByTime(10);
    expect(onEnd).toHaveBeenCalledTimes(1);
    expect(ctx.gains[0].gain.setTargetAtTime).toHaveBeenCalledWith(0, 10, 0.05);
    expect(ctx.close).not.toHaveBeenCalled();
    vi.advanceTimersByTime(300);
    expect(ctx.close).toHaveBeenCalledTimes(1);
  });

  it('stops straight away when asked, only once', () => {
    const onEnd = vi.fn();
    const stop = playJingleBells(onEnd);
    stop();
    stop();
    expect(vi.getTimerCount()).toBe(1); // only the close after the fade remains
    vi.runAllTimers();
    expect(onEnd).toHaveBeenCalledTimes(1);
    expect(FakeAudioContext.instances[0].close).toHaveBeenCalledTimes(1);
  });

  it('uses the prefixed audio of older Safari', () => {
    vi.stubGlobal('AudioContext', undefined);
    vi.stubGlobal('webkitAudioContext', FakeAudioContext);
    playJingleBells(() => {});
    expect(FakeAudioContext.instances).toHaveLength(1);
  });

  it('ends at once, silently, in a browser without Web Audio', () => {
    vi.stubGlobal('AudioContext', undefined);
    const onEnd = vi.fn();
    const stop = playJingleBells(onEnd);
    expect(onEnd).toHaveBeenCalledTimes(1);
    stop();
    expect(onEnd).toHaveBeenCalledTimes(1);
    expect(FakeAudioContext.instances).toHaveLength(0);
  });
});
