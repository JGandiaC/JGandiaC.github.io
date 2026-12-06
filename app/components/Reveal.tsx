"use client";

import { useEffect } from "react";

const SELECTOR = "main .band h2, .stack > div";

/**
 * Marks headings and stack rows as revealed when they enter the viewport.
 * Content is only hidden once this has run (html.reveal-ready), so it stays visible without JS.
 */
export default function Reveal() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const els = Array.from(document.querySelectorAll<HTMLElement>(SELECTOR));
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            e.target.classList.add("in");
            io.unobserve(e.target);
          }
        }
      },
      { rootMargin: "0px 0px -10% 0px" },
    );
    // Rows in the same list reveal in sequence.
    els.forEach((el) => {
      const i = el.parentElement ? Array.from(el.parentElement.children).indexOf(el) : 0;
      el.style.setProperty("--d", `${Math.min(i, 8) * 50}ms`);
      io.observe(el);
    });
    document.documentElement.classList.add("reveal-ready");
    return () => io.disconnect();
  }, []);

  return null;
}
