"use client";

import { animate, type MotionValue, motion, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform, useVelocity } from "motion/react";
import { memo, useCallback, useSyncExternalStore } from "react";
import { pushTag, stageReady, tagAnchors } from "../gl/tagBus";
import { createRng } from "../lib/random";
import type { Fallen } from "../lib/records";
import styles from "../memorial.module.css";
import DogTag from "./DogTag";

type TagProps = {
  record: Fallen;
  flowers: number;
  order: number;
  in3d: boolean;
  wind: MotionValue<number>;
  onOpen: (id: string) => void;
};

/**
 * One cell of the grid. With WebGL the button is an invisible anchor the 3D tag is drawn over
 * (it still owns focus, hover and click); without it, the SVG tag swings here instead.
 */
const HangingTag = memo(function HangingTag({ record, flowers, order, in3d, wind, onOpen }: TagProps) {
  const reduce = useReducedMotion();
  const rotate = useMotionValue(0);
  const sheenX = useMotionValue(-60);

  const rng = createRng(record.seed ^ 0x9e3779b9);
  const depth = rng.int(0, 2);
  const chain = Math.round(rng.range(30, 120));
  const swayDur = rng.range(5.5, 9);
  const swayDelay = rng.range(-9, 0);
  const gust = rng.range(0.6, 1.35);
  const windRotate = useTransform(wind, (w) => w * gust);

  const anchor = useCallback(
    (el: HTMLButtonElement | null) => {
      if (el) tagAnchors.set(record.id, el);
      else tagAnchors.delete(record.id);
    },
    [record.id],
  );

  const push = (velocity: number) => {
    if (reduce) return;
    if (in3d) pushTag(record.id, velocity / 22);
    else animate(rotate, 0, { type: "spring", velocity: Math.max(-90, Math.min(90, velocity)), stiffness: 26, damping: 2.6, mass: 1 });
  };

  const button = (
    <motion.button
      ref={anchor}
      type="button"
      className={in3d ? styles.tagAnchor : styles.tagButton}
      style={in3d ? { aspectRatio: `120 / ${200 + chain}` } : { rotate }}
      onPointerEnter={(e) => push(e.movementX * 9 || (e.nativeEvent.offsetX < e.currentTarget.clientWidth / 2 ? 30 : -30))}
      onPointerMove={
        in3d
          ? undefined
          : (e) => {
              const r = e.currentTarget.getBoundingClientRect();
              sheenX.set(-60 + ((e.clientX - r.left) / r.width) * 190);
            }
      }
      onPointerLeave={in3d ? undefined : () => animate(sheenX, -60, { duration: 0.6 })}
      onFocus={() => push(24)}
      onClick={() => onOpen(record.id)}
      aria-label={`Abrir la chapa de ${record.name}${record.example ? " (ejemplo)" : ""}`}
    >
      {!in3d && <DogTag name={record.name} date={record.date} seed={record.seed} chain={chain} sheenX={sheenX} engrave="view" />}
    </motion.button>
  );

  return (
    <motion.li
      className={styles.cell}
      data-depth={in3d ? undefined : depth}
      initial={reduce ? false : { opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "0px 0px -8% 0px" }}
      transition={{ duration: 1.1, delay: (order % 6) * 0.08, ease: [0.22, 1, 0.36, 1] }}
    >
      <span className={styles.nail} aria-hidden="true" />
      <div className={styles.depthWrap}>
        {in3d ? (
          button
        ) : (
          <motion.div className={styles.windWrap} style={{ rotate: windRotate }}>
            <div className={styles.sway} style={{ animationDuration: `${swayDur.toFixed(1)}s`, animationDelay: `${swayDelay.toFixed(1)}s` }}>
              {button}
            </div>
          </motion.div>
        )}
        <div className={styles.tagMeta}>
          {record.example && <span className={styles.badge}>Ejemplo</span>}
          {record.origin === "personal" && <span className={`${styles.badge} ${styles.badgePersonal}`}>Personal</span>}
          {flowers > 0 && (
            <span className={styles.flowerCount} aria-label={`${flowers} flores`}>
              <span aria-hidden="true">✿</span> {flowers}
            </span>
          )}
        </div>
      </div>
    </motion.li>
  );
});

type FieldProps = {
  records: Fallen[];
  flowers: Record<string, number>;
  status: "loading" | "ready" | "error";
  onOpen: (id: string) => void;
};

export default function TagField({ records, flowers, status, onOpen }: FieldProps) {
  const reduce = useReducedMotion();
  const in3d = useSyncExternalStore(stageReady.subscribe, stageReady.get, () => false);
  // SVG fallback only: scrolling is the wind (the 3D stage computes its own).
  const { scrollY } = useScroll();
  const velocity = useVelocity(scrollY);
  const gustTarget = useTransform(velocity, [-3000, 0, 3000], reduce || in3d ? [0, 0, 0] : [9, 0, -9]);
  const wind = useSpring(gustTarget, { stiffness: 38, damping: 5, mass: 1.2 });

  return (
    <div>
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
            <HangingTag key={r.id} record={r} flowers={flowers[r.id] ?? 0} order={i} in3d={in3d} wind={wind} onOpen={onOpen} />
          ))}
        </ul>
      )}
    </div>
  );
}
