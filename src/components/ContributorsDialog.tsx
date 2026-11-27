import { useEffect, useRef, useState } from 'react';
import { CONTRIBUTORS, STARS, shuffle, type Contributor } from '../data/contributors';
import { useI18n } from '../lib/i18n';

interface StarredContributor extends Contributor {
  star: string;
}

function mixUp(): StarredContributor[] {
  return shuffle(CONTRIBUTORS).map((person) => ({
    ...person,
    star: STARS[Math.floor(Math.random() * STARS.length)],
  }));
}

/**
 * "Who we are": the calendar's contributors. The parent gives it a new `key` on
 * every open, so each visit starts from a fresh random order.
 */
export function ContributorsDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { t } = useI18n();
  const ref = useRef<HTMLDialogElement>(null);
  const [people, setPeople] = useState<StarredContributor[]>(mixUp);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      className="dialog"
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
              {t.whoWeAreTitle}
            </h2>
            <button type="button" className="dialog__close" onClick={onClose} aria-label={t.close}>
              ×
            </button>
          </header>
          <p className="prose">{t.whoWeAreIntro}</p>
          <ul className="contributors">
            {people.map((person) => (
              <li key={person.name} className="contributor">
                <span className="contributor__star" aria-hidden="true">
                  {person.star}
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
          <button type="button" className="shuffle" onClick={() => setPeople(mixUp())}>
            <span aria-hidden="true">🔀</span> {t.mixUsUp}
          </button>
          <footer className="dialog__footer">{t.slogan}</footer>
        </article>
      )}
    </dialog>
  );
}
