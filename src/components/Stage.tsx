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
    let lastDirty: [number, number, number, number] | null = null;

    const resize = () => {
      vw = window.innerWidth;
      vh = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(vw * dpr);
      canvas.height = Math.round(vh * dpr);
      canvas.style.width = `${vw}px`;
      canvas.style.height = `${vh}px`;
      lastKey = '';
      lastDirty = null;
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

    const clearCanvas = () => {
      if (!lastDirty) {
        ctx.clearRect(0, 0, vw, vh);
      } else {
        const [cx0, cy0, cw0, ch0] = lastDirty;
        ctx.clearRect(cx0, cy0, cw0, ch0);
      }
    };

    const drawSingle = (p: DrawParams, px: number, py: number, allowSubBlend = true, recordDirty = false) => {
      if (!p.shot) return;
      const fLow = Math.floor(p.frameFloat);
      const frac = p.frameFloat - fLow;
      const fHigh = Math.min(p.shot.to, fLow + 1);

      const res0 = frameLoader.getFrame(fLow, p.shot);
      if (!res0) return;

      const res1 =
        allowSubBlend && frac > 0.08 && frac < 0.92 && fHigh !== fLow
          ? frameLoader.getFrame(fHigh, p.shot)
          : null;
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

      if (recordDirty) {
        const pad = 4;
        lastDirty = [Math.floor(dx - pad), Math.floor(dy - pad), Math.ceil(dw + pad * 2), Math.ceil(dh + pad * 2)];
      }

      ctx.globalAlpha = p.baseAlpha;
      ctx.drawImage(res0.img, dx, dy, dw, dh);

      if (res1 && res1.index !== res0.index && frac > 0.001) {
        ctx.globalAlpha = p.baseAlpha * frac;
        ctx.drawImage(res1.img, dx, dy, dw, dh);
      }
      ctx.globalAlpha = 1;
    };

    let curState = director.state;

    let lastFrameFloat = -1;

    const renderFrame = () => {
      const state = curState;
      const frameDelta = lastFrameFloat < 0 ? 0 : Math.abs(state.frame - lastFrameFloat);
      lastFrameFloat = state.frame;
      const useSubBlend = frameDelta > 0.005 && frameDelta < 0.12;
      if (Math.abs(targetPx - curPx) > 0.08) {
        curPx += (targetPx - curPx) * 0.06;
      } else {
        curPx = targetPx;
      }
      if (Math.abs(targetPy - curPy) > 0.08) {
        curPy += (targetPy - curPy) * 0.06;
      } else {
        curPy = targetPy;
      }

      const curScene = SCENES[state.activeIdx];
      const nextShot = frameLoader.getShotForFrame(state.inTransition ? state.nextFrame : state.frame);
      const resolvedNext = frameLoader.getFrame(
        Math.round(state.inTransition ? state.nextFrame : state.frame),
        nextShot
      );
      const resolvedIdx = resolvedNext ? resolvedNext.index : -1;

      const key = `${vw}x${vh}x${dpr}|${resolvedIdx}|${state.activeIdx}|${state.frame.toFixed(1)}|${state.inTransition ? state.transT.toFixed(3) : '-'}|${curPx.toFixed(1)}|${curPy.toFixed(1)}`;
      if (key === lastKey) return;
      lastKey = key;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (state.inTransition) {
        ctx.clearRect(0, 0, vw, vh);
        lastDirty = null;
      } else {
        clearCanvas();
      }

      if (!frameLoader.manifest) return;

      if (state.inTransition && state.prevIdx >= 0) {
        const prevScene = SCENES[state.prevIdx];
        const t = state.transT;
        const skew = 0.2 * vh;
        const e = -skew + (vw + 2 * skew) * t;

        const prevShot = frameLoader.getShotForFrame(state.prevFrame);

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
          curPy,
          false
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
          curPy,
          false
        );
        ctx.restore();

        // Blade trail (90px gradient trail) + layered glow (zero shadowBlur) + 3px core line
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

        ctx.strokeStyle = `rgba(${rgb}, 0.14)`;
        ctx.lineWidth = 24;
        ctx.beginPath();
        ctx.moveTo(e + skew, 0);
        ctx.lineTo(e - skew, vh);
        ctx.stroke();

        ctx.strokeStyle = `rgba(${rgb}, 0.38)`;
        ctx.lineWidth = 9;
        ctx.beginPath();
        ctx.moveTo(e + skew, 0);
        ctx.lineTo(e - skew, vh);
        ctx.stroke();

        ctx.strokeStyle = isContact ? '#ffffff' : '#ff1f1f';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(e + skew, 0);
        ctx.lineTo(e - skew, vh);
        ctx.stroke();
        ctx.restore();
      } else {
        drawSingle(
          {
            frameFloat: state.frame,
            shot: nextShot,
            x: curScene.x,
            k: curScene.k,
            baseAlpha: 1,
            shiftX: 0,
          },
          curPx,
          curPy,
          useSubBlend,
          true
        );
      }
    };

    const unsubLoader = frameLoader.subscribe((loaded) => {
      if (loaded <= 32) {
        renderFrame();
      }
    });

    const unsubDirector = director.subscribe((state) => {
      curState = state;
      renderFrame();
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
