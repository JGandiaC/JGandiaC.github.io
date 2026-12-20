"use client";

import type { MotionValue } from "motion/react";
import { useEffect, useRef } from "react";

type Particle = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  rot: number;
  spin: number;
  phase: number;
  depth: number;
  petal: boolean;
  alpha: number;
};

type Props = {
  className?: string;
  /** Smoothed pointer (-1…1), read inside the loop: no React render per frame. */
  pointerX?: MotionValue<number>;
  /** 0…1 share of particles that are red petals. */
  petals?: number;
  density?: number;
};

/** Ash and higanbana petals drifting on a single 2D canvas. Pauses when hidden or off-screen. */
export default function AshCanvas({ className, pointerX, petals = 0.22, density = 1 }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let w = 0;
    let h = 0;
    let dpr = 1;
    let budget = 0;
    let particles: Particle[] = [];
    let raf = 0;
    let last = 0;
    let visible = true;
    let slowFrames = 0;

    const spawn = (anywhere: boolean): Particle => {
      const petal = Math.random() < petals;
      const depth = 0.35 + Math.random() * 0.65;
      return {
        x: Math.random() * w,
        y: anywhere ? Math.random() * h : petal ? -12 : h + 8,
        vx: (Math.random() - 0.3) * 12 * depth,
        // petals fall, ash rises on the warm air
        vy: petal ? (10 + Math.random() * 16) * depth : -(6 + Math.random() * 14) * depth,
        size: petal ? 3 + Math.random() * 3.5 * depth : 0.6 + Math.random() * 1.6 * depth,
        rot: Math.random() * Math.PI * 2,
        spin: (Math.random() - 0.5) * 1.6,
        phase: Math.random() * Math.PI * 2,
        depth,
        petal,
        alpha: petal ? 0.55 + Math.random() * 0.35 : 0.25 + Math.random() * 0.5,
      };
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = rect.width;
      h = rect.height;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      // Budget scales with area and device: ~25 on phones, up to 110 on large screens.
      const cores = navigator.hardwareConcurrency || 4;
      budget = Math.round(Math.min(110, Math.max(24, (w * h) / 16000)) * (cores <= 4 ? 0.6 : 1) * density);
      particles = particles.slice(0, budget);
      while (particles.length < budget) particles.push(spawn(true));
    };

    const drawPetal = (p: Particle) => {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.scale(1, 0.45 + 0.35 * Math.sin(p.phase)); // tumbling
      ctx.beginPath();
      ctx.moveTo(-p.size, 0);
      ctx.bezierCurveTo(-p.size * 0.3, -p.size * 0.9, p.size * 0.7, -p.size * 0.5, p.size * 1.3, 0);
      ctx.bezierCurveTo(p.size * 0.7, p.size * 0.35, -p.size * 0.3, p.size * 0.6, -p.size, 0);
      ctx.fillStyle = `rgba(${p.depth > 0.7 ? "220,38,38" : "153,27,27"},${p.alpha})`;
      ctx.fill();
      ctx.restore();
    };

    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000 || 0.016);
      last = now;

      // Adaptive budget: shed particles when frames keep running long.
      slowFrames = dt > 0.024 ? slowFrames + 1 : Math.max(0, slowFrames - 1);
      if (slowFrames > 30 && budget > 16) {
        budget = Math.round(budget * 0.75);
        particles.length = Math.min(particles.length, budget);
        slowFrames = 0;
      }

      const wind = (pointerX?.get() ?? 0) * 14;
      ctx.clearRect(0, 0, w, h);
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.phase += dt * (p.petal ? 2.2 : 1.1);
        p.rot += p.spin * dt;
        p.x += (p.vx + Math.sin(p.phase) * (p.petal ? 14 : 6) + wind * p.depth) * dt;
        p.y += p.vy * dt;
        if (p.y < -16 || p.y > h + 16 || p.x < -24 || p.x > w + 24) {
          particles[i] = spawn(false);
          continue;
        }
        if (p.petal) drawPetal(p);
        else {
          const flicker = 0.75 + 0.25 * Math.sin(p.phase * 3);
          ctx.fillStyle = `rgba(203,213,225,${p.alpha * flicker})`;
          ctx.fillRect(p.x, p.y, p.size, p.size);
        }
      }
      raf = requestAnimationFrame(frame);
    };

    const run = () => {
      cancelAnimationFrame(raf);
      if (visible && !document.hidden) {
        last = performance.now();
        raf = requestAnimationFrame(frame);
      }
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      run();
    });
    io.observe(canvas);
    document.addEventListener("visibilitychange", run);
    run();

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", run);
    };
  }, [pointerX, petals, density]);

  return <canvas ref={ref} className={className} aria-hidden="true" />;
}
