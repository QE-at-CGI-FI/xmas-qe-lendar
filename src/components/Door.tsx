import { useState } from 'react';
import { NEW_YEAR_DOOR, doorDateLabel } from '../lib/calendar';
import { TAGS, type Tag } from '../lib/content';

interface DoorProps {
  door: number;
  unlocked: boolean;
  hasContent: boolean;
  tag?: Tag;
  isToday: boolean;
  isOpened: boolean;
  justUnlocked: boolean;
  onOpen: () => void;
}

export function Door({ door, unlocked, hasContent, tag, isToday, isOpened, justUnlocked, onOpen }: DoorProps) {
  const [wiggle, setWiggle] = useState(false);
  const isNewYear = door === NEW_YEAR_DOOR;
  const date = doorDateLabel(door);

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
    ? `Door ${door}, opens ${date} at midnight Finnish time`
    : `Door ${door}, ${date}${isOpened ? ', opened' : ''}${hasContent ? '' : ', coming soon'}`;

  const handleClick = () => {
    if (unlocked) {
      onOpen();
    } else {
      setWiggle(true);
      window.setTimeout(() => setWiggle(false), 500);
    }
  };

  return (
    <button
      type="button"
      className={classes}
      aria-label={label}
      aria-disabled={!unlocked}
      title={unlocked ? undefined : `Opens ${date} at 00:00 Finnish time`}
      onClick={handleClick}
    >
      {isNewYear ? (
        <>
          <span className="door__kicker">{date}</span>
          <span className="door__number">bar-b-QE</span>
          <span className="door__hint">{unlocked ? 'Happy New Year! Open me' : 'The final door, after the wait'}</span>
        </>
      ) : (
        <>
          <span className="door__number">{door}</span>
          {isToday && unlocked && <span className="door__badge">Today</span>}
        </>
      )}
      <span className="door__icon" aria-hidden="true">
        {!unlocked ? '🔒' : isOpened && tag ? TAGS[tag].icon : isOpened ? '✓' : '🎁'}
      </span>
    </button>
  );
}
