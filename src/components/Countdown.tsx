import { NEW_YEAR_DOOR, nextUnlock } from '../lib/calendar';

const pad = (n: number) => String(n).padStart(2, '0');

function duration(ms: number) {
  const total = Math.max(0, Math.floor(ms / 1000));
  const days = Math.floor(total / 86400);
  const clock = `${pad(Math.floor((total % 86400) / 3600))}:${pad(Math.floor((total % 3600) / 60))}:${pad(total % 60)}`;
  return days > 0 ? `${days} d ${clock}` : clock;
}

export function Countdown({ now }: { now: number }) {
  const next = nextUnlock(now);

  if (!next) {
    return <p className="countdown">All doors are open. Thank you for counting down with us, and happy new year!</p>;
  }

  const what =
    next.door === 1 ? 'The first door' : next.door === NEW_YEAR_DOOR ? 'The bar-b-QE door' : `Door ${next.door}`;

  return (
    <p className="countdown" aria-live="off">
      {what} opens in <strong className="countdown__time">{duration(next.at - now)}</strong>
    </p>
  );
}
