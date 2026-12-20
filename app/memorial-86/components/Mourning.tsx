"use client";

import { type MotionValue, motion, useReducedMotion, useTransform } from "motion/react";
import type { ReactNode } from "react";
import type { Pointer } from "../hooks/usePointerParallax";
import { createRng } from "../lib/random";
import styles from "../memorial.module.css";
import { LilyField, Sky } from "./Landscape";

/* Seeded scenery: identical on server and client. Motion is CSS (transform/opacity) or motion values. */

const VB = "0 0 1440 900";

/** Two sweeping searchlight beams rising from behind the hills. */
export function Searchlights({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox={VB} preserveAspectRatio="xMidYMax slice" aria-hidden="true" focusable="false">
      <g className={styles.beamA} style={{ transformOrigin: "320px 900px" }}>
        <polygon points="300,900 340,900 520,-200 120,-200" fill="url(#m86-beam)" />
      </g>
      <g className={styles.beamB} style={{ transformOrigin: "1160px 900px" }}>
        <polygon points="1140,900 1180,900 1380,-200 980,-200" fill="url(#m86-beam)" />
      </g>
    </svg>
  );
}

/* ---------------------------------------------------------------- graves */

type Grave = { kind: "cross" | "rifle" | "stake"; x: number; ground: number; h: number; tilt: number; glint: number };

function graveRow(seed: number, count: number, groundAt: (x: number) => number, minH: number, maxH: number): Grave[] {
  const rng = createRng(seed);
  return Array.from({ length: count }, (_, i) => {
    const x = ((i + 0.5) / count) * 1440 + rng.range(-24, 24);
    const roll = rng.next();
    return {
      kind: roll < 0.58 ? "cross" : roll < 0.84 ? "rifle" : "stake",
      x,
      ground: groundAt(x) + rng.range(-4, 6),
      h: rng.range(minH, maxH),
      tilt: rng.range(-6, 6),
      glint: rng.range(-8, 0),
    } as Grave;
  });
}

const BACK_ROW = graveRow(311, 26, (x) => 575 - Math.sin((x / 1440) * Math.PI * 2.4) * 16, 28, 42);
const FRONT_ROW = graveRow(733, 15, (x) => 712 - Math.sin((x / 1440) * Math.PI * 1.7 + 1) * 18, 62, 96);

function GraveShape({ g }: { g: Grave }) {
  const { x, ground: y, h } = g;
  const w = h * 0.085;
  if (g.kind === "cross") {
    const arm = h * 0.56;
    return (
      <path
        d={`M${x - w / 2} ${y} V${y - h * 0.7} H${x - arm / 2} V${y - h * 0.7 - w} H${x - w / 2} V${y - h} H${x + w / 2} V${y - h * 0.7 - w} H${x + arm / 2} V${y - h * 0.7} H${x + w / 2} V${y}Z`}
      />
    );
  }
  if (g.kind === "rifle") {
    // Battlefield cross: rifle bayonet-down, helmet on the stock, boots at its foot.
    const r = h * 0.17;
    return (
      <>
        <rect x={x - w * 0.35} y={y - h * 0.78} width={w * 0.7} height={h * 0.78} />
        <path d={`M${x - w * 0.9} ${y - h * 0.62} L${x - w * 0.5} ${y - h * 0.9} H${x + w * 0.5} L${x + w * 0.9} ${y - h * 0.62}Z`} />
        <path d={`M${x - r} ${y - h * 0.86} A${r} ${r * 0.95} 0 0 1 ${x + r} ${y - h * 0.86} L${x + r * 1.25} ${y - h * 0.84} H${x - r * 1.25}Z`} />
        <path d={`M${x - h * 0.3} ${y} v${-h * 0.16} h${h * 0.09} v${h * 0.1} h${h * 0.08} v${h * 0.06}Z`} />
        <path d={`M${x + h * 0.12} ${y} v${-h * 0.16} h${h * 0.09} v${h * 0.1} h${h * 0.08} v${h * 0.06}Z`} />
      </>
    );
  }
  // Stake with a dog tag catching the light.
  return (
    <>
      <rect x={x - w * 0.45} y={y - h * 0.8} width={w * 0.9} height={h * 0.8} />
      <line x1={x} y1={y - h * 0.8} x2={x + h * 0.12} y2={y - h * 0.62} stroke="#0a0c10" strokeWidth="1" />
      <rect
        className={styles.glint}
        style={{ animationDelay: `${g.glint.toFixed(1)}s` }}
        x={x + h * 0.08}
        y={y - h * 0.62}
        width={h * 0.09}
        height={h * 0.14}
        rx={h * 0.03}
        fill="#cbd5e1"
      />
    </>
  );
}

