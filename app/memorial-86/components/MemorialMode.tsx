"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useMemo, useRef } from "react";
import type { MemorialAudio } from "../hooks/useMemorialAudio";
import { useMemorialTimeline } from "../hooks/useMemorialTimeline";
import { createRng } from "../lib/random";
import { type Fallen, formatDay } from "../lib/records";
import styles from "../memorial.module.css";
import AshCanvas from "./AshCanvas";
import { Sky } from "./Landscape";
import MusicPlayer from "./MusicPlayer";

type Props = {
  records: Fallen[];
  audio: MemorialAudio;
  onExit: () => void;
};

/** Contemplation: the room darkens, the fog lifts, and the names surface one by one with the music. */
export default function MemorialMode({ records, audio, onExit }: Props) {
  const reduce = useReducedMotion();
  const exitRef = useRef<HTMLButtonElement>(null);
  const shown = useMemorialTimeline({
    active: true,
    total: records.length,
    getTime: audio.getTime,
    playing: audio.playing,
    duration: audio.duration,
  });

  useEffect(() => {
    exitRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onExit();
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [onExit]);

  // Each name gets a seeded place in the sky, kept clear of the central caption.
  const stars = useMemo(
    () =>
      records.map((r) => {
        const rng = createRng(r.seed ^ 0x2545f491);
        const left = rng.next() > 0.5;
        return { id: r.id, name: r.name, x: left ? rng.range(5, 34) : rng.range(62, 92), y: rng.range(9, 78) };
      }),
    [records],
  );

  const current = shown > 0 ? records[shown - 1] : null;
  const done = shown >= records.length && records.length > 0;
  const slow = reduce ? 0.01 : 1;

  return (
    <motion.div
      className={styles.mode}
      role="dialog"
      aria-modal="true"
      aria-label="Modo memorial"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 2.4 * slow, ease: "easeInOut" }}
    >
      <motion.div className={styles.modeSky} initial={{ opacity: 0.25 }} animate={{ opacity: 1 }} transition={{ duration: 16 * slow, ease: "easeOut" }}>
        <Sky className={styles.fill} />
      </motion.div>
      <motion.div className={`${styles.fog} ${styles.modeFog}`} initial={{ opacity: 0.9 }} animate={{ opacity: 0.08 }} transition={{ duration: 20 * slow, ease: "easeInOut" }} aria-hidden="true" />
      <AshCanvas className={styles.particles} petals={0.5} density={0.35} />

      <ol className={styles.modeNames} aria-label="Nombres recordados">
        {stars.slice(0, shown).map((s, i) => (
          <motion.li
            key={s.id}
            style={{ left: `${s.x}%`, top: `${s.y}%` }}
            initial={{ opacity: 0, scale: reduce ? 1 : 0.94 }}
            animate={{ opacity: i === shown - 1 ? 0.95 : 0.4, scale: 1 }}
            transition={{ duration: 3 * slow, ease: "easeOut" }}
          >
            {s.name}
          </motion.li>
        ))}
      </ol>

      <div className={styles.modeCaption} aria-live="polite">
        <AnimatePresence mode="wait">
          {done ? (
            <motion.p key="end" className={styles.modeEnd} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 4 * slow, delay: 2 * slow }}>
              Recordados. Todos ellos.
            </motion.p>
          ) : current ? (
            <motion.div
              key={current.id}
              initial={{ opacity: 0, y: reduce ? 0 : 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: reduce ? 0 : -8 }}
              transition={{ duration: 1.6 * slow, ease: "easeInOut" }}
            >
              <p className={styles.modeName}>{current.name}</p>
              <p className={styles.modeDate}>{formatDay(current.date)}</p>
            </motion.div>
          ) : (
            <motion.p key="wait" className={styles.modeWait} initial={{ opacity: 0 }} animate={{ opacity: 0.7 }} exit={{ opacity: 0 }}>
              {records.length ? "Guardemos silencio." : "No hay nombres que recordar todavía."}
            </motion.p>
          )}
        </AnimatePresence>
      </div>

      <button ref={exitRef} type="button" className={styles.modeExit} onClick={onExit}>
        Salir del modo memorial <kbd>Esc</kbd>
      </button>
      <MusicPlayer audio={audio} compact />
    </motion.div>
  );
}
