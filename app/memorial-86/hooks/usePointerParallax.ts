"use client";

import { type MotionValue, useMotionValue, useReducedMotion, useSpring } from "motion/react";
import { useEffect, useMemo } from "react";

export type Pointer = {
  /** -1 (left) … 1 (right), spring-smoothed. */
  x: MotionValue<number>;
  /** -1 (top) … 1 (bottom), spring-smoothed. */
  y: MotionValue<number>;
  /** Raw viewport x in px, for reflections. */
  clientX: MotionValue<number>;
  /** Raw viewport y in px. */
  clientY: MotionValue<number>;
};

/**
 * Window-wide pointer position as motion values: consumers bind them to transforms,
 * so moving the cursor never triggers a React render.
 */
export function usePointerParallax(): Pointer {
  const reduce = useReducedMotion();
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const clientX = useMotionValue(-1);
  const clientY = useMotionValue(-1);
  const x = useSpring(rawX, { stiffness: 40, damping: 18, mass: 0.8 });
  const y = useSpring(rawY, { stiffness: 40, damping: 18, mass: 0.8 });

  useEffect(() => {
    if (reduce) return;
    const onMove = (e: PointerEvent) => {
      rawX.set((e.clientX / window.innerWidth) * 2 - 1);
      rawY.set((e.clientY / window.innerHeight) * 2 - 1);
      clientX.set(e.clientX);
      clientY.set(e.clientY);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [reduce, rawX, rawY, clientX, clientY]);

  // Stable identity: consumers (WebGL stage, layers) subscribe once, never on every render.
  return useMemo(() => ({ x, y, clientX, clientY }), [x, y, clientX, clientY]);
}
