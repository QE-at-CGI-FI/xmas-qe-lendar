import { useCallback, useEffect, useRef, useState } from 'react';
import { KONAMI, createClickCounter, createSequenceMatcher, playJingleBells } from '../lib/easterEgg';
import { useI18n } from '../lib/i18n';

const FLAKES = 60;

/** Random but stable snowflakes: position, size, speed, drift. */
function makeFlakes() {
  return Array.from({ length: FLAKES }, () => ({
    left: Math.random() * 100,
    size: 0.6 + Math.random() * 1.1,
    duration: 6 + Math.random() * 7,
    delay: -Math.random() * 10,
    drift: (Math.random() - 0.5) * 80,
    opacity: 0.5 + Math.random() * 0.5,
  }));
}

/**
 * The easter egg's state. `onLockedClick` is given to every door; the Konami
 * code is listened for on the whole page.
 */
export function useJingleEgg() {
  const [playing, setPlaying] = useState(false);
  const stopRef = useRef<(() => void) | null>(null);
  const counter = useRef(createClickCounter());

  const start = useCallback(() => {
    if (stopRef.current) return;
    setPlaying(true);
    stopRef.current = playJingleBells(() => {
      stopRef.current = null;
      setPlaying(false);
    });
  }, []);

  const stop = useCallback(() => stopRef.current?.(), []);

  const onLockedClick = useCallback(
    (door: number) => {
      if (counter.current(door, Date.now())) start();
    },
    [start],
  );

  useEffect(() => {
    const matches = createSequenceMatcher(KONAMI);
    const onKey = (e: KeyboardEvent) => {
      if (matches(e.key)) start();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      stopRef.current?.();
    };
  }, [start]);

  return { playing, stop, onLockedClick };
}

/** Falling snow and a small "now playing" notice with a stop button. */
export function JingleEgg({ playing, onStop }: { playing: boolean; onStop: () => void }) {
  const { t } = useI18n();
  const [flakes] = useState(makeFlakes);
  if (!playing) return null;
  return (
    <>
      <div className="snow" aria-hidden="true">
        {flakes.map((f, i) => (
          <span
            key={i}
            className="snow__flake"
            style={{
              left: `${f.left}%`,
              fontSize: `${f.size}rem`,
              opacity: f.opacity,
              animationDuration: `${f.duration}s`,
              animationDelay: `${f.delay}s`,
              ['--drift' as string]: `${f.drift}px`,
            }}
          >
            ❄
          </span>
        ))}
      </div>
      <div className="jingle-toast" role="status">
        <span aria-hidden="true">🎵</span> {t.eggPlaying}
        <button type="button" className="jingle-toast__stop" onClick={onStop}>
          {t.eggStop}
        </button>
      </div>
    </>
  );
}