export function Graves({ row, className }: { row: "back" | "front"; className?: string }) {
  const list = row === "back" ? BACK_ROW : FRONT_ROW;
  return (
    <svg className={className} viewBox={VB} preserveAspectRatio="xMidYMax slice" aria-hidden="true" focusable="false">
      {row === "back" ? (
        <path d="M0 590 C200 552 380 548 560 572 C760 598 900 552 1100 556 C1260 560 1380 580 1440 588 L1440 900 L0 900Z" fill="#110d12" />
      ) : (
        <path d="M0 724 C220 690 420 684 640 708 C840 728 1000 690 1200 694 C1320 696 1400 708 1440 716 L1440 900 L0 900Z" fill="#08090c" />
      )}
      <g fill={row === "back" ? "#110d12" : "#08090c"} stroke="#dc2626" strokeOpacity={row === "back" ? 0.25 : 0.4} strokeWidth="0.8">
        {list.map((g, i) => (
          <g key={i} transform={`rotate(${g.tilt.toFixed(1)} ${g.x.toFixed(1)} ${g.ground.toFixed(1)})`}>
            <GraveShape g={g} />
          </g>
        ))}
      </g>
      {row === "front" &&
        FRONT_ROW.filter((_, i) => i % 2 === 0).map((g, i) => (
          <Candle key={i} x={g.x + g.h * 0.32} y={g.ground + 4} size={g.h * 0.09} delay={-i * 0.37} />
        ))}
    </svg>
  );
}

function Candle({ x, y, size, delay }: { x: number; y: number; size: number; delay: number }) {
  return (
    <g>
      <circle cx={x} cy={y - size * 2.4} r={size * 4} fill="url(#m86-candle-glow)" className={styles.candleGlow} style={{ animationDelay: `${delay}s` }} />
      <rect x={x - size * 0.45} y={y - size * 1.8} width={size * 0.9} height={size * 1.8} fill="#e7dccb" opacity="0.85" />
      <ellipse
        cx={x}
        cy={y - size * 2.35}
        rx={size * 0.32}
        ry={size * 0.62}
        fill="#fde68a"
        className={styles.flame}
        style={{ transformOrigin: `${x}px ${y - size * 1.8}px`, animationDelay: `${delay}s` }}
      />
    </g>
  );
}

/* ------------------------------------------------------------------ flag */

const FLAG_STRIPS = 16;

/** Flag at half-mast, rippling strip by strip. */
export function HalfMastFlag({ className }: { className?: string }) {
  const poleX = 214;
  const top = 250;
  const flagY = 360; // half-mast
  const fw = 170;
  const fh = 96;
  const sw = fw / FLAG_STRIPS;
  return (
    <svg className={className} viewBox={VB} preserveAspectRatio="xMidYMax slice" aria-hidden="true" focusable="false">
      <rect x={poleX - 2} y={top} width="4" height={600 - top} fill="#0a0b0f" stroke="#dc2626" strokeOpacity="0.3" strokeWidth="0.6" />
      <circle cx={poleX} cy={top - 4} r="6" fill="#0a0b0f" stroke="#dc2626" strokeOpacity="0.35" strokeWidth="0.6" />
      <line x1={poleX + 2} y1={top} x2={poleX + 2} y2={flagY} stroke="#334155" strokeWidth="0.6" />
      {Array.from({ length: FLAG_STRIPS }, (_, i) => (
        <rect
          key={i}
          className={styles.flagStrip}
          x={poleX + 2 + i * sw}
          y={flagY}
          width={sw + 0.6}
          height={fh}
          fill={i < 3 ? "#111318" : i % 2 ? "#7f1d1d" : "#8b1f1f"}
          style={{ animationDelay: `${(-i * 0.16).toFixed(2)}s`, ["--amp" as string]: `${(1 + i * 0.55).toFixed(1)}px` }}
        />
      ))}
    </svg>
  );
}

/* ------------------------------------------------------------- sky life */

const cloudRng = createRng(4040);
const CLOUDS = Array.from({ length: 5 }, (_, i) => ({
  y: 120 + i * 70 + cloudRng.range(-20, 20),
  scale: cloudRng.range(0.7, 1.4),
  dur: cloudRng.range(140, 220),
  delay: -cloudRng.range(0, 200),
  puffs: Array.from({ length: 6 }, (_, k) => ({ cx: k * 34 + cloudRng.range(-6, 6), cy: cloudRng.range(-18, 4), r: cloudRng.range(20, 38) })),
}));

