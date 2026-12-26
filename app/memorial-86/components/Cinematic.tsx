"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useState } from "react";
import type { Fallen } from "../lib/records";
import styles from "../memorial.module.css";

const EASE = [0.22, 1, 0.36, 1] as const;

/* ------------------------------------------------------------------ emblem */

/** Original squadron patch: shield, a spider lily and the 86, drawn on reveal. */
export function Emblem({ className, play = true }: { className?: string; play?: boolean }) {
  const reduce = useReducedMotion();
  const anim = (delay: number, from: Record<string, number> = { opacity: 0 }) =>
    reduce ? {} : { initial: from, animate: play ? { opacity: 1, pathLength: 1, scale: 1 } : from, transition: { delay, duration: 1.2, ease: EASE } };
  const shield = "M50 4 L90 16 V50 C90 74 72 88 50 96 C28 88 10 74 10 50 V16Z";
  return (
    <svg className={className} viewBox="0 0 100 100" aria-hidden="true" focusable="false">
      <motion.path d={shield} fill="#0b0c11" stroke="#64748b" strokeWidth="1.2" {...anim(0.1, { pathLength: 0, opacity: 0 })} />
      <motion.path d="M50 10 L84 20 V50 C84 70 69 82 50 89 C31 82 16 70 16 50 V20Z" fill="none" stroke="#dc2626" strokeWidth="0.5" strokeDasharray="1.5 1.5" {...anim(0.4)} />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <motion.path
          key={i}
          d="M50 40 C55 37 62 36 66 39 C64 40 60 40 56 41"
          fill="none"
          stroke="#dc2626"
          strokeWidth="1.6"
          strokeLinecap="round"
          transform={`rotate(${i * 60 - 30} 50 40)`}
          {...anim(0.7 + i * 0.08, { pathLength: 0, opacity: 0 })}
        />
      ))}
      <motion.circle cx="50" cy="40" r="2.2" fill="#f87171" {...anim(1.2)} />
      <motion.text x="50" y="74" textAnchor="middle" fill="#f1f5f9" fontSize="19" style={{ fontFamily: "var(--m86-serif), serif" }} {...anim(1.3, { opacity: 0, scale: 0.8 })}>
        86
      </motion.text>
    </svg>
  );
}

/* --------------------------------------------------------- opening sequence */

const INTRO_KEY = "memorial86:intro";
const LINES = [
  "SECTOR 86",
  "La República anunció una guerra sin bajas.",
  "Los que caían aquí no contaban como personas.",
  "Nosotros sí los contamos.",
];

/** Anime-style cold open, once per session. Click, Enter or Esc skips it. */
export function IntroSequence({ onDone }: { onDone: () => void }) {
  const reduce = useReducedMotion();
  const [visible, setVisible] = useState<boolean | null>(null);
  const [line, setLine] = useState(0);

  useEffect(() => {
    let seen = false;
    try {
      seen = sessionStorage.getItem(INTRO_KEY) === "1";
      sessionStorage.setItem(INTRO_KEY, "1");
    } catch {
      /* private mode: just play it */
    }
    if (seen || reduce) {
      setVisible(false);
      onDone();
    } else setVisible(true);
  }, [onDone, reduce]);

  useEffect(() => {
    if (!visible) return;
    if (line >= LINES.length) {
      const t = setTimeout(() => setVisible(false), 900);
      return () => clearTimeout(t);
    }
    const t = setTimeout(() => setLine((l) => l + 1), line === 0 ? 1700 : 1900);
    return () => clearTimeout(t);
  }, [visible, line]);

  useEffect(() => {
    if (!visible) return;
    const skip = (e: KeyboardEvent) => (e.key === "Escape" || e.key === "Enter") && setVisible(false);
    document.addEventListener("keydown", skip);
    return () => document.removeEventListener("keydown", skip);
  }, [visible]);

  return (
    <AnimatePresence onExitComplete={onDone}>
      {visible && (
        <motion.div
          className={styles.intro}
          role="presentation"
          onClick={() => setVisible(false)}
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 1.4, ease: "easeInOut" }}
        >
          <motion.span className={styles.introLine} initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: 1.6, ease: EASE }} />
          <div className={styles.introText}>
            <AnimatePresence mode="wait">
              {line < LINES.length && (
                <motion.p
                  key={line}
                  className={line === 0 ? styles.introTitle : styles.introSub}
                  initial={{ opacity: 0, y: 10, scale: line === 0 ? 1.12 : 1 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.9, ease: EASE }}
                >
                  {LINES[line]}
                </motion.p>
              )}
            </AnimatePresence>
          </div>
          <motion.span
            className={styles.introFlash}
            initial={{ opacity: 0 }}
            animate={line >= LINES.length ? { opacity: [0, 0.9, 0] } : { opacity: 0 }}
            transition={{ duration: 0.9 }}
          />
          <button type="button" className={styles.introSkip} onClick={() => setVisible(false)}>
            Saltar
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/* --------------------------------------------------------------- titles */

