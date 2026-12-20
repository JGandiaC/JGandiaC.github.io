"use client";

import { type MotionValue, motion, useReducedMotion, useTransform } from "motion/react";
import type { ReactNode } from "react";
import { createRng } from "../lib/random";
import styles from "../memorial.module.css";
import { LilyField, Sky } from "./Landscape";

/*
 * Battlefield of the 86th Sector: a ruined republic city at dusk, four-legged walkers
 * on the horizon and the red eyes of the machines in the rubble.
 *
 * Performance rule: SVGs here are static (rasterised once). Everything that moves is an
 * HTML wrapper animated with transform/opacity, so the compositor does the work.
 */

const VB = "0 0 1440 900";

/* ------------------------------------------------------------ ruined city */

type Building = { d: string; windows: { x: number; y: number; w: number; h: number }[] };

function jaggedTop(rng: ReturnType<typeof createRng>, x: number, w: number, top: number, broken: boolean) {
  if (!broken) return `L${x} ${top} L${x + w} ${top}`;
  const pts: string[] = [];
  const steps = rng.int(3, 6);
  for (let i = 0; i <= steps; i++) {
    const px = x + (w * i) / steps + (i > 0 && i < steps ? rng.range(-4, 4) : 0);
    pts.push(`L${px.toFixed(1)} ${(top + rng.range(0, 1) * rng.range(4, 46)).toFixed(1)}`);
  }
  return pts.join(" ");
}

function buildCity(seed: number, base: number, minH: number, maxH: number, gapChance: number): Building[] {
  const rng = createRng(seed);
  const out: Building[] = [];
  let x = -20;
  while (x < 1460) {
    const w = rng.range(36, 120);
    if (rng.next() < gapChance) {
      x += w * 0.6;
      continue;
    }
    const h = rng.range(minH, maxH);
    const top = base - h;
    const broken = rng.next() < 0.7;
    let d = `M${x.toFixed(1)} ${base} ${jaggedTop(rng, x, w, top, broken)} L${(x + w).toFixed(1)} ${base}Z`;
    // shell hole punched through the facade
    if (rng.next() < 0.3) {
      const hx = x + w * rng.range(0.2, 0.6);
      const hy = top + h * rng.range(0.25, 0.5);
      const r = Math.min(w, h) * rng.range(0.12, 0.2);
      d += ` M${(hx - r).toFixed(1)} ${hy.toFixed(1)} a${r.toFixed(1)} ${(r * 0.8).toFixed(1)} 0 1 0 ${(r * 2).toFixed(1)} 0 a${r.toFixed(1)} ${(r * 0.8).toFixed(1)} 0 1 0 ${(-r * 2).toFixed(1)} 0Z`;
    }
    const windows: Building["windows"] = [];
    const cols = Math.max(1, Math.floor(w / 18));
    const rows = Math.max(1, Math.floor(h / 26));
    for (let c = 0; c < cols; c++)
      for (let r = 1; r < rows; r++)
        if (rng.next() < 0.55)
          windows.push({ x: x + 6 + c * ((w - 10) / cols), y: top + 30 + r * 24 - 24, w: 6, h: 10 });
    out.push({ d, windows });
    x += w + rng.range(-6, 10);
  }
  return out;
}

const FAR_CITY = buildCity(8601, 640, 70, 230, 0.12);
const NEAR_CITY = buildCity(8602, 790, 110, 330, 0.28);

export function RuinedCity({ row, className }: { row: "far" | "near"; className?: string }) {
  const far = row === "far";
  const list = far ? FAR_CITY : NEAR_CITY;
  const fill = far ? "#1a1b24" : "#0b0c11";
  return (
    <svg className={className} viewBox={VB} preserveAspectRatio="xMidYMax slice" aria-hidden="true" focusable="false">
      <g fill={fill} fillRule="evenodd" stroke="#dc2626" strokeOpacity={far ? 0.22 : 0.35} strokeWidth="0.8">
        {list.map((b, i) => (
          <path key={i} d={b.d} />
        ))}
      </g>
      <g fill={far ? "#11121a" : "#06070a"}>
        {list.flatMap((b, i) => b.windows.map((w, k) => <rect key={`${i}-${k}`} x={w.x.toFixed(1)} y={w.y.toFixed(1)} width={w.w} height={w.h} />))}
      </g>
      {far ? (
        // bell tower of the old cathedral, spire snapped off
        <g fill={fill} stroke="#dc2626" strokeOpacity="0.25" strokeWidth="0.8">
          <path d="M1010 640 V410 L1030 380 L1036 396 L1044 352 L1050 380 L1070 410 V640Z" />
          <circle cx="1040" cy="455" r="13" fill="#11121a" />
        </g>
      ) : (
        // collapsed overpass
        <g fill={fill} stroke="#dc2626" strokeOpacity="0.35" strokeWidth="0.8">
          <path d="M0 640 H330 L352 662 L300 668 H0Z" />
          <path d="M392 700 L470 676 H720 V692 H480Z" />
          <path d="M120 668 h16 v122 h-16Z M260 668 h16 v122 h-16Z M560 692 h16 v98 h-16Z" />
        </g>
      )}
      <rect y={far ? 638 : 788} width="1440" height="120" fill={fill} />
    </svg>
  );
}

/* ---------------------------------------------------------------- walker */

