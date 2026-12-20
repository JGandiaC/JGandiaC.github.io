"use client";

import { animate, type MotionValue, motion, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform, useVelocity } from "motion/react";
import { memo, useRef } from "react";
import type { Pointer } from "../hooks/usePointerParallax";
import { createRng } from "../lib/random";
import type { Fallen } from "../lib/records";
import styles from "../memorial.module.css";
import DogTag from "./DogTag";

type TagProps = {
  record: Fallen;
  flowers: number;
  order: number;
  pointerX: MotionValue<number>;
  progress: MotionValue<number>;
  wind: MotionValue<number>;
  onOpen: (id: string) => void;
};

const HangingTag = memo(function HangingTag({ record, flowers, order, pointerX, progress, wind, onOpen }: TagProps) {
  const reduce = useReducedMotion();
  const cellRef = useRef<HTMLLIElement>(null);
  const rotate = useMotionValue(0);

  const rng = createRng(record.seed ^ 0x9e3779b9);
  const depth = rng.int(0, 2);
  const chain = Math.round(rng.range(30, 120));
  const jitter = rng.range(-5, 5);
  const swayDur = rng.range(5.5, 9);
  const swayDelay = rng.range(-9, 0);
  const gust = rng.range(0.6, 1.35);
  const candleDelay = rng.range(-3, 0);

  // Reflection band follows the cursor across the tag face.
  const sheenX = useTransform(pointerX, (cx) => {
    const el = cellRef.current;
    if (cx < 0 || !el) return -60;
    const r = el.getBoundingClientRect();
    const rel = (cx - (r.left + r.width / 2)) / Math.max(320, window.innerWidth * 0.5);
    return Math.max(-70, Math.min(150, 40 + rel * 120));
  });
  const windRotate = useTransform(wind, (w) => w * gust);
  const y = useTransform(progress, [0, 1], reduce ? [0, 0] : [depth * 36, -depth * 36]);

  // Damped pendulum: the cursor gives the tag a push, the spring lets it settle.
  const push = (velocity: number) => {
    if (reduce) return;
    animate(rotate, 0, { type: "spring", velocity: Math.max(-90, Math.min(90, velocity)), stiffness: 26, damping: 2.6, mass: 1 });
  };

  return (
    <motion.li
      ref={cellRef}
      className={styles.cell}
      data-depth={depth}
      initial={reduce ? false : { opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "0px 0px -8% 0px" }}
      transition={{ duration: 1.1, delay: (order % 6) * 0.08, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className={styles.niche} aria-hidden="true">
        <span className={styles.nicheGlow} />
        <span className={styles.nail} />
        <span className={styles.candle} style={{ animationDelay: `${candleDelay.toFixed(2)}s` }}>
          <span className={styles.candleFlame} style={{ animationDelay: `${candleDelay.toFixed(2)}s` }} />
        </span>
      </div>
      <motion.div className={styles.depthWrap} style={{ y, x: jitter }}>
        <motion.div className={styles.windWrap} style={{ rotate: windRotate }}>
          <div className={styles.sway} style={{ animationDuration: `${swayDur.toFixed(1)}s`, animationDelay: `${swayDelay.toFixed(1)}s` }}>
            <motion.button
              type="button"
              className={styles.tagButton}
              style={{ rotate }}
              onPointerEnter={(e) => push(e.movementX * 9 || (e.nativeEvent.offsetX < 60 ? 30 : -30))}
              onFocus={() => push(24)}
              onClick={() => onOpen(record.id)}
              aria-label={`Abrir la chapa de ${record.name}${record.example ? " (ejemplo)" : ""}`}
            >
              <DogTag name={record.name} date={record.date} seed={record.seed} chain={chain} sheenX={sheenX} engrave="view" />
            </motion.button>
          </div>
        </motion.div>
        <div className={styles.tagMeta}>
          {record.example && <span className={styles.badge}>Ejemplo</span>}
          {record.origin === "personal" && <span className={`${styles.badge} ${styles.badgePersonal}`}>Personal</span>}
          {flowers > 0 && (
            <span className={styles.flowerCount} aria-label={`${flowers} flores`}>
              <span aria-hidden="true">✿</span> {flowers}
            </span>
          )}
        </div>
      </motion.div>
    </motion.li>
  );
});

type FieldProps = {
  records: Fallen[];
  flowers: Record<string, number>;
  pointer: Pointer;
  status: "loading" | "ready" | "error";
  onOpen: (id: string) => void;
};

export default function TagField({ records, flowers, pointer, status, onOpen }: FieldProps) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  // Scrolling is the wind: fast scrolls swing every tag, then the springs settle them.
  const { scrollY } = useScroll();
  const velocity = useVelocity(scrollY);
  const gustTarget = useTransform(velocity, [-3000, 0, 3000], reduce ? [0, 0, 0] : [9, 0, -9]);
  const wind = useSpring(gustTarget, { stiffness: 38, damping: 5, mass: 1.2 });

  return (
    <div ref={ref}>
      {status === "error" && (
        <p className={styles.notice} role="status">
          No se pudo cargar el registro oficial. Se muestran solo los registros personales.
        </p>
      )}
      {records.length === 0 ? (
        <p className={styles.empty} role="status">
          {status === "loading" ? "Desenterrando los nombres…" : "Aún no hay nombres en este campo."}
        </p>
      ) : (
        <ul className={styles.field} aria-label="Chapas de los caídos">
          {records.map((r, i) => (
            <HangingTag
              key={r.id}
              record={r}
              flowers={flowers[r.id] ?? 0}
              order={i}
              pointerX={pointer.clientX}
              progress={scrollYProgress}
              wind={wind}
              onOpen={onOpen}
            />
          ))}
        </ul>
      )}
    </div>
  );
}
