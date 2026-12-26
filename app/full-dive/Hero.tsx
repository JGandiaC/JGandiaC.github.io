"use client";

import { useEffect, useState } from "react";
import { webglAvailable } from "../components/webgl";
import { Funnel } from "./figures";
import type { Lang } from "./content";
import s from "./fulldive.module.css";

import HeroScene from "./HeroScene";

/** The 3D field when the browser can draw it, the flat funnel when it cannot.
    Both carry the same argument, so nothing is lost by falling back. */
export default function Hero({ lang }: { lang: Lang }) {
  // The scene mounts only after the first client render: the export is
  // prerendered without it, so there is no server-side WebGL to go wrong.
  const [gl, setGl] = useState<boolean | null>(null);
  const [reduce, setReduce] = useState(false);

  useEffect(() => {
    setGl(webglAvailable());
    setReduce(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }, []);

  if (gl === null) return <div className={s.heroScene} aria-hidden="true" />;
  if (!gl) return <Funnel lang={lang} />;
  return (
    <div className={s.heroScene} role="img"
      aria-label={lang === "es"
        ? "Campo tridimensional de tráfico aferente que viaja hacia una membrana; casi nada la cruza, y al otro lado solo quedan siete percepciones"
        : "Three-dimensional field of afferent traffic travelling toward a membrane; almost none of it crosses, and only seven percepts remain on the far side"}>
      <HeroScene reduce={reduce} />
    </div>
  );
}
