import { createRng } from "../lib/random";

/* All geometry is seeded, so server and client render identical markup. */

const starRng = createRng(1986);
const STARS = Array.from({ length: 170 }, () => ({
  cx: starRng.range(0, 1440),
  cy: Math.pow(starRng.next(), 1.6) * 620,
  r: starRng.next() > 0.93 ? starRng.range(1.1, 1.7) : starRng.range(0.35, 0.95),
  o: starRng.range(0.25, 0.95),
}));

/** Night sky: stars and moon. Static: twinkling would repaint the whole SVG every frame. */
export function Sky({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
      {STARS.map((s, i) => (
        <circle
          key={i}
          cx={s.cx.toFixed(1)}
          cy={s.cy.toFixed(1)}
          r={s.r.toFixed(2)}
          fill="#f1f5f9"
          opacity={s.o.toFixed(2)}
        />
      ))}
      <circle cx="1080" cy="190" r="260" fill="url(#m86-moon-glow)" />
      <circle cx="1080" cy="190" r="34" fill="#e2e8f0" opacity="0.9" />
      <circle cx="1093" cy="182" r="31" fill="#0e1116" opacity="0.55" />
    </svg>
  );
}

/* ------------------------------------------------------------ higanbana */

/** One spider lily head: recurved petals and long stamens, centred at 0,0. */
export function LilyHead({ seed }: { seed: number }) {
  const rng = createRng(seed);
  const petals = Array.from({ length: 6 }, (_, i) => {
    const a = -180 + (i + 0.5) * (180 / 6) + rng.range(-12, 12) + (rng.next() > 0.8 ? 180 : 0);
    const len = rng.range(13, 19);
    return { a, len };
  });
  const stamens = Array.from({ length: 7 }, (_, i) => ({
    a: -165 + i * (150 / 6) + rng.range(-8, 8),
    len: rng.range(26, 36),
    lift: rng.range(8, 15),
  }));
  return (
    <g>
      {stamens.map((s, i) => (
        <g key={`s${i}`} transform={`rotate(${s.a.toFixed(1)})`}>
          <path d={`M0 0 C${(s.len * 0.35).toFixed(1)} -2 ${(s.len * 0.75).toFixed(1)} ${(-s.lift).toFixed(1)} ${s.len.toFixed(1)} ${(-s.lift * 0.6).toFixed(1)}`} stroke="#ef4444" strokeWidth="0.7" fill="none" />
          <circle cx={s.len.toFixed(1)} cy={(-s.lift * 0.6).toFixed(1)} r="1" fill="#fca5a5" />
        </g>
      ))}
      {petals.map((p, i) => (
        <path
          key={`p${i}`}
          transform={`rotate(${p.a.toFixed(1)})`}
          d={`M0 0 C${(p.len * 0.35).toFixed(1)} -3.4 ${(p.len * 0.8).toFixed(1)} -4 ${p.len.toFixed(1)} -1 C${(p.len + 2.4).toFixed(1)} 1.6 ${(p.len - 1).toFixed(1)} 3.6 ${(p.len - 3).toFixed(1)} 1.4 C${(p.len * 0.6).toFixed(1)} 2.4 ${(p.len * 0.3).toFixed(1)} 2.2 0 0Z`}
          fill={i % 2 ? "url(#m86-petal-a)" : "url(#m86-petal-b)"}
        />
      ))}
      <circle r="2.4" fill="#7f1d1d" />
    </g>
  );
}

/** A single lily, for the flower offering. */
export function LilyGlyph({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="-40 -40 80 110" aria-hidden="true" focusable="false">
      <path d="M0 68 Q-3 34 0 0" stroke="#1f3a2a" strokeWidth="1.6" fill="none" />
      <LilyHead seed={4242} />
    </svg>
  );
}
