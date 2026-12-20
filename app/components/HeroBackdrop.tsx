"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { webglAvailable } from "./webgl";

const HeroField = dynamic(() => import("./HeroField"), { ssr: false });

/** Ambient layer behind the hero: CSS glow plus a 3D lattice. Both pause when the hero leaves the viewport. */
export default function HeroBackdrop() {
  const ref = useRef<HTMLDivElement>(null);
  const [gl, setGl] = useState(false);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) setGl(webglAvailable());
    const io = new IntersectionObserver(([e]) => {
      el.classList.toggle("paused", !e.isIntersecting);
      setVisible(e.isIntersecting);
    });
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
      {gl && <HeroField active={visible} />}
    </div>
  );
}
