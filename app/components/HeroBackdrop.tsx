"use client";

import { useEffect, useRef } from "react";

// Deterministic particle field so server and client render the same markup.
const PARTICLES = Array.from({ length: 28 }, (_, i) => {
  const r = (n: number) => ((Math.sin(i * 9301 + n * 49297) + 1) / 2);
  return {
    left: `${(r(1) * 100).toFixed(2)}%`,
    top: `${(30 + r(2) * 70).toFixed(2)}%`,
    size: 1 + Math.round(r(3) * 2),
    dur: `${(5 + r(4) * 6).toFixed(1)}s`,
    delay: `${(-r(5) * 10).toFixed(1)}s`,
    tone: ["cyan", "violet", "pink"][i % 3],
  };
});

/** Ambient layer behind the hero. Loops pause whenever the hero leaves the viewport. */
export default function HeroBackdrop() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => el.classList.toggle("paused", !e.isIntersecting));
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div className="backdrop" ref={ref} aria-hidden="true">
      <div className="backdrop-grid" />
      <div className="orb orb-a" />
      <div className="orb orb-b" />
      <div className="orb orb-c" />
      <div className="scanline" />
      {PARTICLES.map((p, i) => (
        <span
          key={i}
          className={`particle ${p.tone}`}
          style={{ left: p.left, top: p.top, width: p.size, height: p.size, animationDuration: p.dur, animationDelay: p.delay }}
        />
      ))}
    </div>
  );
}
