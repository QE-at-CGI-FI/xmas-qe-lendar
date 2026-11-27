import { useEffect, useRef, useState } from 'react';
import { ADVENT_ORDER, NEW_YEAR_DOOR, SEASON_YEAR, isUnlocked, todaysDoor, unlockedDoors } from './lib/calendar';
import { pickVersion, releasedDoors, type ContentMap } from './lib/content';
import { useNow, useOpenedDoors } from './lib/hooks';
import { I18nContext, useLangState } from './lib/i18n';
import { Countdown } from './components/Countdown';
import { Door } from './components/Door';
import { DoorDialog } from './components/DoorDialog';
import { LanguageSwitcher } from './components/LanguageSwitcher';
import { GoldDefs } from './components/Bow';
import { ContributorsDialog } from './components/ContributorsDialog';
import cgiLogo from '../CGI_logo.png';

const JUST_UNLOCKED_MS = 6000;

export default function App() {
  const i18n = useLangState();
  const { t, lang } = i18n;
  const now = useNow();
  const [opened, markOpened] = useOpenedDoors();
  const [contents, setContents] = useState<ContentMap>(releasedDoors);
  const [showingDrafts, setShowingDrafts] = useState(false);
  const [openDoor, setOpenDoor] = useState<number | null>(null);
  const [showContributors, setShowContributors] = useState(false);
  const [contributorsKey, setContributorsKey] = useState(0);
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
    isToday: door === today,
    isOpened: opened.has(door),
    justUnlocked: justUnlocked.has(door),
    onOpen: () => {
      setOpenDoor(door);
      if (contents[door]) markOpened(door);
    },
  });

  return (
    <I18nContext.Provider value={i18n}>
      <div className="page">
        <GoldDefs />
        {showingDrafts && (
          <div className="draft-banner" role="status" lang="en">
            Local preview: showing unreleased drafts from <code>upcoming/</code>
          </div>
        )}

        <header className="hero">
          <p className="eyebrow">
            <span className="logo">
              <img src={cgiLogo} alt="CGI" width="1280" height="600" />
            </span>
            {t.eyebrow}
          </p>
          <div className="hero__langs">
            <span className="hero__langs-note">{t.languages}</span>
            <LanguageSwitcher />
          </div>
          <div className="hero__title">
            <h1 lang="en">
              Xmas QE-lendar <span className="year">{SEASON_YEAR}</span>
            </h1>
            <p className="slogan">{t.slogan}</p>
          </div>
          <div className="hero__side">
            <Countdown now={now} />
            <p className="intro">{t.intro}</p>
          </div>
        </header>

        <main className="board">
          <section aria-label={t.adventDoors} className="grid">
            {ADVENT_ORDER.map((door) => (
              <Door key={door} {...doorProps(door)} />
            ))}
          </section>

          <section aria-label={t.newYearSection} className="finale">
            <div className="interlude">
              <p className="interlude__line" aria-hidden="true">
                <span>{t.christmas}</span>
                <span className="dots">&middot; &middot; &middot; &middot; &middot;</span>
                <span>{t.newYear}</span>
              </p>
              <p className="interlude__text">{t.afterChristmas}</p>
              <ul className="legend" aria-label={t.legendLabel}>
                <li>
                  <span className="swatch swatch--today" /> {t.today}
                </li>
                <li>
                  <span className="swatch swatch--ready" /> {t.readyToOpen}
                </li>
                <li>
                  <span className="swatch swatch--opened" /> {t.openedByYou}
                </li>
                <li>
                  <span className="swatch swatch--locked" /> {t.notYet}
                </li>
              </ul>
              <button type="button" className="who-link" onClick={() => {
                  setContributorsKey((k) => k + 1);
                  setShowContributors(true);
                }}>
                <span aria-hidden="true">✨</span> {t.whoWeAre}
              </button>
            </div>
            <Door {...doorProps(NEW_YEAR_DOOR)} />
          </section>
        </main>

        <footer className="footer">
          <p>
            {t.footer} &middot; <em>{t.slogan}</em>
          </p>
        </footer>

        <DoorDialog
          door={openDoor}
          content={openDoor ? pickVersion(contents[openDoor], lang) : undefined}
          onClose={() => setOpenDoor(null)}
        />

        <ContributorsDialog key={contributorsKey} open={showContributors} onClose={() => setShowContributors(false)} />
      </div>
    </I18nContext.Provider>
  );
}
