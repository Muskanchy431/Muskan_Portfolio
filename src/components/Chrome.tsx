import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { PERSON } from '../data';
import { director, SCENES } from '../engine/director';
import { frameLoader } from '../engine/frames';
import { useDirector } from '../engine/hooks';

interface MagneticButtonProps {
  children: string;
  href?: string;
  download?: boolean;
  target?: string;
  rel?: string;
  variant?: 'red' | 'outline';
  cursorLabel?: string;
  onClick?: (e: React.MouseEvent<HTMLElement>) => void;
  className?: string;
}

export function MagneticButton({
  children,
  href,
  download,
  target,
  rel,
  variant = 'red',
  cursorLabel = 'Go',
  onClick,
  className = '',
}: MagneticButtonProps) {
  const btnRef = useRef<HTMLElement>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    const el = btnRef.current;
    if (!el) return;
    const qx = gsap.quickTo(el, 'x', { duration: 0.65, ease: 'elastic.out(1, 0.4)' });
    const qy = gsap.quickTo(el, 'y', { duration: 0.65, ease: 'elastic.out(1, 0.4)' });

    const onMove = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      const dx = (e.clientX - (r.left + r.width / 2)) * 0.35;
      const dy = (e.clientY - (r.top + r.height / 2)) * 0.35;
      qx(dx);
      qy(dy);
    };
    const onLeave = () => {
      qx(0);
      qy(0);
    };
    el.addEventListener('pointermove', onMove);
    el.addEventListener('pointerleave', onLeave);
    return () => {
      el.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointerleave', onLeave);
    };
  }, []);

  const content = (
    <>
      <span className="mag-btn__fill" aria-hidden="true" />
      <span className="mag-btn__viewport">
        <span className="mag-btn__roll">
          <span>{children}</span>
          {mounted && <span aria-hidden="true">{children}</span>}
        </span>
      </span>
    </>
  );

  if (href) {
    return (
      <a
        ref={btnRef as React.RefObject<HTMLAnchorElement>}
        href={href}
        download={download}
        target={target}
        rel={rel}
        aria-label={children}
        data-cursor={cursorLabel}
        onClick={onClick}
        className={`mag-btn mag-btn--${variant} ${className}`}
      >
        {content}
      </a>
    );
  }

  return (
    <button
      ref={btnRef as React.RefObject<HTMLButtonElement>}
      type="button"
      aria-label={children}
      data-cursor={cursorLabel}
      onClick={onClick}
      className={`mag-btn mag-btn--${variant} ${className}`}
    >
      {content}
    </button>
  );
}

interface PreloaderProps {
  onComplete: () => void;
}

export function Preloader({ onComplete }: PreloaderProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const topRef = useRef<HTMLDivElement>(null);
  const botRef = useRef<HTMLDivElement>(null);
  const countRef = useRef<HTMLDivElement>(null);
  const topLineRef = useRef<HTMLDivElement>(null);
  const botLineRef = useRef<HTMLDivElement>(null);
  const doneRef = useRef(false);

  useEffect(() => {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const numObj = { val: 0 };
    let targetPct = 0;

    const finishImmediately = () => {
      if (doneRef.current) return;
      doneRef.current = true;
      if (rootRef.current) {
        rootRef.current.style.display = 'none';
        rootRef.current.setAttribute('inert', '');
      }
      director.start();
      (window as unknown as { __portfolioIntroDone?: boolean }).__portfolioIntroDone = true;
      window.dispatchEvent(new CustomEvent('portfolio:intro'));
      onComplete();
    };

    if (reduceMotion) {
      void frameLoader.init().then(() => frameLoader.waitForQuarter());
      finishImmediately();
      return;
    }

    const updateText = () => {
      if (countRef.current) {
        const n = Math.min(100, Math.round(numObj.val));
        countRef.current.textContent = String(n).padStart(3, '0');
      }
    };

    const unsub = frameLoader.subscribe((loaded) => {
      const targetFrames = Math.max(1, frameLoader.getPriorityTarget());
      targetPct = Math.min(100, (loaded / targetFrames) * 100);
      gsap.to(numObj, {
        val: targetPct,
        duration: 0.16,
        ease: 'power2.out',
        onUpdate: updateText,
      });
    });

    let cancelled = false;
    frameLoader
      .init()
      .then(() => frameLoader.waitForQuarter())
      .then(() => {
        if (cancelled || doneRef.current) return;
        doneRef.current = true;
        unsub();
        gsap.killTweensOf(numObj);
        gsap.to(numObj, {
          val: 100,
          duration: 0.16,
          ease: 'power2.out',
          onUpdate: updateText,
          onComplete: () => {
            if (cancelled) return;
            if (rootRef.current) rootRef.current.style.pointerEvents = 'none';
            const tl = gsap.timeline({
              onComplete: () => {
                if (rootRef.current) {
                  rootRef.current.style.display = 'none';
                  rootRef.current.setAttribute('inert', '');
                }
                director.start();
                onComplete();
              },
            });
            tl.to([topLineRef.current, botLineRef.current, countRef.current], {
              y: -24,
              opacity: 0,
              duration: 0.18,
              stagger: 0.02,
              ease: 'power3.in',
            }).to(
              topRef.current,
              {
                yPercent: -100,
                duration: 0.55,
                ease: 'expo.inOut',
                onStart: () => {
                  (window as unknown as { __portfolioIntroDone?: boolean }).__portfolioIntroDone = true;
                  window.dispatchEvent(new CustomEvent('portfolio:intro'));
                },
              },
              '-=0.04'
            ).to(
              botRef.current,
              {
                yPercent: 100,
                duration: 0.55,
                ease: 'expo.inOut',
              },
              '<'
            );
          },
        });
      })
      .catch(() => {
        if (!cancelled) finishImmediately();
      });

    return () => {
      cancelled = true;
      unsub();
    };
  }, [onComplete]);

  return (
    <div ref={rootRef} className="preloader" aria-hidden="true" role="presentation">
      <div ref={topRef} className="preloader__half preloader__half--top" />
      <div ref={botRef} className="preloader__half preloader__half--bot" />
      <div className="preloader__center">
        <div ref={topLineRef} className="mono preloader__meta">
          {PERSON.fullName} — {PERSON.year}
        </div>
        <div ref={countRef} className="preloader__count" aria-hidden="true">
          {' '}
        </div>
        <div ref={botLineRef} className="mono preloader__meta">
          Data &amp; Business Analytics Portfolio
        </div>
      </div>
    </div>
  );
}

