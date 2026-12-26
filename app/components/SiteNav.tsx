"use client";

import { useEffect, useState } from "react";

const LINKS = [
  { id: "perfil", label: "Perfil" },
  { id: "ia", label: "IA generativa" },
  { id: "casos", label: "Casos" },
  { id: "trabajo", label: "Trabajo" },
  { id: "principios", label: "Cómo trabajo" },
  { id: "stack", label: "Tecnologías" },
  { id: "actividad", label: "Actividad" },
];

/** Sticky section nav: appears after the hero and marks the section being read. */
export default function SiteNav() {
  const [active, setActive] = useState<string | null>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const sections = LINKS.map((l) => document.getElementById(l.id)?.closest("section")).filter((s): s is HTMLElement => !!s);
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(e.target.querySelector("h2")?.id ?? null);
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    sections.forEach((s) => io.observe(s));
    const hero = document.querySelector(".hero");
    const heroIo = new IntersectionObserver(([e]) => setShown(!e.isIntersecting), { rootMargin: "-30% 0px 0px 0px" });
    if (hero) heroIo.observe(hero);
    return () => {
      io.disconnect();
      heroIo.disconnect();
    };
  }, []);

  return (
    <nav className={`site-nav${shown ? " shown" : ""}`} aria-label="Secciones">
      <a className="site-nav-home" href="#top" aria-label="Volver arriba">
        JG
      </a>
      <ul>
        {LINKS.map((l) => (
          <li key={l.id}>
            <a href={`#${l.id}`} aria-current={active === l.id ? "location" : undefined}>
              {l.label}
            </a>
          </li>
        ))}
        <li>
          <a href="/memorial-86/" className="site-nav-extra" aria-label="Memorial 86">
            86
          </a>
        </li>
        <li>
          <a href="/full-dive/" className="site-nav-extra" aria-label="Full dive, investigación">
            I+D
          </a>
        </li>
      </ul>
    </nav>
  );
}
