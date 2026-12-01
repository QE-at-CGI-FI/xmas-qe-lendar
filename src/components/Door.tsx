import { useState } from 'react';
import { NEW_YEAR_DOOR } from '../lib/calendar';
import { doorDate, useI18n } from '../lib/i18n';
import { Bow } from './Bow';

interface DoorProps {
  door: number;
  unlocked: boolean;
  hasContent: boolean;
  isToday: boolean;
  isOpened: boolean;
  justUnlocked: boolean;
  onOpen: () => void;
  /** Clicks on a locked door; seven in a row start the easter egg. */
  onLockedClick?: () => void;
}

export function Door({ door, unlocked, hasContent, isToday, isOpened, justUnlocked, onOpen, onLockedClick }: DoorProps) {
  const { t, lang } = useI18n();
  const [wiggle, setWiggle] = useState(false);
  const isNewYear = door === NEW_YEAR_DOOR;
  const date = doorDate(door, lang);

  const state = !unlocked ? 'locked' : isOpened ? 'opened' : 'ready';
  const classes = [
    'door',
    `door--${state}`,
    isNewYear && 'door--new-year',
    isToday && 'door--today',
    justUnlocked && 'door--just-unlocked',
    wiggle && 'door--wiggle',
  ]
    .filter(Boolean)
    .join(' ');

  // The accessible name must contain the visible text (WCAG 2.5.3 Label in Name),
  // so voice control users can say what they see: "Today", "bar-b-QE".
  const status = unlocked ? `${isOpened ? t.openedSuffix : ''}${hasContent ? '' : t.comingSoonSuffix}` : '';
  // The new year door is named by its visible text; its status is added as hidden text.
  const label = isNewYear
    ? undefined
    : !unlocked
      ? t.doorLocked(door, date)
      : `${t.door(door)}${isToday ? `, ${t.today}` : ''}, ${date}${status}`;

  const handleClick = () => {
    if (unlocked) {
      onOpen();
    } else {
      setWiggle(true);
      window.setTimeout(() => setWiggle(false), 500);
      onLockedClick?.();
    }
  };

  return (
    <button
      type="button"
      className={classes}
      aria-label={label}
      aria-disabled={!unlocked}
      title={unlocked ? undefined : t.lockedTooltip(date)}
      onClick={handleClick}
    >
      {isNewYear ? (
        <>
          <span className="door__kicker">{date}</span>
          <span className="door__number" lang="en">
            bar-b-QE
          </span>
          <span className="door__hint">{unlocked ? t.newYearOpen : t.newYearWait}</span>
          {status && <span className="sr-only">{status}</span>}
        </>
      ) : (
        <>
          {state === 'ready' && <Bow />}
          <span className="door__number">{door}</span>
          {/* The space keeps the visible text "12 Today", not "12Today", for Label in Name. */}
          {isToday && unlocked && <> <span className="door__badge">{t.today}</span></>}
        </>
      )}
      {!unlocked && (
        <span className="door__icon" aria-hidden="true">
          🔒
        </span>
      )}
    </button>
  );
}
