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
  const groupsLeftRef = useRef<HTMLDivElement>(null);
  const groupsRightRef = useRef<HTMLDivElement>(null);
  const marqueeWrapRef = useRef<HTMLDivElement>(null);
  const marqueeTrackRef = useRef<HTMLDivElement>(null);

  const points = useMemo(() => buildFibonacciPoints(SKILLS.orbitItems.length), []);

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
      autoSpin += dt * 0.45;
      curMx += (mouseNx - curMx) * 0.06;
      curMy += (mouseNy - curMy) * 0.06;

      const enterEase = easeOutCubic(s.enter);

      if (titleWrapRef.current) {
        titleWrapRef.current.style.opacity = String(vis);
        titleWrapRef.current.style.visibility = hidden ? 'hidden' : 'visible';
        titleWrapRef.current.style.transform = `translate3d(0, ${((1 - enterEase) * 22 - s.exit * 30).toFixed(1)}px, 0)`;
      }

      if (hidden) {
        if (groupsLeftRef.current) groupsLeftRef.current.style.opacity = '0';
        if (groupsRightRef.current) groupsRightRef.current.style.opacity = '0';
        if (marqueeWrapRef.current) marqueeWrapRef.current.style.opacity = '0';
        if (backOrbitRef.current) backOrbitRef.current.style.visibility = 'hidden';
        if (frontOrbitRef.current) frontOrbitRef.current.style.visibility = 'hidden';
        return;
      }

      // Grouped skills settle in swiftly and remain cleanly readable alongside the portrait
      const settled = reduceMotion ? 1 : easeOutCubic(clamp01((s.enter * 0.65 + s.p * 2.2 - 0.1) / 0.65));
      const groupVis = Math.min(vis, settled);
      const groupShift = ((1 - settled) * 20 - s.exit * 28).toFixed(1);
      if (groupsLeftRef.current) {
        groupsLeftRef.current.style.opacity = groupVis.toFixed(3);
        groupsLeftRef.current.style.transform = `translate3d(0, ${groupShift}px, 0)`;
        groupsLeftRef.current.style.pointerEvents = groupVis > 0.1 ? 'auto' : 'none';
      }
      if (groupsRightRef.current) {
        groupsRightRef.current.style.opacity = groupVis.toFixed(3);
        groupsRightRef.current.style.transform = `translate3d(0, ${groupShift}px, 0)`;
        groupsRightRef.current.style.pointerEvents = groupVis > 0.1 ? 'auto' : 'none';
      }

      if (marqueeWrapRef.current) {
        marqueeWrapRef.current.style.opacity = String(vis);
      }
      if (marqueeTrackRef.current) {
        const shiftPct = reduceMotion ? 0 : -(s.p * 26);
        marqueeTrackRef.current.style.transform = `translate3d(${shiftPct.toFixed(2)}%, 0, 0)`;
      }

      // Orbit acts only as a short intro (0 <= p <= 0.34), fading away as grouped cards settle
      const orbitFade = reduceMotion ? 0 : clamp01(1 - (s.p - 0.14) / 0.2);
      const orbitVis = vis * orbitFade;
      const showOrbit = orbitVis > 0.01;
      if (backOrbitRef.current) {
        backOrbitRef.current.style.opacity = orbitVis.toFixed(3);
        backOrbitRef.current.style.visibility = showOrbit ? 'visible' : 'hidden';
      }
      if (frontOrbitRef.current) {
        frontOrbitRef.current.style.opacity = orbitVis.toFixed(3);
        frontOrbitRef.current.style.visibility = showOrbit ? 'visible' : 'hidden';
      }
      if (!showOrbit) return;

      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const isMobile = vw < 820;
      const R = isMobile ? Math.min(vw * 0.42, vh * 0.25) : Math.min(vw * 0.3, vh * 0.44);
      const cx = vw * 0.5;
      const cy = isMobile ? vh * 0.56 : vh * 0.58;

      const yaw = autoSpin + s.p * 4.5 + curMx * 0.3;
      const tilt = -0.28 + curMy * 0.14;

      const cosY = Math.cos(yaw);
      const sinY = Math.sin(yaw);
      const cosX = Math.cos(tilt);
      const sinX = Math.sin(tilt);

      for (let i = 0; i < points.length; i++) {
        const pt = points[i];
        const x1 = pt.x * cosY + pt.z * sinY;
        const z1 = -pt.x * sinY + pt.z * cosY;
        const y1 = pt.y * 0.78;

        const y2 = y1 * cosX - z1 * sinX;
        const z2 = y1 * sinX + z1 * cosX;

        const px = cx + x1 * R;
        const py = cy + y2 * R;
        const depthScale = 0.8 + ((z2 + 1) / 2) * 0.32;

        // Guard: fade front chips out whenever their screen position crosses the portrait head/face zone
        const inFaceBox =
          Math.abs(px - cx) < (isMobile ? vw * 0.24 : vw * 0.11) &&
          py > vh * 0.14 &&
          py < vh * 0.52;

        const backEl = backChipsRef.current[i];
        const frontEl = frontChipsRef.current[i];

        if (z2 < 0) {
          if (backEl) {
            const backOp = 0.4 + ((z2 + 1) / 1) * 0.35;
            backEl.style.display = 'inline-flex';
            backEl.style.opacity = backOp.toFixed(3);
            backEl.style.transform = `translate3d(${px.toFixed(1)}px, ${py.toFixed(1)}px, 0) translate(-50%, -50%) scale(${depthScale.toFixed(3)})`;
          }
          if (frontEl) {
            frontEl.style.display = 'none';
          }
        } else {
          if (frontEl) {
            const frontOp = inFaceBox ? 0 : 0.85 + z2 * 0.15;
            frontEl.style.display = inFaceBox ? 'none' : 'inline-flex';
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

  const marqueeLine = SKILLS.orbitItems.join(' ✦ ');
  const leftGroups = SKILLS.groups.slice(0, 2);
  const rightGroups = SKILLS.groups.slice(2, 4);

  return (
    <>
      {backRoot &&
        createPortal(
          <div ref={backOrbitRef} className="skills-orbit skills-orbit--back" aria-hidden="true">
            {SKILLS.orbitItems.map((name, i) => (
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
            {SKILLS.orbitItems.map((name, i) => (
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
            </div>

            <div className="skills-groups-stage">
              <div ref={groupsLeftRef} className="skills-col skills-col--left">
                {leftGroups.map((g) => (
                  <div key={g.category} className="skill-group-card">
                    <h3 className="mono skill-group-card__title">{g.category}</h3>
                    <div className="skill-group-card__pills">
                      {g.items.map((item) => (
                        <span key={item} className="skill-group-pill">
                          {item}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>

              <div ref={groupsRightRef} className="skills-col skills-col--right">
                {rightGroups.map((g) => (
                  <div key={g.category} className="skill-group-card">
                    <h3 className="mono skill-group-card__title">{g.category}</h3>
                    <div className="skill-group-card__pills">
                      {g.items.map((item) => (
                        <span key={item} className="skill-group-pill">
                          {item}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div ref={marqueeWrapRef} className="skills-marquee" aria-hidden="true">
              <div ref={marqueeTrackRef} className="skills-marquee__track">
                <span className="skills-marquee__text">{marqueeLine}</span>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
