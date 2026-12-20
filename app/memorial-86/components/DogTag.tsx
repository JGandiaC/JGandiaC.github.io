"use client";

import { type MotionValue, motion, useReducedMotion } from "motion/react";
import { memo, useMemo } from "react";
import { formatDay, serialFor } from "../lib/records";
import { createRng, hashString } from "../lib/random";
import { generateSignature } from "../lib/signature";
import { TAG } from "./MetalDefs";

type Engrave = "none" | "view" | "chars";

type Props = {
  name: string;
  date: string;
  seed: number;
  /** Visible chain above the tag, in viewBox units. */
  chain?: number;
  /** "chars": letter-by-letter burin (preview, modal) · "view": fade + signature when scrolled in · "none": static. */
  engrave?: Engrave;
  /** Horizontal offset of the reflection band, driven by the cursor. */
  sheenX?: MotionValue<number>;
  className?: string;
  title?: string;
};

const MONO = "var(--m86-mono), ui-monospace, monospace";
const CHAR_W = 0.6; // advance of a monospace glyph, in em

/** Splits a name into at most two lines that fit the tag. */
function layoutName(name: string) {
  const text = name.toUpperCase().trim() || "—";
  const max = 13;
  if (text.length <= max) return [text];
  const cut = text.lastIndexOf(" ", Math.min(text.length - 1, Math.ceil(text.length / 2) + 4));
  if (cut > 0) return [text.slice(0, cut), text.slice(cut + 1)];
  return [text.slice(0, Math.ceil(text.length / 2)), text.slice(Math.ceil(text.length / 2))];
}

function EngravedLine(props: { text: string; y: number; size: number; delay: number; mode: Engrave; spacing?: number }) {
  const { text, y, size, delay, mode, spacing = 0 } = props;
  const advance = size * CHAR_W + spacing;
  const fit = Math.min(1, 88 / (advance * text.length)); // never overflow the tag face
  const step = advance * fit;
  const fontSize = size * fit;
  const x0 = TAG.holeX - (step * (text.length - 1)) / 2;

  const glyph = (ch: string, x: number) => (
    <>
      <text x={x} y={y + 0.55} fill="#f8fafc" opacity={0.55} fontSize={fontSize}>{ch}</text>
      <text x={x} y={y} fill="#273244" fontSize={fontSize}>{ch}</text>
    </>
  );

  if (mode === "chars") {
    return (
      <g textAnchor="middle" aria-hidden="true">
        {Array.from(text).map((ch, i) => (
          <motion.g
            key={`${i}-${ch}`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: delay + i * 0.045, duration: 0.18, ease: "easeOut" }}
          >
            {glyph(ch, x0 + i * step)}
          </motion.g>
        ))}
      </g>
    );
  }

  const lineProps = { textAnchor: "middle" as const, letterSpacing: spacing * fit };
  const content = (
    <>
      <text x={TAG.holeX} y={y + 0.55} fill="#f8fafc" opacity={0.55} fontSize={fontSize} {...lineProps}>{text}</text>
      <text x={TAG.holeX} y={y} fill="#273244" fontSize={fontSize} {...lineProps}>{text}</text>
    </>
  );
  if (mode === "none") return <g aria-hidden="true">{content}</g>;
  return (
    <motion.g
      aria-hidden="true"
      initial={{ opacity: 0 }}
      whileInView={{ opacity: 1 }}
      viewport={{ once: true }}
      transition={{ delay, duration: 0.8 }}
    >
      {content}
    </motion.g>
  );
}

