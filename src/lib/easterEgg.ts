/**
 * The Jingle Bells easter egg: snow and music for persistent testers.
 *
 * Two ways in:
 *  - click the same locked door 7 times in a row ("some doors reward persistence")
 *  - the Konami code: ↑ ↑ ↓ ↓ ← → ← → B A
 *
 * The music is synthesised in the browser (Web Audio), so there are no audio
 * files and no recordings to license. Jingle Bells (James Lord Pierpont, 1857)
 * is in the public domain.
 */

export const KONAMI = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'];

/** Feeds key presses one by one; returns true when the last keys spell out the sequence. */
export function createSequenceMatcher(sequence: readonly string[]): (key: string) => boolean {
  // Compare the latest keys, so extra presses before the code (↑ ↑ ↑ ↓ ↓…) don't matter.
  let recent: string[] = [];
  return (key) => {
    recent = [...recent, key.length === 1 ? key.toLowerCase() : key].slice(-sequence.length);
    if (recent.length === sequence.length && recent.every((k, i) => k === sequence[i])) {
      recent = [];
      return true;
    }
    return false;
  };
}

/**
 * Counts clicks on the same target. Returns true on the `needed`th click in a
 * row on one target, with no more than `maxGapMs` between clicks.
 */
export function createClickCounter(needed = 7, maxGapMs = 2500): (target: number, now: number) => boolean {
  let last: { target: number; at: number; count: number } | null = null;
  return (target, now) => {
    const continues = last && last.target === target && now - last.at <= maxGapMs;
    last = { target, at: now, count: continues && last ? last.count + 1 : 1 };
    if (last.count >= needed) {
      last = null;
      return true;
    }
    return false;
  };
}

// ---------- Music ----------

const NOTE: Record<string, number> = { C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, G5: 783.99, G4: 392.0, C4: 261.63, F4: 349.23, D4: 293.66 };

/** Jingle Bells, the chorus twice: [note, length in beats]. */
const LINE_START: [string, number][] = [
  ['E5', 1], ['E5', 1], ['E5', 2],
  ['E5', 1], ['E5', 1], ['E5', 2],
  ['E5', 1], ['G5', 1], ['C5', 1.5], ['D5', 0.5],
  ['E5', 4],
  ['F5', 1], ['F5', 1], ['F5', 1.5], ['F5', 0.5],
  ['F5', 1], ['E5', 1], ['E5', 1], ['E5', 0.5], ['E5', 0.5],
];
export const MELODY: [string, number][] = [
  ...LINE_START,
  ['E5', 1], ['D5', 1], ['D5', 1], ['E5', 1],
  ['D5', 2], ['G5', 2],
  ...LINE_START,
  ['G5', 1], ['G5', 1], ['F5', 1], ['D5', 1],
  ['C5', 4],
];
/** One bass note per bar, under the melody. */
const BASS = ['C4', 'C4', 'C4', 'C4', 'F4', 'C4', 'D4', 'G4', 'C4', 'C4', 'C4', 'C4', 'F4', 'C4', 'G4', 'C4'];

const BEAT_SECONDS = 60 / 168;

/** How long the tune plays, in seconds. */
export const TUNE_SECONDS = MELODY.reduce((sum, [, beats]) => sum + beats, 0) * BEAT_SECONDS;

/** A soft bell: a sine with a quieter overtone, struck and fading out. */
function bell(ctx: AudioContext, out: AudioNode, freq: number, at: number, length: number, volume: number) {
  for (const [multiple, level] of [[1, 1], [2, 0.25], [3, 0.08]] as const) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.value = freq * multiple;
    gain.gain.setValueAtTime(0, at);
    gain.gain.linearRampToValueAtTime(volume * level, at + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, at + Math.max(length, 0.25) * 1.6);
    osc.connect(gain).connect(out);
    osc.start(at);
    osc.stop(at + Math.max(length, 0.25) * 1.6 + 0.05);
  }
}

/** A sleigh-bell shake: a very short burst of bright noise. */
function jingle(ctx: AudioContext, out: AudioNode, noise: AudioBuffer, at: number, volume: number) {
  const src = ctx.createBufferSource();
  src.buffer = noise;
  const filter = ctx.createBiquadFilter();
  filter.type = 'highpass';
  filter.frequency.value = 7000;
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(volume, at);
  gain.gain.exponentialRampToValueAtTime(0.0001, at + 0.12);
  src.connect(filter).connect(gain).connect(out);
  src.start(at);
  src.stop(at + 0.13);
}

/** Plays the tune once. Returns a function that stops it straight away. */
export function playJingleBells(onEnd: () => void): () => void {
  const AudioCtx = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) {
    onEnd();
    return () => {};
  }
  const ctx = new AudioCtx();
  const master = ctx.createGain();
  master.gain.value = 0.35;
  master.connect(ctx.destination);

  const noise = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 0.15), ctx.sampleRate);
  const data = noise.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;

  const start = ctx.currentTime + 0.08;
  let t = start;
  for (const [note, beats] of MELODY) {
    bell(ctx, master, NOTE[note], t, beats * BEAT_SECONDS, 0.5);
    t += beats * BEAT_SECONDS;
  }
  BASS.forEach((note, bar) => bell(ctx, master, NOTE[note] / 2, start + bar * 4 * BEAT_SECONDS, 2 * BEAT_SECONDS, 0.25));
  const totalBeats = Math.round(TUNE_SECONDS / BEAT_SECONDS);
  for (let beat = 0; beat < totalBeats; beat++) jingle(ctx, master, noise, start + beat * BEAT_SECONDS, beat % 2 ? 0.08 : 0.14);

  let stopped = false;
  const timer = window.setTimeout(() => stop(), (TUNE_SECONDS + 1.2) * 1000);
  function stop() {
    if (stopped) return;
    stopped = true;
    window.clearTimeout(timer);
    master.gain.setTargetAtTime(0, ctx.currentTime, 0.05);
    window.setTimeout(() => void ctx.close(), 300);
    onEnd();
  }
  return stop;
}
