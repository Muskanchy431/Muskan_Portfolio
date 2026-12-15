import { useEffect, useRef } from 'react';
import { director, SCENES } from '../engine/director';
import { frameLoader, type ManifestShot } from '../engine/frames';

interface DrawParams {
  frameFloat: number;
  shot: ManifestShot | null;
  x: number;
  k: number;
  baseAlpha: number;
  shiftX: number;
}

export function Stage() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let vw = window.innerWidth;
    let vh = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let lastKey = '';

    const resize = () => {
      vw = window.innerWidth;
      vh = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(vw * dpr);
      canvas.height = Math.round(vh * dpr);
      canvas.style.width = `${vw}px`;
      canvas.style.height = `${vh}px`;
      lastKey = '';
    };
    resize();
    window.addEventListener('resize', resize);

    let targetPx = 0;
    let targetPy = 0;
    let curPx = 0;
    let curPy = 0;

    const onPointerMove = (e: PointerEvent) => {
      if (vw < 820) {
        targetPx = 0;
        targetPy = 0;
        return;
      }
      targetPx = ((e.clientX / vw) - 0.5) * 28; // ±14px
      targetPy = ((e.clientY / vh) - 0.5) * 28; // ±14px
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    let loadedCount = frameLoader.loadedCount;
    const unsubLoader = frameLoader.subscribe((loaded) => {
      loadedCount = loaded;
    });

    const drawSingle = (p: DrawParams, px: number, py: number) => {
      if (!p.shot) return;
      const fLow = Math.floor(p.frameFloat);
      const frac = p.frameFloat - fLow;
      const fHigh = Math.min(p.shot.to, fLow + 1);

      const res0 = frameLoader.getFrame(fLow, p.shot);
      if (!res0) return;

      const res1 = frac > 0.001 && fHigh !== fLow ? frameLoader.getFrame(fHigh, p.shot) : null;
      const [bx, by, bw, bh] = p.shot.box;
      const cx = p.shot.cx;

      const isMobile = vw < 820;
      const scale = isMobile
        ? Math.min((vh * 0.74 * p.k) / 900, (vw * 1.05) / Math.max(1, bw))
        : (vh * p.k) / 900;

      const useX = isMobile ? 0.5 : p.x;
      const offX = useX * vw - cx * 1600 * scale + (isMobile ? 0 : px) + p.shiftX;
      // Keep bottom anchored while allowing gentle negative vertical parallax without lifting off bottom
      const offY = vh - 900 * scale + (isMobile ? 0 : Math.min(0, py));

      const dx = offX + bx * scale;
      const dy = offY + by * scale;
      const dw = bw * scale;
      const dh = bh * scale;

      ctx.globalAlpha = p.baseAlpha;
      ctx.drawImage(res0.img, dx, dy, dw, dh);

      if (res1 && res1.index !== res0.index && frac > 0.001) {
        ctx.globalAlpha = p.baseAlpha * frac;
        ctx.drawImage(res1.img, dx, dy, dw, dh);
      }
      ctx.globalAlpha = 1;
    };

    const unsubDirector = director.subscribe((state) => {
      // Smooth mouse parallax lerp 0.06
      curPx += (targetPx - curPx) * 0.06;
      curPy += (targetPy - curPy) * 0.06;

      const key = `${vw}x${vh}x${dpr}|${loadedCount}|${state.activeIdx}|${state.frame.toFixed(3)}|${state.inTransition ? state.transT.toFixed(4) : '-'}|${curPx.toFixed(2)}|${curPy.toFixed(2)}`;
      if (key === lastKey) return;
      lastKey = key;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, vw, vh);

      if (!frameLoader.manifest) return;

      const curScene = SCENES[state.activeIdx];

      if (state.inTransition && state.prevIdx >= 0) {
        const prevScene = SCENES[state.prevIdx];
        const t = state.transT;
        const skew = 0.2 * vh;
        const e = -skew + (vw + 2 * skew) * t;

        const prevShot = frameLoader.getShotForFrame(state.prevFrame);
        const nextShot = frameLoader.getShotForFrame(state.nextFrame);

        // Outgoing shot: clipped to the right of the blade line, alpha 1 - 0.35*t, shifted +60*t px
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(e + skew, 0);
        ctx.lineTo(vw + skew + 120, 0);
        ctx.lineTo(vw + skew + 120, vh);
        ctx.lineTo(e - skew, vh);
        ctx.closePath();
        ctx.clip();
        drawSingle(
          {
            frameFloat: state.prevFrame,
            shot: prevShot,
            x: prevScene.x,
            k: prevScene.k,
            baseAlpha: 1 - 0.35 * t,
            shiftX: 60 * t,
          },
          curPx,
          curPy
        );
        ctx.restore();

        // Incoming shot: clipped to the left of the blade line, shifted -60*(1-t) px
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(-skew - 120, 0);
        ctx.lineTo(e + skew, 0);
        ctx.lineTo(e - skew, vh);
        ctx.lineTo(-skew - 120, vh);
        ctx.closePath();
        ctx.clip();
        drawSingle(
          {
            frameFloat: state.nextFrame,
            shot: nextShot,
            x: curScene.x,
            k: curScene.k,
            baseAlpha: 1,
            shiftX: -60 * (1 - t),
          },
          curPx,
          curPy
        );
        ctx.restore();

        // Blade trail (90px gradient trail) + 3px glowing blade
        const isContact = curScene.id === 'contact';
        const rgb = isContact ? '255, 255, 255' : '255, 31, 31';

        ctx.save();
        const trail = ctx.createLinearGradient(e - 90, 0, e, 0);
        trail.addColorStop(0, `rgba(${rgb}, 0)`);
        trail.addColorStop(1, `rgba(${rgb}, 0.28)`);
        ctx.fillStyle = trail;
        ctx.beginPath();
        ctx.moveTo(e + skew - 90, 0);
        ctx.lineTo(e + skew, 0);
        ctx.lineTo(e - skew, vh);
        ctx.lineTo(e - skew - 90, vh);
        ctx.closePath();
        ctx.fill();

        ctx.strokeStyle = isContact ? '#ffffff' : '#ff1f1f';
        ctx.lineWidth = 3;
        ctx.shadowColor = isContact ? 'rgba(255,255,255,0.9)' : 'rgba(255,31,31,0.95)';
        ctx.shadowBlur = 24;
        ctx.beginPath();
        ctx.moveTo(e + skew, 0);
        ctx.lineTo(e - skew, vh);
        ctx.stroke();
        ctx.restore();
      } else {
        const shot = frameLoader.getShotForFrame(state.frame);
        drawSingle(
          {
            frameFloat: state.frame,
            shot,
            x: curScene.x,
            k: curScene.k,
            baseAlpha: 1,
            shiftX: 0,
          },
          curPx,
          curPy
        );
      }
    });

    return () => {
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointerMove);
      unsubLoader();
      unsubDirector();
    };
  }, []);

  return <canvas ref={canvasRef} className="stage-canvas" aria-hidden="true" />;
}