/** Word-by-word rise from behind a mask, triggered on scroll. */
export function SplitTitle({ text, className, id }: { text: string; className?: string; id?: string }) {
  const reduce = useReducedMotion();
  // The heading drives the reveal: each word sits clipped inside its mask, so it never "enters view" on its own.
  return (
    <motion.h2
      id={id}
      className={className}
      aria-label={text}
      initial={reduce ? false : "hidden"}
      whileInView="shown"
      viewport={{ once: true, margin: "0px 0px -10% 0px" }}
    >
      {text.split(" ").map((w, i) => (
        <span key={i} className={styles.wordMask} aria-hidden="true">
          <motion.span
            className={styles.word}
            variants={{ hidden: { y: "110%", rotate: 4 }, shown: { y: "0%", rotate: 0 } }}
            transition={{ delay: i * 0.09, duration: 1, ease: EASE }}
          >
            {w}
          </motion.span>
        </span>
      ))}
    </motion.h2>
  );
}

/** Anime episode title card between sections. */
export function TitleCard({ numeral, title, caption }: { numeral: string; title: string; caption: string }) {
  const reduce = useReducedMotion();
  const vp = { once: true, margin: "0px 0px -15% 0px" };
  const t = (delay: number, duration = 1.2) => ({ delay, duration, ease: EASE });
  return (
    <div className={styles.card} aria-hidden="true">
      <motion.span className={styles.cardSlash} initial={reduce ? false : { scaleX: 0 }} whileInView={{ scaleX: 1 }} viewport={vp} transition={t(0, 1.4)} />
      <motion.span
        className={styles.cardNumeral}
        initial={reduce ? false : { opacity: 0, x: -60 }}
        whileInView={{ opacity: 1, x: 0 }}
        viewport={vp}
        transition={t(0.2, 1.6)}
      >
        {numeral}
      </motion.span>
      <div className={styles.cardBody}>
        <motion.span className={styles.cardRule} initial={reduce ? false : { scaleX: 0 }} whileInView={{ scaleX: 1 }} viewport={vp} transition={t(0.4)} />
        <motion.p className={styles.cardTitle} initial={reduce ? false : { opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={vp} transition={t(0.6)}>
          {title}
        </motion.p>
        <motion.p className={styles.cardCaption} initial={reduce ? false : { opacity: 0 }} whileInView={{ opacity: 1 }} viewport={vp} transition={t(1)}>
          {caption}
        </motion.p>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------- roll call */

/** Endless roll call of the names, two rows moving in opposite directions. */
export function RollCall({ records }: { records: Fallen[] }) {
  if (!records.length) return null;
  const names = records.map((r) => r.name.toUpperCase());
  const filled: string[] = [];
  while (filled.length < 14) filled.push(...names);
  const row = (items: string[], reverse: boolean) => (
    <div className={`${styles.rollRow} ${reverse ? styles.rollReverse : ""}`}>
      {[0, 1].map((copy) => (
        <ul key={copy} className={styles.rollTrack} aria-hidden={copy === 1 || undefined}>
          {items.map((n, i) => (
            <li key={i}>
              <span className={styles.rollMark}>◆</span> {n}
            </li>
          ))}
        </ul>
      ))}
    </div>
  );
  return (
    <section className={styles.roll} aria-label="Lista de caídos">
      {row(filled, false)}
      {row([...filled].reverse(), true)}
    </section>
  );
}