function DogTag({ name, date, seed, chain = 0, engrave = "view", sheenX, className, title }: Props) {
  const reduce = useReducedMotion();
  const mode: Engrave = reduce ? "none" : engrave;

  const look = useMemo(() => {
    const rng = createRng(seed ^ 0x5bd1e995);
    return {
      alloy: rng.int(0, 2),
      scratches: Array.from({ length: rng.int(7, 16) }, () => {
        const x = rng.range(TAG.x + 4, TAG.x + TAG.w - 4);
        const y = rng.range(TAG.y + 4, TAG.y + TAG.h - 4);
        const a = rng.range(-0.6, 0.6) + (rng.next() > 0.7 ? Math.PI / 2 : 0);
        const len = rng.range(3, 22);
        return {
          d: `M${x.toFixed(1)} ${y.toFixed(1)} q${((Math.cos(a) * len) / 2).toFixed(1)} ${(rng.range(-1.5, 1.5)).toFixed(1)} ${(Math.cos(a) * len).toFixed(1)} ${(Math.sin(a) * len).toFixed(1)}`,
          light: rng.next() > 0.4,
          w: rng.range(0.2, 0.55),
          o: rng.range(0.12, 0.35),
        };
      }),
      pits: Array.from({ length: rng.int(1, 4) }, () => ({
        cx: rng.range(TAG.x + 8, TAG.x + TAG.w - 8),
        cy: rng.range(TAG.y + 30, TAG.y + TAG.h - 6),
        rx: rng.range(1.2, 3.6),
        ry: rng.range(0.8, 2.4),
      })),
      rust: rng.next() > 0.6 ? { cx: rng.pick([TAG.x + 6, TAG.x + TAG.w - 6]), cy: rng.range(TAG.y + 40, TAG.y + TAG.h - 10), r: rng.range(5, 12) } : null,
    };
  }, [seed]);

  const signature = useMemo(() => generateSignature(seed, 100, 32), [seed]);
  const nameLines = layoutName(name);
  const serial = useMemo(() => `SN ${serialFor(seed)}`, [seed]);
  const unit = useMemo(() => `86 · ESC. ${(hashString(String(seed)) % 900) + 100}`, [seed]);

  const beads = useMemo(() => {
    const out: number[] = [];
    for (let y = TAG.holeY - TAG.holeR - 3; y > -chain; y -= 5.4) out.push(y);
    return out;
  }, [chain]);

  const nameSize = nameLines.length > 1 ? 9.5 : 11;
  const nameY = nameLines.length > 1 ? [92, 104] : [99];
  const afterName = nameLines.length > 1 ? 118 : 114;
  const sigDelay = mode === "chars" ? 0.4 + name.length * 0.045 : 0.3;

  const sigAnim = (i: number) =>
    mode === "none"
      ? {}
      : mode === "chars"
        ? { initial: { pathLength: 0 }, animate: { pathLength: 1 }, transition: { delay: sigDelay + i * 0.75, duration: 0.85, ease: "easeInOut" as const } }
        : {
            initial: { pathLength: 0 },
            whileInView: { pathLength: 1 },
            viewport: { once: true },
            transition: { delay: sigDelay + i * 0.6, duration: 0.8, ease: "easeInOut" as const },
          };

  return (
    <svg
      className={className}
      viewBox={`0 ${-chain} 120 ${200 + chain}`}
      role="img"
      aria-label={title ?? `Chapa de ${name}, ${formatDay(date)}`}
      style={{ fontFamily: MONO, overflow: "visible" }}
    >
      {/* Bead chain */}
      {chain > 0 && (
        <g aria-hidden="true">
          <line x1={TAG.holeX} x2={TAG.holeX} y1={-chain} y2={TAG.holeY - 2} stroke="#475569" strokeWidth="0.8" />
          {beads.map((y) => (
            <circle key={y} cx={TAG.holeX} cy={y} r="2.1" fill="url(#m86-bead)" />
          ))}
        </g>
      )}

      {/* Drop shadow (plain shape, cheaper than a filter) */}
      <rect x={TAG.x + 3} y={TAG.y + 5} width={TAG.w} height={TAG.h} rx={TAG.r} fill="#000" opacity="0.35" aria-hidden="true" />

      <g clipPath="url(#m86-tag-clip)" aria-hidden="true">
        <rect x={TAG.x} y={TAG.y} width={TAG.w} height={TAG.h} fill={`url(#m86-body-${look.alloy})`} />
        <rect x={TAG.x} y={TAG.y} width={TAG.w} height={TAG.h} fill="url(#m86-brushed)" style={{ mixBlendMode: "overlay" }} />
        {look.rust && <circle cx={look.rust.cx} cy={look.rust.cy} r={look.rust.r} fill="url(#m86-rust)" />}
        {look.pits.map((p, i) => (
          <ellipse key={i} {...p} fill="url(#m86-pit)" />
        ))}
        {look.scratches.map((s, i) => (
          <path key={i} d={s.d} stroke={s.light ? "#ffffff" : "#1e293b"} strokeWidth={s.w} opacity={s.o} fill="none" strokeLinecap="round" />
        ))}
        <rect x={TAG.x} y={TAG.y} width={TAG.w} height={TAG.h} fill="url(#m86-vignette)" />
        {sheenX && (
          <motion.rect x={-70} y={TAG.y - 20} width="46" height={TAG.h + 40} fill="url(#m86-sheen)" style={{ x: sheenX, rotate: 18, mixBlendMode: "soft-light" }} />
        )}
      </g>

      {/* Rolled rim and bevel */}
      <rect x={TAG.x + 0.6} y={TAG.y + 0.6} width={TAG.w - 1.2} height={TAG.h - 1.2} rx={TAG.r - 0.6} fill="none" stroke="url(#m86-rim)" strokeWidth="1.4" aria-hidden="true" />
      <rect x={TAG.x + 5} y={TAG.y + 5} width={TAG.w - 10} height={TAG.h - 10} rx={TAG.r - 4.5} fill="none" stroke="url(#m86-rim-inner)" strokeWidth="1.6" opacity="0.8" aria-hidden="true" />

      {/* Punched hole + split ring */}
      <circle cx={TAG.holeX} cy={TAG.holeY} r={TAG.holeR + 0.9} fill="none" stroke="#f8fafc" strokeOpacity="0.5" strokeWidth="0.8" aria-hidden="true" />
      <circle cx={TAG.holeX} cy={TAG.holeY} r={TAG.holeR} fill="url(#m86-hole)" aria-hidden="true" />
      {chain > 0 && (
        <ellipse cx={TAG.holeX} cy={TAG.holeY - 3.5} rx="3.2" ry="6.2" fill="none" stroke="url(#m86-bead)" strokeWidth="1.5" aria-hidden="true" />
      )}

      <EngravedLine text={unit} y={74} size={6.2} spacing={1.4} delay={0} mode={mode} />
      {nameLines.map((line, i) => (
        <EngravedLine key={i} text={line} y={nameY[i]} size={nameSize} spacing={0.6} delay={0.15 + i * line.length * 0.045} mode={mode} />
      ))}
      <EngravedLine text={formatDay(date)} y={afterName + 12} size={7.2} spacing={0.8} delay={0.25 + name.length * 0.03} mode={mode} />
      <EngravedLine text={serial} y={afterName + 23} size={5.6} spacing={0.6} delay={0.3 + name.length * 0.03} mode={mode} />

      {/* Procedural signature, etched */}
      <g transform={`translate(16 ${afterName + 30}) scale(0.88)`} fill="none" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <g transform="translate(0 0.6)">
          {signature.strokes.map((d, i) => (
            <motion.path key={`${seed}-${i}`} d={d} stroke="#f8fafc" strokeOpacity="0.5" strokeWidth="1.1" {...sigAnim(i)} />
          ))}
        </g>
        {signature.strokes.map((d, i) => (
          <motion.path key={`${seed}-${i}`} d={d} stroke="#1f2937" strokeWidth="1.05" {...sigAnim(i)} />
        ))}
        {signature.dots.map((p, i) => (
          <motion.circle
            key={i}
            cx={p.x}
            cy={p.y}
            r="0.8"
            fill="#1f2937"
            initial={mode === "none" ? false : { opacity: 0 }}
            animate={mode === "chars" ? { opacity: 1 } : undefined}
            whileInView={mode === "view" ? { opacity: 1 } : undefined}
            viewport={{ once: true }}
            transition={{ delay: sigDelay + signature.strokes.length * 0.7 }}
          />
        ))}
      </g>
    </svg>
  );
}

export default memo(DogTag);