/** Original four-legged light walker, in silhouette. */
export function Walker({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 160 110" aria-hidden="true" focusable="false">
      <g fill="#07080b" stroke="#dc2626" strokeOpacity="0.35" strokeWidth="0.8" strokeLinejoin="round">
        <path d="M30 104 L44 70 L56 60" fill="none" stroke="#07080b" strokeWidth="5" />
        <path d="M130 104 L116 70 L104 60" fill="none" stroke="#07080b" strokeWidth="5" />
        <path d="M14 104 L34 66 L52 54" fill="none" stroke="#0c0d12" strokeWidth="4" />
        <path d="M146 104 L126 66 L108 54" fill="none" stroke="#0c0d12" strokeWidth="4" />
        <path d="M48 46 L60 32 H106 L118 46 L110 62 H58Z" />
        <rect x="70" y="24" width="26" height="10" rx="2" />
        <rect x="96" y="27" width="46" height="3.5" />
        <path d="M54 50 h-10 v6 h10Z" />
      </g>
      <circle cx="74" cy="44" r="2.6" fill="#ef4444" />
    </svg>
  );
}

/* ------------------------------------------------------------ moving bits */

const eyeRng = createRng(6464);
const EYES = Array.from({ length: 7 }, () => ({
  left: eyeRng.range(4, 96),
  top: eyeRng.range(70, 86),
  delay: -eyeRng.range(0, 9),
  dur: eyeRng.range(5, 9),
}));

/** Pairs of red machine optics that open and close in the rubble. */
export function LegionEyes() {
  return (
    <div className={styles.eyes} aria-hidden="true">
      {EYES.map((e, i) => (
        <span key={i} style={{ left: `${e.left}%`, top: `${e.top}%`, animationDelay: `${e.delay.toFixed(1)}s`, animationDuration: `${e.dur.toFixed(1)}s` }} />
      ))}
    </div>
  );
}

const cloudRng = createRng(4040);
const CLOUDS = Array.from({ length: 7 }, (_, i) => ({
  x: (i / 7) * 1440 + cloudRng.range(-40, 40),
  y: 110 + (i % 3) * 80 + cloudRng.range(-20, 20),
  scale: cloudRng.range(0.8, 1.5),
  puffs: Array.from({ length: 6 }, (_, k) => ({ cx: k * 34 + cloudRng.range(-6, 6), cy: cloudRng.range(-18, 4), r: cloudRng.range(20, 38) })),
}));

function CloudTile() {
  return (
    <svg className={styles.cloudTile} viewBox="0 0 1440 600" preserveAspectRatio="none" aria-hidden="true" focusable="false">
      {CLOUDS.map((c, i) => (
        <g key={i} transform={`translate(${c.x.toFixed(0)} ${c.y.toFixed(0)}) scale(${c.scale.toFixed(2)})`}>
          <g fill="#b91c1c" opacity="0.4" transform="translate(0 7)">
            {c.puffs.map((p, k) => (
              <circle key={k} cx={p.cx} cy={p.cy} r={p.r} />
            ))}
          </g>
          <g fill="#231c26">
            {c.puffs.map((p, k) => (
              <circle key={k} cx={p.cx} cy={p.cy} r={p.r} />
            ))}
          </g>
        </g>
      ))}
    </svg>
  );
}

/** Cel-shaded cloud bank lit red from below, drifting as one composited strip. */
export function CloudBank() {
  return (
    <div className={styles.cloudBank} aria-hidden="true">
      <div className={styles.cloudStrip}>
        <CloudTile />
        <CloudTile />
      </div>
    </div>
  );
}

export function DuskSun({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox={VB} preserveAspectRatio="xMidYMax slice" aria-hidden="true" focusable="false">
      <circle cx="980" cy="600" r="420" fill="url(#m86-sun-glow)" />
      <circle cx="980" cy="600" r="120" fill="#b91c1c" opacity="0.7" />
    </svg>
  );
}

/* ------------------------------------------------------- field backdrop */

function Plane(props: { progress: MotionValue<number>; depth: number; children: ReactNode; className?: string }) {
  const reduce = useReducedMotion();
  const y = useTransform(props.progress, [0, 1], reduce ? [0, 0] : [props.depth * 90, -props.depth * 90]);
  return (
    <motion.div className={`${styles.layer} ${props.className ?? ""}`} style={{ y }} aria-hidden="true">
      {props.children}
    </motion.div>
  );
}

/** Sticky dusk over the ruins, behind the armour fragments. */
export function FieldBackdrop({ progress }: { progress: MotionValue<number> }) {
  return (
    <div className={styles.backdrop} aria-hidden="true">
      <div className={styles.dusk} />
      <Plane progress={progress} depth={0.06}>
        <Sky className={styles.fill} />
        <DuskSun className={styles.fill} />
      </Plane>
      <CloudBank />
      <Plane progress={progress} depth={0.3}>
        <RuinedCity row="far" className={styles.fill} />
        <div className={`${styles.walker} ${styles.walkerFar}`}>
          <Walker className={styles.walkerSvg} />
        </div>
        <div className={`${styles.walker} ${styles.walkerFar2}`}>
          <Walker className={styles.walkerSvg} />
        </div>
      </Plane>
      <div className={`${styles.fog} ${styles.fogBack}`} />
      <Plane progress={progress} depth={0.55}>
        <RuinedCity row="near" className={styles.fill} />
        <LegionEyes />
      </Plane>
      <Plane progress={progress} depth={0.85} className={styles.backdropLilies}>
        <LilyField className={styles.fill} />
      </Plane>
      <div className={styles.backdropShade} />
    </div>
  );
}
