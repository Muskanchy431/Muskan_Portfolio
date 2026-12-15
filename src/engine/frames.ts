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
  img: HTMLImageElement;
  shot: ManifestShot;
  index: number;
}

type FrameListener = (loaded: number, total: number) => void;

function decodeImageSafe(src: string, timeoutMs = 6000): Promise<HTMLImageElement | null> {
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
      resolve(ok && img.naturalWidth > 0 ? img : null);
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
  images: (HTMLImageElement | null)[] = [];
  loadedCount = 0;
  totalCount = 0;
  private dir = 'lg';
  private started = false;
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

  private posterTargetCount = 8;

  private emit() {
    for (const fn of this.listeners) {
      fn(this.loadedCount, this.totalCount);
    }
    if (!this.readyFired && this.totalCount > 0) {
      // Unblock Hero immediately once poster frame f000 and shot boundaries are decoded
      const threshold = Math.min(this.posterTargetCount, this.totalCount);
      if (this.images[0] && this.loadedCount >= threshold) {
        this.readyFired = true;
        this.readyResolve?.();
      } else if (this.loadedCount >= Math.max(1, Math.ceil(this.totalCount / 4))) {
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

    const order = this.buildLoadOrder(manifest);
    this.streamQueue(order);

    return manifest;
  }

  waitForQuarter(): Promise<void> {
    return this.readyPromise;
  }

  private buildLoadOrder(manifest: Manifest): number[] {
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

    // Stride order: 8 -> 4 -> 2 -> 1
    for (const stride of [8, 4, 2, 1]) {
      for (let i = 0; i < manifest.count; i += stride) {
        push(i);
      }
    }

    return order;
  }

  private streamQueue(order: number[]) {
    const manifestCount = this.manifest?.shots.length ?? 0;
    const priorityCount = Math.min(order.length, Math.max(2, manifestCount * 2));
    this.posterTargetCount = priorityCount;

    const loadOne = async (idx: number) => {
      const pad = String(idx).padStart(3, '0');
      const src = `./frames/${this.dir}/f${pad}.webp`;
      let img = await decodeImageSafe(src, 5000);
      if (!img) {
        img = await decodeImageSafe(`${src}?r=1`, 5000);
      }
      if (img) {
        this.images[idx] = img;
      }
      this.loadedCount += 1;
      this.emit();
    };

    const startLazyRemaining = () => {
      let cursor = priorityCount;
      const concurrency = this.dir === 'sm' ? 4 : 8;
      const worker = async () => {
        while (cursor < order.length) {
          const idx = order[cursor++];
          await loadOne(idx);
        }
      };
      for (let i = 0; i < Math.min(concurrency, Math.max(0, order.length - priorityCount)); i++) {
        void worker();
      }
    };

    // Load poster + shot boundary frames immediately, then lazy-stream remaining frames in background
    Promise.all(order.slice(0, priorityCount).map((idx) => loadOne(idx))).then(() => {
      const idle = (window as unknown as { requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number }).requestIdleCallback;
      if (typeof idle === 'function') {
        idle(startLazyRemaining, { timeout: 600 });
      } else {
        window.setTimeout(startLazyRemaining, 120);
      }
    });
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
