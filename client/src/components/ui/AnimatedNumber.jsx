import { useEffect, useRef, useState } from 'react';
import { formatPoints } from '../../utils/format.js';

/**
 * Shows a number that rolls to its new value whenever it changes, so a total
 * visibly responds to what was just typed. Respects "reduce motion".
 */
export default function AnimatedNumber({ value, format = formatPoints, duration = 320 }) {
  const [shown, setShown] = useState(value);
  const shownRef = useRef(value);

  useEffect(() => {
    const from = shownRef.current;
    if (from === value) return undefined;

    const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduceMotion) {
      shownRef.current = value;
      setShown(value);
      return undefined;
    }

    let frame;
    const startedAt = performance.now();
    const step = (now) => {
      const progress = Math.min(1, (now - startedAt) / duration);
      const eased = 1 - (1 - progress) ** 3;
      // Whole numbers on the way, the exact value at the end.
      const current = progress === 1 ? value : Math.round(from + (value - from) * eased);
      shownRef.current = current;
      setShown(current);
      if (progress < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);

    return () => cancelAnimationFrame(frame);
  }, [value, duration]);

  return format(shown);
}