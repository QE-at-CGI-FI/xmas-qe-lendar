import { useEffect, useRef, useState } from 'react';
import { ADVENT_ORDER, NEW_YEAR_DOOR, SEASON_YEAR, isUnlocked, todaysDoor, unlockedDoors } from './lib/calendar';
import { releasedDoors, type ContentMap } from './lib/content';
import { useNow, useOpenedDoors } from './lib/hooks';
import { Countdown } from './components/Countdown';
import { Door } from './components/Door';
import { DoorDialog } from './components/DoorDialog';
import cgiLogo from '../CGI_logo.png';

const JUST_UNLOCKED_MS = 6000;

export default function App() {
  const now = useNow();
  const [opened, markOpened] = useOpenedDoors();
  const [contents, setContents] = useState<ContentMap>(releasedDoors);
  const [showingDrafts, setShowingDrafts] = useState(false);
  const [openDoor, setOpenDoor] = useState<number | null>(null);
  const [justUnlocked, setJustUnlocked] = useState<Set<number>>(new Set());

  // Local preview of unreleased drafts: `npm run dev`, then add ?drafts to the URL.
  useEffect(() => {
    if (import.meta.env.DEV && new URLSearchParams(window.location.search).has('drafts')) {
      import('./lib/drafts').then(({ draftDoors }) => {
        setContents({ ...releasedDoors, ...draftDoors });
        setShowingDrafts(true);
      });
    }
  }, []);

  // Celebrate doors that unlock while the page is open (e.g. at midnight).
  const unlockedCount = unlockedDoors(now).length;
  const previousCount = useRef(unlockedCount);
  useEffect(() => {
    const before = previousCount.current;
    previousCount.current = unlockedCount;
    if (unlockedCount <= before) return;
    const fresh = Array.from({ length: unlockedCount - before }, (_, i) => before + i + 1);
    setJustUnlocked(new Set(fresh));
    const id = window.setTimeout(() => setJustUnlocked(new Set()), JUST_UNLOCKED_MS);
    return () => window.clearTimeout(id);
  }, [unlockedCount]);

  const today = todaysDoor(now);

  const doorProps = (door: number) => ({
    door,
    unlocked: isUnlocked(door, now),
    hasContent: Boolean(contents[door]),
    tag: contents[door]?.tag,
    isToday: door === today,
    isOpened: opened.has(door),
    justUnlocked: justUnlocked.has(door),
    onOpen: () => {
      setOpenDoor(door);
      if (contents[door]) markOpened(door);
    },
  });

  return (
    <div className="page">
      {showingDrafts && (
        <div className="draft-banner" role="status">
          Local preview: showing unreleased drafts from <code>upcoming/</code>
        </div>
      )}

      <header className="hero">
        <div className="hero__title">
          <p className="eyebrow">
            <span className="logo">
              <img src={cgiLogo} alt="CGI" width="1280" height="600" />
            </span>
            Quality Engineering Finland presents
          </p>
          <h1>
            Xmas QE-lendar <span className="year">{SEASON_YEAR}</span>
          </h1>
          <p className="slogan">Fully automated, deeply human</p>
        </div>
        <div className="hero__side">
          <Countdown now={now} />
          <p className="intro">
            24 days of insights, inspiration and software intelligence from our AI Application Testing team and the
            CGI quality engineering community in Finland. A new door opens every midnight, Finnish time.
          </p>
        </div>
      </header>

      <main className="board">
        <section aria-label="Advent doors, 1 to 24 December" className="grid">
          {ADVENT_ORDER.map((door) => (
            <Door key={door} {...doorProps(door)} />
          ))}
        </section>

        <section aria-label="New year door, 1 January" className="finale">
          <div className="interlude">
            <p className="interlude__line" aria-hidden="true">
              <span>Christmas</span>
              <span className="dots">&middot; &middot; &middot; &middot; &middot;</span>
              <span>New Year</span>
            </p>
            <p className="interlude__text">After Christmas, wait for it&hellip; bar-b-QE for the new year!</p>
            <ul className="legend" aria-label="Door colours">
              <li>
                <span className="swatch swatch--today" /> Today
              </li>
              <li>
                <span className="swatch swatch--ready" /> Ready to open
              </li>
              <li>
                <span className="swatch swatch--opened" /> Opened by you
              </li>
              <li>
                <span className="swatch swatch--locked" /> Not yet
              </li>
            </ul>
          </div>
          <Door {...doorProps(NEW_YEAR_DOOR)} />
        </section>
      </main>

      <footer className="footer">
        <p>
          Made with care by CGI Quality Engineering Finland &middot; <em>Fully automated, deeply human</em>
        </p>
      </footer>

      <DoorDialog
        door={openDoor}
        content={openDoor ? contents[openDoor] : undefined}
        onClose={() => setOpenDoor(null)}
      />
    </div>
  );
}
