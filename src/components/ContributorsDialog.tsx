import { useEffect, useRef, useState } from 'react';
import { SEASON_YEAR } from '../lib/calendar';
import { CONTRIBUTORS, shuffle } from '../data/contributors';
import { useI18n } from '../lib/i18n';

/**
 * "Who we are": the calendar's contributors. The parent gives it a new `key` on
 * every open, so each visit starts from a fresh random order.
 */
export function ContributorsDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { t } = useI18n();
  const ref = useRef<HTMLDialogElement>(null);
  // Neither by title nor alphabetical: a fresh random order on every open.
  const [people] = useState(() => shuffle(CONTRIBUTORS));

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      className="dialog dialog--wide"
      aria-labelledby="contributors-title"
      onClose={onClose}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      {open && (
        <article className="dialog__card">
          <header className="dialog__header">
            <h2 id="contributors-title" className="dialog__title-only">
              {t.buildersTitle} {SEASON_YEAR}
            </h2>
            <button type="button" className="dialog__close" onClick={onClose} aria-label={t.close}>
              ×
            </button>
          </header>
          <ul className="contributors">
            {people.map((person) => (
              <li key={person.name} className="contributor">
                <span className="contributor__star" aria-hidden="true">
                  ✨
                </span>
                <span>
                  <span className="contributor__name">{person.name}</span>
                  <span className="contributor__title" lang="en">
                    {person.title}
                  </span>
                </span>
              </li>
            ))}
          </ul>
          <footer className="dialog__footer">{t.slogan}</footer>
        </article>
      )}
    </dialog>
  );
}
