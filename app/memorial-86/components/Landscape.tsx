import { createRng } from "../lib/random";
import styles from "../memorial.module.css";

/* All geometry is seeded, so server and client render identical markup. */

const starRng = createRng(1986);
const STARS = Array.from({ length: 170 }, (_, i) => ({
  cx: starRng.range(0, 1440),
  cy: Math.pow(starRng.next(), 1.6) * 620,
  r: starRng.next() > 0.93 ? starRng.range(1.1, 1.7) : starRng.range(0.35, 0.95),
  o: starRng.range(0.25, 0.95),
  twinkle: i % 5 === 0,
  delay: starRng.range(-8, 0),
  dur: starRng.range(3, 7),
}));

const RAYS = Array.from({ length: 14 }, (_, i) => {
  const a = (i / 14) * Math.PI * 2;
  const w = 0.05 + (i % 3) * 0.025;
  const len = 560 + (i % 4) * 120;
  const p = (ang: number) => `${(1080 + Math.cos(ang) * len).toFixed(0)},${(190 + Math.sin(ang) * len).toFixed(0)}`;
  return `1080,190 ${p(a - w)} ${p(a + w)}`;
});

/** Night sky: stars, moon with slow light rays and the odd shooting star. */
export function Sky({ className, rays = true }: { className?: string; rays?: boolean }) {
  return (
    <svg className={className} viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
      {rays && (
        <g className={styles.rays}>
          {RAYS.map((pts, i) => (
            <polygon key={i} points={pts} fill="url(#m86-ray)" />
          ))}
        </g>
      )}
      <g className={styles.shootingStar}>
        <line x1="0" y1="0" x2="120" y2="0" stroke="url(#m86-shoot)" strokeWidth="1.4" strokeLinecap="round" />
      </g>
      <g className={`${styles.shootingStar} ${styles.shootingStar2}`}>
        <line x1="0" y1="0" x2="90" y2="0" stroke="url(#m86-shoot)" strokeWidth="1.1" strokeLinecap="round" />
      </g>
      {STARS.map((s, i) => (
        <circle
          key={i}
          cx={s.cx.toFixed(1)}
          cy={s.cy.toFixed(1)}
          r={s.r.toFixed(2)}
          fill="#f1f5f9"
          opacity={s.o.toFixed(2)}
          className={s.twinkle ? styles.twinkle : undefined}
          style={s.twinkle ? { animationDelay: `${s.delay.toFixed(1)}s`, animationDuration: `${s.dur.toFixed(1)}s` } : undefined}
        />
      ))}
      <circle cx="1080" cy="190" r="260" fill="url(#m86-moon-glow)" />
      <circle cx="1080" cy="190" r="34" fill="#e2e8f0" opacity="0.9" />
      <circle cx="1093" cy="182" r="31" fill="#0e1116" opacity="0.55" />
    </svg>
  );
}

const HILLS = {
  far: "M0 520 C160 470 300 455 460 488 C610 520 720 450 880 440 C1040 430 1180 492 1300 476 C1370 467 1410 470 1440 476 L1440 900 L0 900Z",
  mid: "M0 600 C140 560 280 548 420 580 C560 612 660 560 820 548 C980 536 1100 590 1240 596 C1330 600 1400 586 1440 578 L1440 900 L0 900Z",
  near: "M0 700 C180 660 320 652 520 676 C700 698 820 664 1000 656 C1180 648 1320 684 1440 676 L1440 900 L0 900Z",
};

export function Hill({ layer, className }: { layer: keyof typeof HILLS; className?: string }) {
  const fill = { far: "#151b25", mid: "#10151d", near: "#0a0d12" }[layer];
  return (
    <svg className={className} viewBox="0 0 1440 900" preserveAspectRatio="xMidYMax slice" aria-hidden="true" focusable="false">
      <path d={HILLS[layer]} fill={fill} />
      {layer === "far" && <path d={HILLS.far} fill="none" stroke="#64748b" strokeOpacity="0.18" strokeWidth="1.2" />}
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
    delay: lilyRng.range(-6, 0),
    dur: lilyRng.range(5, 9),
  };
}).sort((a, b) => a.ground - b.ground);

export function LilyField({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 1440 900" preserveAspectRatio="xMidYMax slice" aria-hidden="true" focusable="false">
      <path d={HILLS.near} fill="#0a0d12" />
      {LILIES.map((l, i) => (
        <g
          key={i}
          className={styles.lilySway}
          style={{ transformOrigin: `${l.x.toFixed(1)}px ${l.ground.toFixed(1)}px`, animationDelay: `${l.delay.toFixed(1)}s`, animationDuration: `${l.dur.toFixed(1)}s` }}
        >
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
