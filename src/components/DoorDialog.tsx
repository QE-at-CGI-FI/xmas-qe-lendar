import { useEffect, useRef } from 'react';
import { NEW_YEAR_DOOR } from '../lib/calendar';
import type { DoorContent } from '../lib/content';
import { doorDate, MESSAGES, useI18n } from '../lib/i18n';

interface DoorDialogProps {
  door: number | null;
  content?: DoorContent;
  onClose: () => void;
}

export function DoorDialog({ door, content, onClose }: DoorDialogProps) {
  const { t, lang } = useI18n();
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (door !== null && !dialog.open) dialog.showModal();
    if (door === null && dialog.open) dialog.close();
  }, [door]);

  // Shown when the door has no translation in the viewer's language.
  const otherLanguage = content && content.lang !== lang ? content.lang : null;

  return (
    <dialog
      ref={ref}
      className="dialog"
      aria-labelledby="dialog-title"
      onClose={onClose}
      onClick={(e) => {
        // Clicking the dimmed backdrop closes the door.
        if (e.target === e.currentTarget) onClose();
      }}
    >
      {door !== null && (
        <article className="dialog__card">
          <header className="dialog__header">
            <p className="dialog__meta">
              {door === NEW_YEAR_DOOR ? t.newYearDoor : t.door(door)} &middot; {doorDate(door, lang)}
              {content?.draft && <span className="chip chip--draft">{t.draft}</span>}
            </p>
            <button type="button" className="dialog__close" onClick={onClose} aria-label={t.close}>
              ×
            </button>
          </header>

          {content ? (
            <>
              {otherLanguage && <p className="dialog__notice">{t.onlyAvailable(t.inLanguage[otherLanguage])}</p>}
              <div lang={MESSAGES[content.lang].htmlLang}>
                <h2 id="dialog-title">{content.title}</h2>
                {/* Content is authored by the team in this repo, so it is trusted. */}
                <div className="prose" dangerouslySetInnerHTML={{ __html: content.html }} />
              </div>
            </>
          ) : (
            <>
              <h2 id="dialog-title">{t.wrappingTitle}</h2>
              <p className="prose">{t.wrappingBody} 🎁</p>
            </>
          )}

          <footer className="dialog__footer">{t.slogan}</footer>
        </article>
      )}
    </dialog>
  );
}
