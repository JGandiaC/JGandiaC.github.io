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

const lilyRng = createRng(8686);
const LILIES = Array.from({ length: 30 }, (_, i) => {
  const x = (i / 30) * 1440 + lilyRng.range(-20, 26);
  // follow the near hill line roughly
  const ground = 690 - Math.sin((x / 1440) * Math.PI * 2.2) * 14 + lilyRng.range(10, 150);
  const scale = 0.55 + ((ground - 680) / 170) * 1.1;
  return {
    x,
    ground,
    stem: lilyRng.range(44, 92) * scale,
    bend: lilyRng.range(-9, 9),
    scale,
    variant: i % 4,
  };
}).sort((a, b) => a.ground - b.ground);

export function LilyField({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 1440 900" preserveAspectRatio="xMidYMax slice" aria-hidden="true" focusable="false">
      <path d="M0 700 C180 660 320 652 520 676 C700 698 820 664 1000 656 C1180 648 1320 684 1440 676 L1440 900 L0 900Z" fill="#0a0d12" />
      {LILIES.map((l, i) => (
        <g key={i}>
          <ellipse cx={l.x + l.bend} cy={l.ground - l.stem} rx={30 * l.scale} ry={24 * l.scale} fill="url(#m86-lily-glow)" />
          <path
            d={`M${l.x.toFixed(1)} ${l.ground.toFixed(1)} Q${(l.x + l.bend * 0.2).toFixed(1)} ${(l.ground - l.stem * 0.6).toFixed(1)} ${(l.x + l.bend).toFixed(1)} ${(l.ground - l.stem).toFixed(1)}`}
            stroke="#1f3a2a"
            strokeWidth={1.4 * l.scale}
            fill="none"
          />
          <use href={`#m86-lily-${l.variant}`} transform={`translate(${(l.x + l.bend).toFixed(1)} ${(l.ground - l.stem).toFixed(1)}) scale(${l.scale.toFixed(2)})`} />
        </g>
      ))}
    </svg>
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
