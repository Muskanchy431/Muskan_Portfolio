import { useEffect, useRef, useState, type RefObject } from 'react';
import { createPortal } from 'react-dom';
import type { DemoVideo } from '../data';

interface VideoDemoModalProps {
  video: DemoVideo;
  triggerRef: RefObject<HTMLButtonElement | null>;
  onClose: () => void;
}

export function VideoDemoModal({ video, triggerRef, onClose }: VideoDemoModalProps) {
  const modalRef = useRef<HTMLElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [hasError, setHasError] = useState(false);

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
        'a[href], button:not([disabled]), video[controls], [tabindex]:not([tabindex="-1"])'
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
      videoRef.current?.pause();
      triggerRef.current?.focus();
    };
  }, [onClose, triggerRef]);

  return createPortal(
    <div
      className="video-demo-modal"
      role="presentation"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        ref={modalRef}
        className="video-demo-modal__content"
        role="dialog"
        aria-modal="true"
        aria-labelledby="video-demo-title"
      >
        <div className="video-demo-modal__topbar">
          <div className="video-demo-modal__details">
            <h2 id="video-demo-title" className="video-demo-modal__title">
              {video.title}
            </h2>
            <span className="video-demo-modal__duration mono">
              {video.duration} · Narrated · Audio On
            </span>
          </div>
          <div className="video-demo-modal__actions">
            <a
              className="video-demo-modal__live-link"
              href={video.liveUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              Open live app ↗
            </a>
            <button
              ref={closeButtonRef}
              className="video-demo-modal__close"
              type="button"
              aria-label="Close video demo"
              onClick={onClose}
            >
              ✕
            </button>
          </div>
        </div>

        <div className="video-demo-modal__player">
          {hasError ? (
            <div className="video-demo-modal__error" role="alert">
              <strong>Video unavailable</strong>
              <span>The walkthrough could not be loaded. Please try again later.</span>
            </div>
          ) : (
            <video
              ref={videoRef}
              src={video.src}
              controls
              autoPlay
              playsInline
              preload="metadata"
              className="video-demo-modal__video"
              aria-label={`${video.title} video`}
              onError={() => setHasError(true)}
            />
          )}
        </div>
      </section>
    </div>,
    document.body
  );
}
