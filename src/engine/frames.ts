export interface ManifestShot {
  from: number;
  to: number;
  box: [number, number, number, number];
  cx: number;
}

export interface Manifest {
  w: number;
  h: number;
  count: number;
  shots: ManifestShot[];
}

export interface ResolvedFrame {
  img: CanvasImageSource;
  shot: ManifestShot;
  index: number;
}

type FrameListener = (loaded: number, total: number) => void;

async function decodeImageSafe(src: string, timeoutMs = 6000): Promise<CanvasImageSource | null> {
  if (typeof fetch === 'function' && typeof createImageBitmap === 'function') {
    try {
      const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
      const timer = controller ? window.setTimeout(() => controller.abort(), timeoutMs) : 0;
      const res = await fetch(src, controller ? { signal: controller.signal } : undefined);
      if (timer) clearTimeout(timer);
      if (res.ok) {
        const blob = await res.blob();
        return await createImageBitmap(blob);
      }
    } catch {
      // Fall through to HTMLImageElement fallback
    }
  }

  return new Promise((resolve) => {
    const img = new Image();
    img.decoding = 'async';
    let settled = false;

    const finish = (ok: boolean) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      img.onload = null;
      img.onerror = null;
      if (!ok || img.naturalWidth <= 0) {
        resolve(null);
        return;
      }
      resolve(img);
    };

    const timer = window.setTimeout(() => finish(false), timeoutMs);

    img.onload = () => {
      if (typeof img.decode === 'function') {
        const decTimer = window.setTimeout(() => finish(true), 1200);
        img
          .decode()
          .then(() => {
            clearTimeout(decTimer);
            finish(true);
          })
          .catch(() => {
            clearTimeout(decTimer);
            finish(true);
          });
      } else {
        finish(true);
      }
    };

    img.onerror = () => finish(false);
    img.src = src;

    if (img.complete && img.naturalWidth > 0) {
      finish(true);
    }
  });
}

class FrameLoader {
  manifest: Manifest | null = null;
  images: (CanvasImageSource | null)[] = [];
  loadedCount = 0;
  totalCount = 0;
  private dir = 'lg';
  private started = false;
  private scrollBusy = false;
  private bgStarted = false;
  private bgStarter: (() => void) | null = null;
  private priorityTarget = 72;
  private listeners = new Set<FrameListener>();
  private readyResolve: (() => void) | null = null;
  private readyPromise: Promise<void>;
  private readyFired = false;

  constructor() {
    this.readyPromise = new Promise<void>((res) => {
      this.readyResolve = res;
    });
  }

  subscribe(fn: FrameListener): () => void {
    this.listeners.add(fn);
    if (this.totalCount > 0) {
      fn(this.loadedCount, this.totalCount);
    }
    return () => {
      this.listeners.delete(fn);
    };
  }

  private emit() {
    for (const fn of this.listeners) {
      fn(this.loadedCount, this.totalCount);
    }
    if (!this.readyFired && this.totalCount > 0) {
      // Unblock only once Hero (0..25) and About (74..115) bitmaps are decoded cleanly
      const target = Math.min(this.priorityTarget, this.totalCount);
      if (this.loadedCount >= target) {
        this.readyFired = true;
        this.readyResolve?.();
      }
    }
  }

  async init(): Promise<Manifest> {
    if (this.started && this.manifest) {
      return this.manifest;
    }
    this.started = true;
    this.dir = window.innerWidth < 820 ? 'sm' : 'lg';

    const res = await fetch('./frames/manifest.json');
    if (!res.ok) {
      throw new Error(`Failed to fetch frames manifest: ${res.status}`);
    }
    const manifest: Manifest = await res.json();
    this.manifest = manifest;
    this.totalCount = manifest.count;
    this.images = new Array(manifest.count).fill(null);

    const { order, priorityCount } = this.buildLoadOrder(manifest);
    this.streamQueue(order, priorityCount);

    return manifest;
  }

  waitForQuarter(): Promise<void> {
    return this.readyPromise;
  }

  getPriorityTarget(): number {
    return this.priorityTarget;
  }

  setScrollBusy(busy: boolean) {
    this.scrollBusy = busy;
  }

  unlockBackground() {
    if (!this.bgStarted && this.bgStarter) {
      this.bgStarter();
    }
  }

