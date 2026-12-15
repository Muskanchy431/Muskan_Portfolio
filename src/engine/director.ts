import gsap from 'gsap';
import Lenis from 'lenis';
import { frameLoader } from './frames';

export type SceneId =
  | 'hero'
  | 'about'
  | 'work'
  | 'journey'
  | 'skills'
  | 'awards'
  | 'contact';

export interface SceneConfig {
  id: SceneId;
  from: number;
  to: number;
  x: number;
  k: number;
  label: string;
}

export const SCENES: SceneConfig[] = [
  { id: 'hero', from: 0, to: 25, x: 0.7, k: 1.0, label: 'Hello' },
  { id: 'about', from: 74, to: 115, x: 0.27, k: 1.0, label: 'About' },
  { id: 'work', from: 116, to: 193, x: 0.77, k: 0.86, label: 'Work' },
  { id: 'journey', from: 216, to: 230, x: 0.26, k: 1.0, label: 'Journey' },
  { id: 'skills', from: 230, to: 235, x: 0.5, k: 0.98, label: 'Toolkit' },
  { id: 'awards', from: 235, to: 239, x: 0.75, k: 1.0, label: 'Proof' },
  { id: 'contact', from: 25, to: 0, x: 0.5, k: 0.68, label: 'Contact' },
];

export interface SceneMetrics {
  enter: number;
  p: number;
  exit: number;
  vis: number;
  frame: number;
}

export interface DirectorState {
  y: number;
  vh: number;
  vw: number;
  totalProgress: number;
  activeIdx: number;
  activeId: SceneId;
  frame: number;
  inTransition: boolean;
  transT: number;
  prevIdx: number;
  prevFrame: number;
  nextFrame: number;
  scenes: Record<SceneId, SceneMetrics>;
}

export function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

export function easeOutCubic(t: number): number {
  const u = clamp01(t);
  return 1 - Math.pow(1 - u, 3);
}

/**
 * Gates a scene's foreground/back content visibility so it only appears after
 * the incoming blade transition has swept past, and fades out fast on exit.
 */
export function sceneBladeVis(state: DirectorState, idx: number): number {
  const cfg = SCENES[idx];
  const s = state.scenes[cfg.id];
  if (!s) return 0;
  if (idx === 0) {
    return Math.max(0, 1 - s.exit * 2.4);
  }
  if (state.activeIdx < idx) return 0;
  const bladeGate =
    state.activeIdx === idx && state.inTransition
      ? clamp01((state.transT - 0.72) / 0.28)
      : 1;
  const enterEase = easeOutCubic(s.enter);
  const fadeOut = Math.max(0, 1 - s.exit * 2.4);
  return Math.min(enterEase, fadeOut, bladeGate);
}

export function easeInOutSine(t: number): number {
  const u = clamp01(t);
  return -(Math.cos(Math.PI * u) - 1) / 2;
}

function easeOutQuart(t: number): number {
  return 1 - Math.pow(1 - t, 4);
}

interface SectionBox {
  id: SceneId;
  el: HTMLElement;
  top: number;
  h: number;
}

type Subscriber = (state: DirectorState) => void;

class Director {
  private lenis: Lenis | null = null;
  private boxes: SectionBox[] = [];
  private ro: ResizeObserver | null = null;
  private subscribers = new Set<Subscriber>();
  private initialized = false;
  private maxScroll = 1;
  private cachedVh = typeof window !== 'undefined' ? window.innerHeight : 900;
  private cachedVw = typeof window !== 'undefined' ? window.innerWidth : 1600;
  private lastTickY = -999;
  private scrollIdleAt = 0;

  state: DirectorState = {
    y: 0,
    vh: typeof window !== 'undefined' ? window.innerHeight : 900,
    vw: typeof window !== 'undefined' ? window.innerWidth : 1600,
    totalProgress: 0,
    activeIdx: 0,
    activeId: 'hero',
    frame: SCENES[0].from,
    inTransition: false,
    transT: 0,
    prevIdx: -1,
    prevFrame: SCENES[0].from,
    nextFrame: SCENES[0].from,
    scenes: {
      hero: { enter: 1, p: 0, exit: 0, vis: 1, frame: SCENES[0].from },
      about: { enter: 0, p: 0, exit: 0, vis: 0, frame: SCENES[1].from },
      work: { enter: 0, p: 0, exit: 0, vis: 0, frame: SCENES[2].from },
      journey: { enter: 0, p: 0, exit: 0, vis: 0, frame: SCENES[3].from },
      skills: { enter: 0, p: 0, exit: 0, vis: 0, frame: SCENES[4].from },
      awards: { enter: 0, p: 0, exit: 0, vis: 0, frame: SCENES[5].from },
      contact: { enter: 0, p: 0, exit: 0, vis: 0, frame: SCENES[6].from },
    },
  };

