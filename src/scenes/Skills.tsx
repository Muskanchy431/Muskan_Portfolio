import { useEffect, useMemo, useRef } from 'react';
import { createPortal } from 'react-dom';
import gsap from 'gsap';
import { SKILLS } from '../data';
import { director, easeOutCubic, sceneBladeVis } from '../engine/director';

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

export function Skills({ backRoot, frontRoot }: SkillsProps) {
  const backOrbitRef = useRef<HTMLDivElement>(null);
  const frontOrbitRef = useRef<HTMLDivElement>(null);
  const backChipsRef = useRef<(HTMLSpanElement | null)[]>([]);
  const frontChipsRef = useRef<(HTMLSpanElement | null)[]>([]);
  const titleWrapRef = useRef<HTMLDivElement>(null);
  const marqueeWrapRef = useRef<HTMLDivElement>(null);
  const marqueeTrackRef = useRef<HTMLDivElement>(null);

  const points = useMemo(() => buildFibonacciPoints(SKILLS.items.length), []);

  useEffect(() => {
    let mouseNx = 0;
    let mouseNy = 0;
    let curMx = 0;
    let curMy = 0;
    let autoSpin = 0;
    let lastTime = performance.now();

    const onMove = (e: PointerEvent) => {
      mouseNx = (e.clientX / window.innerWidth - 0.5) * 2;
      mouseNy = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener('pointermove', onMove, { passive: true });

    let curState = director.state;
    const unsub = director.subscribe((st) => {
      curState = st;
    });

    const tick = () => {
      const now = performance.now();
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      autoSpin += dt * 0.34;
      curMx += (mouseNx - curMx) * 0.06;
      curMy += (mouseNy - curMy) * 0.06;

      const s = curState.scenes.skills;
      if (!s) return;

      const enterEase = easeOutCubic(s.enter);
      const vis = sceneBladeVis(curState, 4);

      if (titleWrapRef.current) {
        titleWrapRef.current.style.opacity = String(vis);
        titleWrapRef.current.style.transform = `translate3d(0, ${((1 - enterEase) * 26 - s.exit * 34).toFixed(1)}px, 0)`;
      }

      if (marqueeWrapRef.current) {
        marqueeWrapRef.current.style.opacity = String(vis);
      }
      if (marqueeTrackRef.current) {
        const shiftPct = -(s.p * 38);
        marqueeTrackRef.current.style.transform = `translate3d(${shiftPct.toFixed(2)}%, 0, 0)`;
      }

      const showOrbit = vis > 0.005;
      if (backOrbitRef.current) {
        backOrbitRef.current.style.opacity = String(vis);
        backOrbitRef.current.style.visibility = showOrbit ? 'visible' : 'hidden';
      }
      if (frontOrbitRef.current) {
        frontOrbitRef.current.style.opacity = String(vis);
        frontOrbitRef.current.style.visibility = showOrbit ? 'visible' : 'hidden';
      }
      if (!showOrbit) return;

      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const isMobile = vw < 820;
      const R = isMobile ? Math.min(vw * 0.4, vh * 0.24) : Math.min(vw * 0.27, vh * 0.46);
      const cx = vw * 0.5;
      const cy = isMobile ? vh * 0.56 : vh * 0.60;

      // Auto-spin + scroll x5 + mouse follow
      const yaw = autoSpin + s.p * 5 + curMx * 0.35;
      const tilt = -0.28 + curMy * 0.16;

      const cosY = Math.cos(yaw);
      const sinY = Math.sin(yaw);
      const cosX = Math.cos(tilt);
      const sinX = Math.sin(tilt);

      for (let i = 0; i < points.length; i++) {
        const pt = points[i];
        // Rotate around Y (yaw)
        const x1 = pt.x * cosY + pt.z * sinY;
        const z1 = -pt.x * sinY + pt.z * cosY;
        const y1 = pt.y * 0.78; // y squashed by 0.78

        // Tilt around X (-0.28 rad)
        const y2 = y1 * cosX - z1 * sinX;
        const z2 = y1 * sinX + z1 * cosX;

        const px = cx + x1 * R;
        const py = cy + y2 * R;
        const depthScale = 0.8 + ((z2 + 1) / 2) * 0.36;

        const backEl = backChipsRef.current[i];
        const frontEl = frontChipsRef.current[i];

        if (z2 < 0) {
          if (backEl) {
            const backOp = 0.42 + ((z2 + 1) / 1) * 0.38;
            backEl.style.display = 'inline-flex';
            backEl.style.opacity = backOp.toFixed(3);
            backEl.style.transform = `translate3d(${px.toFixed(1)}px, ${py.toFixed(1)}px, 0) translate(-50%, -50%) scale(${depthScale.toFixed(3)})`;
          }
          if (frontEl) {
            frontEl.style.display = 'none';
          }
        } else {
          if (frontEl) {
            const frontOp = 0.85 + z2 * 0.15;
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
  }, [points]);

  const marqueeLine = SKILLS.items.join(' ✦ ') + ' ✦ ';

  return (
    <>
      {backRoot &&
        createPortal(
          <div ref={backOrbitRef} className="skills-orbit skills-orbit--back" aria-hidden="true">
            {SKILLS.items.map((name, i) => (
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
            {SKILLS.items.map((name, i) => (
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
              <h2 className="skills-title">
                {SKILLS.titleLines.map((line, idx) => (
                  <span key={line} className={idx === 1 ? 'is-red' : ''}>
                    {line}
                  </span>
                ))}
              </h2>
              <ul className="sr-only" aria-label="Technical skills">
                {SKILLS.items.map((skill) => (
                  <li key={skill}>{skill}</li>
                ))}
              </ul>
            </div>

            <div ref={marqueeWrapRef} className="skills-marquee" aria-hidden="true">
              <div ref={marqueeTrackRef} className="skills-marquee__track">
                <span>{marqueeLine}</span>
                <span>{marqueeLine}</span>
                <span>{marqueeLine}</span>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
