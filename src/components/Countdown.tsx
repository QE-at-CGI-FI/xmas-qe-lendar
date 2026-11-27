import { NEW_YEAR_DOOR, nextUnlock } from '../lib/calendar';
import { useI18n } from '../lib/i18n';

const pad = (n: number) => String(n).padStart(2, '0');

function duration(ms: number, daysUnit: string) {
  const total = Math.max(0, Math.floor(ms / 1000));
  const days = Math.floor(total / 86400);
  const clock = `${pad(Math.floor((total % 86400) / 3600))}:${pad(Math.floor((total % 3600) / 60))}:${pad(total % 60)}`;
  return days > 0 ? `${days} ${daysUnit} ${clock}` : clock;
}

export function Countdown({ now }: { now: number }) {
  const { t } = useI18n();
  const next = nextUnlock(now);

  if (!next) {
    return <p className="countdown">{t.allOpen}</p>;
  }

  const what = next.door === 1 ? t.firstDoor : next.door === NEW_YEAR_DOOR ? t.barbqeDoor : t.door(next.door);
  const [before, after] = t.opensIn(what);

  return (
    <p className="countdown" aria-live="off">
      {before}
      <strong className="countdown__time">{duration(next.at - now, t.daysUnit)}</strong>
      {after}
    </p>
  );
}
