import { useEffect, useRef, type RefObject } from 'react';
import { createPortal } from 'react-dom';
import type { CertItem } from '../data';

interface CehCredentialModalProps {
  credential: CertItem & { pdfUrl: string; badgeUrl: string };
  triggerRef: RefObject<HTMLButtonElement | null>;
  onClose: () => void;
}

export function CehCredentialModal({
  credential,
  triggerRef,
  onClose,
}: CehCredentialModalProps) {
  const modalRef = useRef<HTMLElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeButtonRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
        return;
      }

      if (event.key !== 'Tab') return;
      const focusable = modalRef.current?.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), iframe, [tabindex]:not([tabindex="-1"])'
      );
      if (!focusable?.length) {
        event.preventDefault();
        return;
      }

      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = previousOverflow;
      triggerRef.current?.focus();
    };
  }, [onClose, triggerRef]);

  return createPortal(
    <div
      className="ceh-credential-modal"
      role="presentation"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        ref={modalRef}
        className="ceh-credential-modal__content"
        role="dialog"
        aria-modal="true"
        aria-labelledby="ceh-credential-title"
      >
        <header className="ceh-credential-modal__header">
          <div className="ceh-credential-modal__heading">
            <h2 id="ceh-credential-title">
              {credential.title} — EC-Council
            </h2>
            <p>{credential.issuer}</p>
          </div>
          <div className="ceh-credential-modal__actions">
            <a href={credential.pdfUrl} target="_blank" rel="noopener noreferrer">
              Open Certificate PDF ↗
            </a>
            <a href={credential.badgeUrl} target="_blank" rel="noopener noreferrer">
              Open Badge ↗
            </a>
            <button
              ref={closeButtonRef}
              type="button"
              className="video-demo-modal__close"
              aria-label="Close CEH credential"
              onClick={onClose}
            >
              ✕
            </button>
          </div>
        </header>

        <div className="ceh-credential-modal__panels">
          <section className="ceh-credential-modal__panel">
            <h3>Official Digital Badge</h3>
            <div className="ceh-credential-modal__badge-frame">
              <img src={credential.badgeUrl} alt="EC-Council Certified Ethical Hacker badge" />
            </div>
          </section>
          <section className="ceh-credential-modal__panel">
            <h3>Certificate</h3>
            <iframe
              src={credential.pdfUrl}
              title="Certified Ethical Hacker certificate PDF"
              className="ceh-credential-modal__pdf"
            />
            <a
              className="ceh-credential-modal__pdf-fallback"
              href={credential.pdfUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              Open Full Certificate PDF ↗
            </a>
          </section>
        </div>
      </section>
    </div>,
    document.body
  );
}
