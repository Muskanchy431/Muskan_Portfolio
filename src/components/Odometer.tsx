import { forwardRef, useEffect, useImperativeHandle, useMemo, useRef, useState } from 'react';

export interface OdometerHandle {
  setProgress: (p: number) => void;
}

interface OdometerProps {
  from?: number;
  to: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  className?: string;
  outline?: boolean;
}

const DIGITS = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9', '0'];

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

export const Odometer = forwardRef<OdometerHandle, OdometerProps>(
  ({ from = 0, to, decimals = 0, prefix = '', suffix = '', className = '', outline = false }, ref) => {
    const colRefs = useRef<(HTMLSpanElement | null)[]>([]);
    const lastPRef = useRef(-1);
    const pendingPRef = useRef<number | null>(null);
    const lastOffsetsRef = useRef<number[]>([]);
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
      setMounted(true);
    }, []);

    const { places, formattedChars } = useMemo(() => {
      const targetStr = to.toFixed(decimals);
      const fromStr = from.toFixed(decimals);
      const len = Math.max(targetStr.length, fromStr.length);
      const padded = targetStr.padStart(len, '0');
      const dotIdx = padded.indexOf('.');
      const chars: { char: string; isDigit: boolean; place: number; isLowest: boolean }[] = [];

      // Count digits after dot to determine powers of 10
      const fracDigits = dotIdx >= 0 ? padded.length - dotIdx - 1 : 0;
      let digitPower = padded.replace('.', '').length - 1 - fracDigits;

      for (let i = 0; i < padded.length; i++) {
        const ch = padded[i];
        if (ch === '.') {
          chars.push({ char: '.', isDigit: false, place: 0, isLowest: false });
        } else {
          const place = Math.pow(10, digitPower);
          const isLowest = i === padded.length - 1;
          chars.push({ char: ch, isDigit: true, place, isLowest });
          digitPower -= 1;
        }
      }

      return { places: chars, formattedChars: chars };
    }, [from, to, decimals]);

    const applyProgress = (rawP: number) => {
      const p = Math.max(0, Math.min(1, rawP));
      pendingPRef.current = p;
      if (Math.abs(p - lastPRef.current) < 1e-4) return;
      lastPRef.current = p;
      const val = from + (to - from) * p;
      const lowestPlace = places.find((c) => c.isLowest)?.place ?? 1;
      // Work in integer units of the lowest place to avoid floating point drift
      const units = val / lowestPlace;

      let digitIdx = 0;
      for (let i = 0; i < formattedChars.length; i++) {
        const item = formattedChars[i];
        if (!item.isDigit) continue;
        const colIdx = digitIdx++;
        const el = colRefs.current[colIdx];
        if (!el) continue;

        const ratio = Math.round(item.place / lowestPlace);
        const pos = units / ratio;
        const whole = Math.floor(pos + 1e-7);
        const frac = Math.max(0, pos - whole);

        let offsetDigit: number;
        if (p >= 0.999) {
          offsetDigit = whole % 10;
        } else if (item.isLowest) {
          // Lowest digit snaps cleanly with smoothstep 0.55..1
          const snap = frac < 0.55 ? 0 : smoothstep(0.55, 1.0, frac);
          offsetDigit = (whole % 10) + snap;
        } else {
          // Higher digits only begin rolling during the 9 -> 0 carry window
          const carry = frac < 0.9 ? 0 : smoothstep(0.9, 1.0, frac);
          offsetDigit = (whole % 10) + carry;
        }

        if (Math.abs((lastOffsetsRef.current[colIdx] ?? -1) - offsetDigit) < 1e-3) {
          continue;
        }
        lastOffsetsRef.current[colIdx] = offsetDigit;
        el.style.transform = `translate3d(0, ${(-offsetDigit * 100) / DIGITS.length}%, 0)`;
      }
    };

    useEffect(() => {
      if (mounted && pendingPRef.current !== null) {
        lastPRef.current = -1;
        applyProgress(pendingPRef.current);
      }
    });

    useImperativeHandle(
      ref,
      () => ({
        setProgress(rawP: number) {
          applyProgress(rawP);
        },
      }),
      [from, to, places, formattedChars]
    );

    let dCounter = 0;
    const accessibleText = `${prefix}${to.toFixed(decimals)}${suffix}`;

    return (
      <span
        className={`odometer ${outline ? 'odometer--outline' : ''} ${className}`}
        aria-label={accessibleText}
      >
        <span className="sr-only">{accessibleText}</span>
        {mounted && (
          <>
            {prefix && (
              <span className="odometer__prefix" aria-hidden="true">
                {prefix}
              </span>
            )}
            {formattedChars.map((item, idx) => {
              if (!item.isDigit) {
                return (
                  <span key={`dot-${idx}`} className="odometer__sep" aria-hidden="true">
                    {item.char}
                  </span>
                );
              }
              const myIdx = dCounter++;
              return (
                <span key={`col-${idx}`} className="odometer__window" aria-hidden="true">
                  <span
                    className="odometer__track"
                    ref={(el) => {
                      colRefs.current[myIdx] = el;
                    }}
                  >
                    {DIGITS.map((d, di) => (
                      <span key={di} className="odometer__digit">
                        {d}
                      </span>
                    ))}
                  </span>
                </span>
              );
            })}
            {suffix && (
              <span className="odometer__suffix" aria-hidden="true">
                {suffix}
              </span>
            )}
          </>
        )}
      </span>
    );
  }
);

Odometer.displayName = 'Odometer';
