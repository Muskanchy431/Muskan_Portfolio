import { useEffect, useMemo, useRef } from 'react';
import { createPortal } from 'react-dom';
import gsap from 'gsap';
import { SKILLS } from '../data';
import { clamp01, director, easeOutCubic, sceneBladeVis } from '../engine/director';

interface SkillsProps {
  backRoot: HTMLElement | null;
  frontRoot: HTMLElement | null;
}

interface SpherePoint {
  x: number;
  y: number;
  z: number;
}

// Fibonacci sphere distribution
function buildFibonacciPoints(n: number): SpherePoint[] {
  const pts: SpherePoint[] = [];
  const goldenAngle = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < n; i++) {
    const y = 1 - (i / Math.max(1, n - 1)) * 2;
    const radius = Math.sqrt(Math.max(0, 1 - y * y));
    const theta = goldenAngle * i;
    pts.push({
      x: Math.cos(theta) * radius,
      y,
      z: Math.sin(theta) * radius,
    });
  }
  return pts;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

export function Skills({ backRoot, frontRoot }: SkillsProps) {
  const backOrbitRef = useRef<HTMLDivElement>(null);
  const frontOrbitRef = useRef<HTMLDivElement>(null);
  const backChipsRef = useRef<(HTMLSpanElement | null)[]>([]);
  const frontChipsRef = useRef<(HTMLSpanElement | null)[]>([]);
  const titleWrapRef = useRef<HTMLDivElement>(null);
  const marqueeWrapRef = useRef<HTMLDivElement>(null);
  const marqueeTrackRef = useRef<HTMLDivElement>(null);

  const items = SKILLS.orbitItems;
  const points = useMemo(() => buildFibonacciPoints(items.length), [items.length]);

  useEffect(() => {
    let mouseNx = 0;
    let mouseNy = 0;
    let curMx = 0;
    let curMy = 0;
    let autoSpin = 0;
    let lastTime = performance.now();
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const onMove = (e: PointerEvent) => {
      mouseNx = (e.clientX / window.innerWidth - 0.5) * 2;
      mouseNy = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener('pointermove', onMove, { passive: true });

    let curState = director.state;
    const unsub = director.subscribe((st) => {
      curState = st;
    });
    let wasHidden = true;

    const tick = () => {
      const s = curState.scenes.skills;
      if (!s) return;

      const vis = sceneBladeVis(curState, 4);
      const hidden = vis <= 0.005;
      if (hidden && wasHidden) return;
      wasHidden = hidden;

      const now = performance.now();
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      if (!reduceMotion) {
        autoSpin += dt * 0.34;
        curMx += (mouseNx - curMx) * 0.06;
        curMy += (mouseNy - curMy) * 0.06;
      }

      const enterEase = easeOutCubic(s.enter);
      const visStr = vis.toFixed(3);

      if (titleWrapRef.current) {
        titleWrapRef.current.style.opacity = visStr;
        titleWrapRef.current.style.visibility = hidden ? 'hidden' : 'visible';
        titleWrapRef.current.style.transform = reduceMotion
          ? 'none'
          : `translate3d(0, ${((1 - enterEase) * 26 - s.exit * 34).toFixed(1)}px, 0)`;
      }

      if (marqueeWrapRef.current) {
        marqueeWrapRef.current.style.opacity = visStr;
        marqueeWrapRef.current.style.visibility = hidden ? 'hidden' : 'visible';
      }
      if (marqueeTrackRef.current) {
        const shiftPct = reduceMotion ? 0 : -(s.p * 32);
        marqueeTrackRef.current.style.transform = `translate3d(${shiftPct.toFixed(2)}%, 0, 0)`;
      }

      if (backOrbitRef.current) {
        backOrbitRef.current.style.opacity = visStr;
        backOrbitRef.current.style.visibility = hidden ? 'hidden' : 'visible';
      }
      if (frontOrbitRef.current) {
        frontOrbitRef.current.style.opacity = visStr;
        frontOrbitRef.current.style.visibility = hidden ? 'hidden' : 'visible';
      }
      if (hidden) return;

      const vw = curState.vw || window.innerWidth;
      const vh = curState.vh || window.innerHeight;
      const isMobile = vw < 820;
      const isPhone = vw <= 480;

      // Reduced-motion: static tidy flanking arrangement clear of title, portrait face, and marquee
      if (reduceMotion) {
        const half = Math.ceil(items.length / 2);
        const topStartLeft = isMobile ? vh * 0.26 : vh * 0.43;
        const topStartRight = isMobile ? vh * 0.26 : vh * 0.2;
        const rowSpanLeft = isMobile ? vh * 0.22 : vh * 0.4;
        const rowSpanRight = isMobile ? vh * 0.22 : vh * 0.62;
        for (let i = 0; i < items.length; i++) {
          const isLeft = i < half;
          const row = isLeft ? i : i - half;
          const cols = isLeft ? half : items.length - half;
          const rowFrac = cols > 1 ? row / (cols - 1) : 0.5;
          const sideX = isLeft
            ? isPhone
              ? vw * 0.24
              : vw * 0.18
            : isPhone
              ? vw * 0.76
              : vw * 0.82;
          const staticY = isLeft
            ? topStartLeft + rowFrac * rowSpanLeft
            : topStartRight + rowFrac * rowSpanRight;
          const frontEl = frontChipsRef.current[i];
          const backEl = backChipsRef.current[i];
          if (frontEl) {
            frontEl.style.display = 'inline-flex';
            frontEl.style.opacity = '1';
            frontEl.style.transform = `translate3d(${sideX.toFixed(1)}px, ${staticY.toFixed(1)}px, 0) translate(-50%, -50%)`;
          }
          if (backEl) {
            backEl.style.display = 'none';
          }
        }
        return;
      }

      const R = isPhone
        ? Math.min(vw * 0.35, vh * 0.14)
        : isMobile
          ? Math.min(vw * 0.38, vh * 0.18)
          : Math.min(vw * 0.27, vh * 0.46);
      const cx = vw * 0.5;
      const cy = isMobile ? vh * 0.36 : vh * 0.62;

      // Face keep-out zone center (mobile portrait head sits lower around y=0.58*vh; desktop around y=0.30*vh)
      const faceCenterY = isMobile ? vh * 0.58 : vh * 0.29;
      const faceRx = isPhone ? vw * 0.28 : isMobile ? vw * 0.22 : Math.max(178, vw * 0.145);
      const faceRy = isPhone ? vh * 0.18 : isMobile ? vh * 0.17 : vh * 0.21;

      // Auto-spin + scroll x5 + mouse follow
      const yaw = autoSpin + s.p * 5 + curMx * 0.35;
      const tilt = -0.28 + curMy * 0.16;

      const cosY = Math.cos(yaw);
      const sinY = Math.sin(yaw);
      const cosX = Math.cos(tilt);
      const sinX = Math.sin(tilt);

      const safePad = isPhone ? 58 : 74;

      for (let i = 0; i < points.length; i++) {
        const pt = points[i];
        const x1 = pt.x * cosY + pt.z * sinY;
        const z1 = -pt.x * sinY + pt.z * cosY;
        const y1 = pt.y * 0.78;

        const y2 = y1 * cosX - z1 * sinX;
        const z2 = y1 * sinX + z1 * cosX;

        let px = cx + x1 * R;
        let py = cy + y2 * R;

        // Smooth continuous repulsion around the portrait's face for front-hemisphere chips
        const frontWeight = smoothstep(-0.22, 0.2, z2);
        if (frontWeight > 0) {
          const dxNorm = (px - cx) / faceRx;
          const dyNorm = (py - faceCenterY) / faceRy;
          const distSq = dxNorm * dxNorm + dyNorm * dyNorm;
          if (distSq < 1.45) {
            const push = smoothstep(1.45, 0.04, distSq) * frontWeight;
            const sideSign = px >= cx ? 1 : -1;
            px += sideSign * faceRx * 0.92 * push;
            if (isMobile) {
              py -= faceRy * 0.55 * push;
            } else if (py > faceCenterY) {
              py += faceRy * 0.42 * push;
            }
          }
        }

        // Keep chips comfortably inside viewport bounds so mobile never overflows
        px = Math.max(safePad, Math.min(vw - safePad, px));
        const depthScale = (isPhone ? 0.68 : 0.8) + ((z2 + 1) / 2) * (isPhone ? 0.24 : 0.36);

        const backEl = backChipsRef.current[i];
        const frontEl = frontChipsRef.current[i];

        if (z2 < 0) {
          if (backEl) {
            const backOp = 0.45 + ((z2 + 1) / 1) * 0.38;
            backEl.style.display = 'inline-flex';
            backEl.style.opacity = backOp.toFixed(3);
            backEl.style.transform = `translate3d(${px.toFixed(1)}px, ${py.toFixed(1)}px, 0) translate(-50%, -50%) scale(${depthScale.toFixed(3)})`;
          }
          if (frontEl) {
            frontEl.style.display = 'none';
          }
        } else {
          if (frontEl) {
            const frontOp = 0.86 + z2 * 0.14;
            frontEl.style.display = 'inline-flex';
            frontEl.style.opacity = frontOp.toFixed(3);
            frontEl.style.transform = `translate3d(${px.toFixed(1)}px, ${py.toFixed(1)}px, 0) translate(-50%, -50%) scale(${depthScale.toFixed(3)})`;
          }
          if (backEl) {
            backEl.style.display = 'none';
          }
        }
      }
    };

    gsap.ticker.add(tick);
    return () => {
      window.removeEventListener('pointermove', onMove);
      unsub();
      gsap.ticker.remove(tick);
    };
  }, [points, items.length]);

  const singleBand = items.join(' ✦ ') + ' ✦ ';
  const marqueeContinuous = `${singleBand}${singleBand}`;

  return (
    <>
      {backRoot &&
        createPortal(
          <div ref={backOrbitRef} className="skills-orbit skills-orbit--back" aria-hidden="true">
            {items.map((name, i) => (
              <span
                key={name}
                ref={(el) => {
                  backChipsRef.current[i] = el;
                }}
                className="orbit-chip orbit-chip--back mono"
              >
                {name}
              </span>
            ))}
          </div>,
          backRoot
        )}

      {frontRoot &&
        createPortal(
          <div ref={frontOrbitRef} className="skills-orbit skills-orbit--front" aria-hidden="true">
            {items.map((name, i) => (
              <span
                key={name}
                ref={(el) => {
                  frontChipsRef.current[i] = el;
                }}
                className="orbit-chip orbit-chip--front mono"
              >
                {name}
              </span>
            ))}
          </div>,
          frontRoot
        )}

      <section id="skills" className="scene scene--skills">
        <div className="scene__sticky">
          <div className="scene__inner">
            <div ref={titleWrapRef} className="skills-header">
              <div className="section-label">
                <span className="section-label__num">(04)</span>
                <span> — {SKILLS.label}</span>
              </div>
              <h2 className="skills-title" aria-label="Everything in orbit.">
                {SKILLS.titleLines.map((line, idx) => (
                  <span key={line} className={idx === 1 ? 'is-red' : ''}>
                    {line}
                    {idx === 0 && <span className="sr-only"> </span>}
                  </span>
                ))}
              </h2>
              <div className="sr-only" aria-label="Technical skills by category">
                {SKILLS.groups.map((grp) => (
                  <section key={grp.category}>
                    <h3>{grp.category}</h3>
                    <ul>
                      {grp.items.map((skill) => (
                        <li key={skill}>{skill}</li>
                      ))}
                    </ul>
                  </section>
                ))}
              </div>
            </div>

            <div ref={marqueeWrapRef} className="skills-marquee" aria-hidden="true">
              <div ref={marqueeTrackRef} className="skills-marquee__track">
                <span className="skills-marquee__text">{marqueeContinuous}</span>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