  init() {
    if (this.initialized) return;
    this.initialized = true;

    if ('scrollRestoration' in history) {
      history.scrollRestoration = 'manual';
    }
    window.scrollTo(0, 0);

    this.lenis = new Lenis({
      lerp: 0.075,
      smoothWheel: true,
      wheelMultiplier: 0.9,
      touchMultiplier: 1.4,
    });
    // Keep stopped until preloader finishes
    this.lenis.stop();

    gsap.ticker.lagSmoothing(0);
    gsap.ticker.add(this.tick);

    this.ro = new ResizeObserver(() => {
      this.measure();
    });

    for (const sc of SCENES) {
      const el = document.getElementById(sc.id);
      if (el) {
        this.boxes.push({ id: sc.id, el, top: 0, h: el.offsetHeight });
        this.ro.observe(el);
      }
    }
    this.ro.observe(document.documentElement);
    window.addEventListener('resize', this.measure);
    this.measure();
    (window as unknown as { __director?: Director }).__director = this;
  }

  start() {
    this.lenis?.start();
  }

  jumpTo(y: number) {
    window.scrollTo(0, y);
    if (this.lenis) {
      this.lenis.scrollTo(y, { immediate: true, force: true });
    }
  }

  measure = () => {
    const scrollY = window.scrollY || window.pageYOffset || 0;
    const vh = window.innerHeight || 900;
    const vw = window.innerWidth || 1600;
    this.cachedVh = vh;
    this.cachedVw = vw;
    let totalH = 0;
    for (const box of this.boxes) {
      const rect = box.el.getBoundingClientRect();
      box.top = rect.top + scrollY;
      box.h = box.el.offsetHeight;
      totalH = Math.max(totalH, box.top + box.h);
    }
    this.maxScroll = Math.max(1, totalH - vh);
    this.lastTickY = -999; // force subscriber sync after layout resize
  };

  scrollToScene(id: SceneId) {
    const box = this.boxes.find((b) => b.id === id);
    if (!box) return;
    const target = id === 'hero' ? 0 : box.top + 2;
    if (this.lenis) {
      this.lenis.scrollTo(target, {
        duration: 2.2,
        easing: easeOutQuart,
      });
    } else {
      window.scrollTo({ top: target, behavior: 'smooth' });
    }
  }

  scrollToFraction(id: SceneId, fraction: number) {
    const box = this.boxes.find((b) => b.id === id);
    if (!box) return;
    const vh = window.innerHeight || 900;
    const scrollable = Math.max(0, box.h - vh);
    const target = box.top + Math.max(2, scrollable * Math.max(0, Math.min(1, fraction)));
    if (this.lenis) {
      this.lenis.scrollTo(target, {
        duration: 1.4,
        easing: easeOutQuart,
      });
    } else {
      window.scrollTo({ top: target, behavior: 'smooth' });
    }
  }

  subscribe(fn: Subscriber): () => void {
    this.subscribers.add(fn);
    fn(this.state);
    return () => {
      this.subscribers.delete(fn);
    };
  }

  private tick = (time: number) => {
    // Lenis expects ms
    this.lenis?.raf(time * 1000);

    const y = this.lenis ? this.lenis.scroll : window.scrollY || 0;
    const dy = Math.abs(y - this.lastTickY);
    const now = performance.now();
    if (dy > 0.08) {
      this.scrollIdleAt = now + 900;
    }
    frameLoader.setScrollBusy(now < this.scrollIdleAt);
    if (dy < 0.02) {
      return;
    }
    this.lastTickY = y;

    const vh = this.cachedVh;
    const vw = this.cachedVw;
    const lead = 0.78 * vh;
    const span = 0.62 * vh;

    let activeIdx = 0;
    for (let i = 0; i < this.boxes.length; i++) {
      const b = this.boxes[i];
      if (y >= b.top - lead) {
        activeIdx = i;
      }
      const enter = clamp01((y - (b.top - vh)) / vh);
      const p = clamp01((y - b.top) / Math.max(1, b.h - vh));
      const exit = clamp01((y - (b.top + b.h - vh)) / vh);
      const vis = clamp01(Math.min(enter * 1.6, 1 - exit * 2.2));
      const cfg = SCENES[i];
      const frame = cfg.from + (cfg.to - cfg.from) * p;
      const m = this.state.scenes[b.id];
      m.enter = enter;
      m.p = p;
      m.exit = exit;
      m.vis = vis;
      m.frame = frame;
    }

    const activeBox = this.boxes[activeIdx];
    const activeCfg = SCENES[activeIdx];
    let inTransition = false;
    let transT = 0;
    let prevIdx = -1;
    let prevFrame = activeCfg.from;
    let nextFrame = activeCfg.from;

    if (activeIdx > 0 && activeBox) {
      const rawT = (y - (activeBox.top - lead)) / span;
      if (rawT > 0 && rawT < 1) {
        inTransition = true;
        transT = easeInOutSine(clamp01(rawT));
        prevIdx = activeIdx - 1;
        prevFrame = SCENES[prevIdx].to;
        nextFrame = activeCfg.from;
      }
    }

    this.state.y = y;
    this.state.vh = vh;
    this.state.vw = vw;
    this.state.totalProgress = clamp01(y / this.maxScroll);
    this.state.activeIdx = activeIdx;
    if (activeIdx >= 2) {
      frameLoader.unlockBackground();
    }
    this.state.activeId = activeCfg.id;
    this.state.frame = this.state.scenes[activeCfg.id].frame;
    this.state.inTransition = inTransition;
    this.state.transT = transT;
    this.state.prevIdx = prevIdx;
    this.state.prevFrame = prevFrame;
    this.state.nextFrame = nextFrame;

    for (const fn of this.subscribers) {
      fn(this.state);
    }
  };
}

export const director = new Director();
