import { useEffect, useRef } from 'react';
import { NEW_YEAR_DOOR, doorDateLabel } from '../lib/calendar';
import { TAGS, type DoorContent } from '../lib/content';

interface DoorDialogProps {
  door: number | null;
  content?: DoorContent;
  onClose: () => void;
}

export function DoorDialog({ door, content, onClose }: DoorDialogProps) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (door !== null && !dialog.open) dialog.showModal();
    if (door === null && dialog.open) dialog.close();
  }, [door]);

  const tag = content?.tag ? TAGS[content.tag] : undefined;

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
              {door === NEW_YEAR_DOOR ? 'New year door' : `Door ${door}`} &middot; {doorDateLabel(door)}
              {tag && (
                <span className="chip">
                  <span aria-hidden="true">{tag.icon}</span> {tag.label}
                </span>
              )}
              {content?.draft && <span className="chip chip--draft">Draft</span>}
            </p>
            <button type="button" className="dialog__close" onClick={onClose} aria-label="Close">
              ×
            </button>
          </header>

          {content ? (
            <>
              <h2 id="dialog-title">{content.title}</h2>
              {/* Content is authored by the team in this repo, so it is trusted. */}
              <div className="prose" dangerouslySetInnerHTML={{ __html: content.html }} />
            </>
          ) : (
            <>
              <h2 id="dialog-title">The elves are still wrapping this one</h2>
              <p className="prose">This door is open, but its content isn't here yet. Check back in a little while! 🎁</p>
            </>
          )}

          <footer className="dialog__footer">Fully automated, deeply human</footer>
        </article>
      )}
    </dialog>
  );
}