  private buildLoadOrder(manifest: Manifest): { order: number[]; priorityCount: number } {
    const seen = new Set<number>();
    const order: number[] = [];

    const push = (idx: number) => {
      if (idx >= 0 && idx < manifest.count && !seen.has(idx)) {
        seen.add(idx);
        order.push(idx);
      }
    };

    // Shot boundaries first
    for (const shot of manifest.shots) {
      push(shot.from);
      push(shot.to);
    }

    // Prioritize ALL Hero (0..25) + ALL About (74..115) frames before dismissing preloader
    // so Hero -> About transition never decodes a WebP on the fly
    for (let i = 0; i <= 25 && i < manifest.count; i++) push(i);
    for (let i = 74; i <= 115 && i < manifest.count; i++) push(i);

    const priorityCount = order.length;

    // Stride order: 8 -> 4 -> 2 -> 1 for remaining frames
    for (const stride of [8, 4, 2, 1]) {
      for (let i = 0; i < manifest.count; i += stride) {
        push(i);
      }
    }

    return { order, priorityCount };
  }

  private streamQueue(order: number[], priorityCount: number) {
    this.priorityTarget = priorityCount;

    const loadOne = async (idx: number) => {
      const pad = String(idx).padStart(3, '0');
      const src = `./frames/${this.dir}/f${pad}.webp`;
      let bmp = await decodeImageSafe(src, 8000);
      if (!bmp) {
        bmp = await decodeImageSafe(`${src}?r=1`, 8000);
      }
      if (bmp) {
        this.images[idx] = bmp;
      }
      this.loadedCount += 1;
      this.emit();
    };

    const startLazyRemaining = () => {
      if (this.bgStarted) return;
      this.bgStarted = true;
      let cursor = priorityCount;
      const concurrency = 1;
      const worker = async () => {
        while (cursor < order.length) {
          if (this.scrollBusy) {
            await new Promise((r) => window.setTimeout(r, 140));
            continue;
          }
          const idx = order[cursor++];
          await loadOne(idx);
          await new Promise((r) => window.setTimeout(r, 16));
        }
      };
      for (let i = 0; i < Math.min(concurrency, Math.max(0, order.length - priorityCount)); i++) {
        void worker();
      }
    };
    this.bgStarter = startLazyRemaining;

    // Decode Hero + About priority bitmaps at up to 8x concurrency before starting smooth background trickle
    let priCursor = 0;
    let priDone = 0;
    const priWorkers = Array.from({ length: Math.min(8, priorityCount) }, async () => {
      while (priCursor < priorityCount) {
        const idx = order[priCursor++];
        await loadOne(idx);
        priDone += 1;
        if (priDone === priorityCount) {
          // Wait for preloader + hero intro + initial scroll settling before streaming remaining frames
          window.setTimeout(startLazyRemaining, 8000);
        }
      }
    });
    void priWorkers;
  }

  getShotForFrame(index: number): ManifestShot | null {
    if (!this.manifest || this.manifest.shots.length === 0) return null;
    const clamped = Math.max(0, Math.min(this.manifest.count - 1, Math.round(index)));
    for (const shot of this.manifest.shots) {
      if (clamped >= shot.from && clamped <= shot.to) {
        return shot;
      }
    }
    return this.manifest.shots[this.manifest.shots.length - 1];
  }

  getFrame(index: number, shotHint?: ManifestShot | null): ResolvedFrame | null {
    if (!this.manifest) return null;
    const shot = shotHint ?? this.getShotForFrame(index);
    if (!shot) return null;

    const clamped = Math.max(shot.from, Math.min(shot.to, index));
    const direct = this.images[clamped];
    if (direct) {
      return { img: direct, shot, index: clamped };
    }

    // Fallback to nearest loaded frame in the same shot
    const maxSpan = Math.max(clamped - shot.from, shot.to - clamped);
    for (let d = 1; d <= maxSpan; d++) {
      const left = clamped - d;
      if (left >= shot.from && this.images[left]) {
        return { img: this.images[left]!, shot, index: left };
      }
      const right = clamped + d;
      if (right <= shot.to && this.images[right]) {
        return { img: this.images[right]!, shot, index: right };
      }
    }

    return null;
  }
}

export const frameLoader = new FrameLoader();