/** Cel-shaded clouds with a red underside, drifting across the dusk. */
export function Clouds({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox={VB} preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
      {CLOUDS.map((c, i) => (
        <g key={i} className={styles.cloud} style={{ animationDuration: `${c.dur.toFixed(0)}s`, animationDelay: `${c.delay.toFixed(0)}s` }}>
          <g transform={`translate(0 ${c.y.toFixed(0)}) scale(${c.scale.toFixed(2)})`}>
            <g fill="#b91c1c" opacity="0.45" transform="translate(0 7)">
              {c.puffs.map((p, k) => (
                <circle key={k} cx={p.cx} cy={p.cy} r={p.r} />
              ))}
            </g>
            <g fill="#231a24">
              {c.puffs.map((p, k) => (
                <circle key={k} cx={p.cx} cy={p.cy} r={p.r} />
              ))}
            </g>
          </g>
        </g>
      ))}
    </svg>
  );
}

const crowRng = createRng(1313);
const CROWS = Array.from({ length: 6 }, (_, i) => ({
  dx: i * 26 + crowRng.range(-8, 8),
  dy: Math.abs(i - 2.5) * 12 + crowRng.range(-5, 5),
  s: crowRng.range(0.7, 1.1),
  flap: crowRng.range(0.5, 0.8),
}));

/** A loose flock crossing the sky, wings beating. */
export function Crows({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox={VB} preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
      <g className={styles.flock}>
        {CROWS.map((c, i) => (
          <g key={i} transform={`translate(${c.dx} ${280 + c.dy}) scale(${c.s})`}>
            <path
              className={styles.wing}
              style={{ animationDuration: `${c.flap.toFixed(2)}s`, animationDelay: `${(-i * 0.13).toFixed(2)}s` }}
              d="M-11 0 Q-5 -6 0 0 Q5 -6 11 0 Q5 -2 0 2 Q-5 -2 -11 0Z"
              fill="#07080b"
            />
          </g>
        ))}
      </g>
    </svg>
  );
}

function DuskSun({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox={VB} preserveAspectRatio="xMidYMax slice" aria-hidden="true" focusable="false">
      <circle cx="980" cy="600" r="420" fill="url(#m86-sun-glow)" className={styles.sunPulse} />
      <circle cx="980" cy="600" r="120" fill="#b91c1c" opacity="0.7" />
      {[0, 1, 2, 3].map((i) => (
        <rect key={i} x="850" y={600 + i * 16} width="260" height={2 + i * 1.5} fill="#2a1219" opacity="0.9" />
      ))}
    </svg>
  );
}

/* ----------------------------------------------------- field backdrop */

function Plane(props: { progress: MotionValue<number>; depth: number; children: ReactNode; className?: string }) {
  const reduce = useReducedMotion();
  const y = useTransform(props.progress, [0, 1], reduce ? [0, 0] : [props.depth * 90, -props.depth * 90]);
  return (
    <motion.div className={`${styles.layer} ${props.className ?? ""}`} style={{ y }} aria-hidden="true">
      {props.children}
    </motion.div>
  );
}

/**
 * Sticky scene behind the tag field: blood-red dusk, cel clouds, crows, searchlights,
 * a cemetery of field crosses, a flag at half-mast and candles, with a light that follows the cursor.
 */
export function FieldBackdrop({ progress, pointer }: { progress: MotionValue<number>; pointer: Pointer }) {
  const lightX = useTransform(pointer.clientX, (v) => v - 320);
  const lightY = useTransform(pointer.clientY, (v) => v - 320);
  return (
    <div className={styles.backdrop} aria-hidden="true">
      <div className={styles.dusk} />
      <Plane progress={progress} depth={0.05}>
        <Sky className={styles.fill} rays={false} />
      </Plane>
      <Plane progress={progress} depth={0.1}>
        <DuskSun className={styles.fill} />
      </Plane>
      <Plane progress={progress} depth={0.15}>
        <Clouds className={styles.fill} />
      </Plane>
      <Plane progress={progress} depth={0.2}>
        <Crows className={styles.fill} />
      </Plane>
      <Plane progress={progress} depth={0.25}>
        <Searchlights className={styles.fill} />
      </Plane>
      <Plane progress={progress} depth={0.35}>
        <Graves row="back" className={styles.fill} />
      </Plane>
      <Plane progress={progress} depth={0.4}>
        <HalfMastFlag className={styles.fill} />
      </Plane>
      <Plane progress={progress} depth={0.45}>
        <div className={`${styles.fog} ${styles.fogBack}`} />
      </Plane>
      <Plane progress={progress} depth={0.6}>
        <Graves row="front" className={styles.fill} />
      </Plane>
      <Plane progress={progress} depth={0.9} className={styles.backdropLilies}>
        <LilyField className={styles.fill} />
      </Plane>
      <motion.div className={styles.cursorLight} style={{ x: lightX, y: lightY }} />
      <div className={styles.backdropShade} />
    </div>
  );
}
