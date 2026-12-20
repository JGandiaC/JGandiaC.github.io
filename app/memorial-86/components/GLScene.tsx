"use client";

import { type MotionValue, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import type { GLVariant, MemorialGL } from "../gl/memorialGL";
import type { Pointer } from "../hooks/usePointerParallax";

type Props = {
  variant: GLVariant;
  className?: string;
  pointer?: Pointer;
  progress?: MotionValue<number>;
  /** False pauses the render loop (e.g. hidden behind the memorial mode). */
  active?: boolean;
  /** Rendered instead when WebGL is unavailable. */
  fallback?: React.ReactNode;
};

/**
 * Three.js layer, loaded on demand so it never delays the first paint. Renders only while
 * on screen, the tab is visible and `active` is true; one still frame under reduced motion.
 */
export default function GLScene({ variant, className, pointer, progress, active = true, fallback }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);
  const glRef = useRef<MemorialGL | null>(null);
  const activeRef = useRef(active);
  const syncRef = useRef<() => void>(() => {});
  const [failed, setFailed] = useState(false);
  const reduce = useReducedMotion();

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    let disposed = false;
    let onScreen = true;
    const cleanups: (() => void)[] = [];

    const sync = () => {
      const gl = glRef.current;
      if (!gl) return;
      if (reduce) return gl.renderOnce();
      if (onScreen && !document.hidden && activeRef.current) gl.start();
      else gl.stop();
    };
    syncRef.current = sync;

    import("../gl/memorialGL")
      .then(({ createMemorialGL }) => {
        if (disposed) return;
        const gl = createMemorialGL(canvas, variant);
        glRef.current = gl;
        if (pointer) {
          const push = () => gl.setPointer(pointer.x.get(), pointer.y.get());
          cleanups.push(pointer.x.on("change", push), pointer.y.on("change", push));
        }
        if (progress) {
          gl.setScroll(progress.get());
          cleanups.push(progress.on("change", (v) => gl.setScroll(v)));
        }
        sync();
      })
      .catch(() => !disposed && setFailed(true));

    const io = new IntersectionObserver(([e]) => {
      onScreen = e.isIntersecting;
      sync();
    });
    io.observe(canvas);
    document.addEventListener("visibilitychange", sync);

    return () => {
      disposed = true;
      io.disconnect();
      document.removeEventListener("visibilitychange", sync);
      cleanups.forEach((c) => c());
      glRef.current?.dispose();
      glRef.current = null;
    };
  }, [variant, pointer, progress, reduce]);

  useEffect(() => {
    activeRef.current = active;
    syncRef.current();
  }, [active]);

  if (failed) return <>{fallback ?? null}</>;
  return <canvas ref={ref} className={className} aria-hidden="true" />;
}
