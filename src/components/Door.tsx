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

  const label = !unlocked
    ? t.doorLocked(door, date)
    : `${t.door(door)}, ${date}${isOpened ? t.openedSuffix : ''}${hasContent ? '' : t.comingSoonSuffix}`;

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
        </>
      ) : (
        <>
          {state === 'ready' && <Bow />}
          <span className="door__number">{door}</span>
          {isToday && unlocked && <span className="door__badge">{t.today}</span>}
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
