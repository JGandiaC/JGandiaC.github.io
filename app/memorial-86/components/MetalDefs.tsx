import { createRng } from "../lib/random";
import { LilyHead } from "./Landscape";

/** Tag outline in every DogTag's own coordinate space (viewBox width 120). */
export const TAG = { x: 10, y: 36, w: 100, h: 156, r: 17, holeX: 60, holeY: 53, holeR: 5.5 } as const;

const rng = createRng(86);
const BRUSH_LINES = Array.from({ length: 110 }, () => ({
  y: rng.range(0, 40),
  x: rng.range(-60, 100),
  len: rng.range(25, 140),
  w: rng.range(0.15, 0.55),
  o: rng.range(0.05, 0.32),
  light: rng.next() > 0.45,
}));

/**
 * Gradients, patterns and clip shared by every tag on the page, declared once
 * so each tag stays a light SVG (no per-tag filters).
 */
export default function MetalDefs() {
  return (
    <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden="true" focusable="false">
      <defs>
        <clipPath id="m86-tag-clip" clipPathUnits="userSpaceOnUse">
          <rect x={TAG.x} y={TAG.y} width={TAG.w} height={TAG.h} rx={TAG.r} />
        </clipPath>

        {/* Three alloys: bright, steel, weathered */}
        <linearGradient id="m86-body-0" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#eef2f7" />
          <stop offset="0.28" stopColor="#b6c1cf" />
          <stop offset="0.52" stopColor="#dde4ec" />
          <stop offset="0.74" stopColor="#8d99aa" />
          <stop offset="1" stopColor="#c4cdd8" />
        </linearGradient>
        <linearGradient id="m86-body-1" x1="0.1" y1="0" x2="0.9" y2="1">
          <stop offset="0" stopColor="#cbd5e1" />
          <stop offset="0.35" stopColor="#8592a5" />
          <stop offset="0.6" stopColor="#b9c3d0" />
          <stop offset="1" stopColor="#64748b" />
        </linearGradient>
        <linearGradient id="m86-body-2" x1="0" y1="0.1" x2="1" y2="0.9">
          <stop offset="0" stopColor="#a9b3c0" />
          <stop offset="0.4" stopColor="#6d7889" />
          <stop offset="0.7" stopColor="#9aa5b4" />
          <stop offset="1" stopColor="#4f5b6c" />
        </linearGradient>

        <linearGradient id="m86-rim" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.95" />
          <stop offset="0.45" stopColor="#cbd5e1" stopOpacity="0.35" />
          <stop offset="1" stopColor="#0f172a" stopOpacity="0.75" />
        </linearGradient>
        <linearGradient id="m86-rim-inner" x1="1" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.7" />
          <stop offset="1" stopColor="#1e293b" stopOpacity="0.55" />
        </linearGradient>

        <radialGradient id="m86-vignette" cx="0.45" cy="0.4" r="0.75">
          <stop offset="0.55" stopColor="#0e1116" stopOpacity="0" />
          <stop offset="1" stopColor="#0e1116" stopOpacity="0.38" />
        </radialGradient>

        <linearGradient id="m86-sheen" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0" />
          <stop offset="0.45" stopColor="#ffffff" stopOpacity="0.5" />
          <stop offset="0.55" stopColor="#ffffff" stopOpacity="0.62" />
          <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
        </linearGradient>

        <radialGradient id="m86-pit">
          <stop offset="0" stopColor="#1e293b" stopOpacity="0.55" />
          <stop offset="0.7" stopColor="#334155" stopOpacity="0.15" />
          <stop offset="1" stopColor="#ffffff" stopOpacity="0.25" />
        </radialGradient>
        <radialGradient id="m86-rust">
          <stop offset="0" stopColor="#7c2d12" stopOpacity="0.45" />
          <stop offset="1" stopColor="#7c2d12" stopOpacity="0" />
        </radialGradient>

        <radialGradient id="m86-hole" cx="0.4" cy="0.35">
          <stop offset="0" stopColor="#020617" />
          <stop offset="0.8" stopColor="#0e1116" />
          <stop offset="1" stopColor="#475569" />
        </radialGradient>

        <radialGradient id="m86-bead" cx="0.35" cy="0.3" r="0.75">
          <stop offset="0" stopColor="#f8fafc" />
          <stop offset="0.45" stopColor="#94a3b8" />
          <stop offset="1" stopColor="#1e293b" />
        </radialGradient>

        <linearGradient id="m86-petal-a" x1="0" x2="1">
          <stop offset="0" stopColor="#991b1b" />
          <stop offset="1" stopColor="#dc2626" />
        </linearGradient>
        <linearGradient id="m86-petal-b" x1="0" x2="1">
          <stop offset="0" stopColor="#7f1d1d" />
          <stop offset="1" stopColor="#ef4444" />
        </linearGradient>
        <radialGradient id="m86-moon-glow">
          <stop offset="0" stopColor="#f1f5f9" stopOpacity="0.32" />
          <stop offset="0.25" stopColor="#cbd5e1" stopOpacity="0.1" />
          <stop offset="1" stopColor="#cbd5e1" stopOpacity="0" />
        </radialGradient>

        <radialGradient id="m86-ray" cx="1080" cy="190" r="760" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#f1f5f9" stopOpacity="0.16" />
          <stop offset="0.35" stopColor="#fecaca" stopOpacity="0.05" />
          <stop offset="1" stopColor="#fecaca" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="m86-shoot" x1="0" x2="1">
          <stop offset="0" stopColor="#f1f5f9" stopOpacity="0" />
          <stop offset="1" stopColor="#f1f5f9" stopOpacity="0.95" />
        </linearGradient>

        <radialGradient id="m86-lily-glow">
          <stop offset="0" stopColor="#dc2626" stopOpacity="0.28" />
          <stop offset="1" stopColor="#dc2626" stopOpacity="0" />
        </radialGradient>
        {[0, 1, 2, 3].map((v) => (
          <g id={`m86-lily-${v}`} key={v}>
            <LilyHead seed={v * 977 + 3} />
          </g>
        ))}
        <linearGradient id="m86-beam" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor="#f1f5f9" stopOpacity="0.22" />
          <stop offset="0.6" stopColor="#f1f5f9" stopOpacity="0.06" />
          <stop offset="1" stopColor="#f1f5f9" stopOpacity="0" />
        </linearGradient>
        <radialGradient id="m86-candle-glow">
          <stop offset="0" stopColor="#fbbf24" stopOpacity="0.5" />
          <stop offset="0.4" stopColor="#dc2626" stopOpacity="0.18" />
          <stop offset="1" stopColor="#dc2626" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="m86-sun-glow">
          <stop offset="0" stopColor="#ef4444" stopOpacity="0.55" />
          <stop offset="0.3" stopColor="#991b1b" stopOpacity="0.25" />
          <stop offset="1" stopColor="#991b1b" stopOpacity="0" />
        </radialGradient>

        {/* Brushed metal: fine horizontal grain, tiled */}
        <pattern id="m86-brushed" width="120" height="40" patternUnits="userSpaceOnUse">
          {BRUSH_LINES.map((l, i) => (
            <rect key={i} x={l.x.toFixed(1)} y={l.y.toFixed(2)} width={l.len.toFixed(1)} height={l.w.toFixed(2)} fill={l.light ? "#ffffff" : "#0f172a"} opacity={l.o.toFixed(2)} />
          ))}
        </pattern>
      </defs>
    </svg>
  );
}
