import { useEffect, useRef } from 'react';
import { director, type DirectorState } from './director';

/**
 * Subscribe to the scroll director without triggering React re-renders.
 * The callback runs once per rAF tick inside gsap.ticker.
 */
export function useDirector(cb: (state: DirectorState) => void) {
  const cbRef = useRef(cb);
  cbRef.current = cb;

  useEffect(() => {
    const unsub = director.subscribe((state) => {
      cbRef.current(state);
    });
    return unsub;
  }, []);
}