export function Hud() {
  const hudRef = useRef<HTMLElement>(null);
  const pillRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const pctRef = useRef<HTMLSpanElement>(null);
  const railFillRef = useRef<HTMLSpanElement>(null);
  const prevStateRef = useRef({ activeIdx: -1, pct: -1, contactLight: false });

  useDirector((state) => {
    const isContactLight =
      state.activeId === 'contact' && (!state.inTransition || state.transT > 0.6);
    const prev = prevStateRef.current;

    if (isContactLight !== prev.contactLight) {
      prev.contactLight = isContactLight;
      hudRef.current?.classList.toggle('hud--on-red', isContactLight);
    }

    if (state.activeIdx !== prev.activeIdx) {
      if (prev.activeIdx >= 0) {
        pillRefs.current[prev.activeIdx]?.classList.remove('is-active');
      }
      pillRefs.current[state.activeIdx]?.classList.add('is-active');
      prev.activeIdx = state.activeIdx;
    }

    const totalPct = Math.round(state.totalProgress * 100);
    if (totalPct !== prev.pct) {
      prev.pct = totalPct;
      if (pctRef.current) {
        pctRef.current.textContent = `${String(totalPct).padStart(2, '0')}%`;
      }
    }
    if (railFillRef.current) {
      railFillRef.current.style.transform = `scaleY(${state.totalProgress.toFixed(4)})`;
    }
  });

  return (
    <header ref={hudRef} className="hud">
      <button
        type="button"
        className="hud__logo"
        aria-label={`${PERSON.firstName} — Back to top`}
        data-cursor="Top"
        onClick={() => director.scrollToScene('hero')}
      >
        <span className="hud__logo-name">{PERSON.firstName}</span>
        <span className="hud__logo-dot" aria-hidden="true" />
      </button>

      <nav className="hud__nav" aria-label="Section navigation">
        {SCENES.map((s, i) => (
          <button
            key={s.id}
            ref={(el) => {
              pillRefs.current[i] = el;
            }}
            type="button"
            className={`hud__pill ${i === 0 ? 'is-active' : ''}`}
            data-cursor="Go"
            onClick={() => director.scrollToScene(s.id)}
          >
            {s.label}
          </button>
        ))}
      </nav>

      <div className="hud__progress" aria-hidden="true">
        <span ref={pctRef} className="mono hud__pct" aria-hidden="true" />
        <span className="hud__rail">
          <span ref={railFillRef} className="hud__rail-fill" />
        </span>
      </div>
    </header>
  );
}

export function Cursor() {
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (window.matchMedia('(hover: none)').matches || window.innerWidth < 820) {
      return;
    }

    let mx = -100;
    let my = -100;
    let rx = -100;
    let ry = -100;
    let visible = false;
    let activeLabel = '';
    let settled = true;
    let opacityVisible = false;

    const onMove = (e: PointerEvent) => {
      mx = e.clientX;
      my = e.clientY;
      if (!visible) {
        rx = mx;
        ry = my;
        visible = true;
      }
      settled = false;
      const target = (e.target as HTMLElement | null)?.closest('[data-cursor]') as HTMLElement | null;
      const nextLabel = target?.getAttribute('data-cursor') || '';
      if (nextLabel !== activeLabel) {
        activeLabel = nextLabel;
        if (ringRef.current) {
          ringRef.current.classList.toggle('is-hover', Boolean(activeLabel));
        }
        if (labelRef.current) {
          labelRef.current.textContent = activeLabel;
        }
      }
    };

    const onLeave = () => {
      visible = false;
      settled = true;
      opacityVisible = false;
      if (dotRef.current) dotRef.current.style.opacity = '0';
      if (ringRef.current) ringRef.current.style.opacity = '0';
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('mouseleave', onLeave);

    const tick = () => {
      if (!visible || settled) return;
      const dx = mx - rx;
      const dy = my - ry;
      if (Math.abs(dx) < 0.08 && Math.abs(dy) < 0.08) {
        rx = mx;
        ry = my;
        settled = true;
      } else {
        rx += dx * 0.16;
        ry += dy * 0.16;
      }
      if (!opacityVisible) {
        opacityVisible = true;
        if (dotRef.current) dotRef.current.style.opacity = '1';
        if (ringRef.current) ringRef.current.style.opacity = '1';
      }
      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${mx.toFixed(1)}px, ${my.toFixed(1)}px, 0) translate(-50%, -50%)`;
      }
      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${rx.toFixed(1)}px, ${ry.toFixed(1)}px, 0) translate(-50%, -50%)`;
      }
    };

    gsap.ticker.add(tick);
    return () => {
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('mouseleave', onLeave);
      gsap.ticker.remove(tick);
    };
  }, []);

  return (
    <div className="cursor-layer" aria-hidden="true">
      <div ref={ringRef} className="cursor-ring">
        <span ref={labelRef} className="cursor-ring__label mono" />
      </div>
      <div ref={dotRef} className="cursor-dot" />
    </div>
  );
}
