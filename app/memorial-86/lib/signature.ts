import { createRng } from "./random";

type Point = { x: number; y: number };

export type Signature = {
  /** Cubic Bézier paths, in drawing order. */
  strokes: string[];
  /** Small pen taps (dots over letters). */
  dots: Point[];
};

const r2 = (n: number) => Math.round(n * 100) / 100;

/** Catmull-Rom spline through the points, emitted as cubic Bézier segments. */
function smoothPath(points: Point[], tension = 1) {
  if (points.length < 2) return "";
  let d = `M${r2(points[0].x)} ${r2(points[0].y)}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i - 1] ?? points[i];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[i + 2] ?? p2;
    const c1 = { x: p1.x + ((p2.x - p0.x) / 6) * tension, y: p1.y + ((p2.y - p0.y) / 6) * tension };
    const c2 = { x: p2.x - ((p3.x - p1.x) / 6) * tension, y: p2.y - ((p3.y - p1.y) / 6) * tension };
    d += ` C${r2(c1.x)} ${r2(c1.y)} ${r2(c2.x)} ${r2(c2.y)} ${r2(p2.x)} ${r2(p2.y)}`;
  }
  return d;
}

/**
 * Procedural handwritten signature inside a `width × height` box.
 * Pure function of the seed: the same seed always draws the same signature.
 */
export function generateSignature(seed: number, width = 100, height = 32): Signature {
  const rng = createRng(seed);
  const baseline = height * rng.range(0.58, 0.68);
  const xHeight = height * rng.range(0.16, 0.24);
  const slant = rng.range(0.12, 0.38); // forward lean, as a hand would write
  const strokes: string[] = [];
  const dots: Point[] = [];

  const lean = (p: Point): Point => ({ x: p.x + (baseline - p.y) * slant, y: p.y });

  const word = (startX: number, endX: number) => {
    const pts: Point[] = [{ x: startX, y: baseline - xHeight * rng.range(0.4, 1.6) }];
    let x = startX;
    let up = true;
    while (x < endX) {
      x += rng.range(2.4, 5.6);
      const roll = rng.next();
      if (roll < 0.16) {
        // ascender loop: rise high, curl back, come down
        const top = baseline - xHeight * rng.range(2.2, 3.1);
        pts.push({ x, y: top }, { x: x - rng.range(1.5, 3), y: top + xHeight * 0.6 }, { x: x + 1, y: baseline });
        x += 1.5;
      } else if (roll < 0.26) {
        // descender loop below the baseline
        const bottom = baseline + xHeight * rng.range(1.4, 2.2);
        pts.push({ x, y: bottom }, { x: x - rng.range(1.5, 2.8), y: bottom - xHeight * 0.5 }, { x: x + 1.2, y: baseline - xHeight * 0.4 });
        x += 1.5;
      } else {
        pts.push({ x, y: up ? baseline - xHeight * rng.range(0.75, 1.15) : baseline + rng.range(-0.5, 0.8) });
        up = !up;
      }
      if (rng.next() < 0.07) dots.push(lean({ x: x + rng.range(-1, 2), y: baseline - xHeight * rng.range(2, 2.6) }));
    }
    return pts.map(lean);
  };

  const margin = width * 0.06;
  const usable = width - margin * 2 - height * slant * 0.6;
  const split = rng.next() < 0.6;
  const firstEnd = margin + usable * (split ? rng.range(0.32, 0.45) : rng.range(0.7, 0.85));
  const first = word(margin, firstEnd);
  strokes.push(smoothPath(first, rng.range(0.9, 1.15)));

  let last = first[first.length - 1];
  if (split) {
    const second = word(firstEnd + rng.range(3, 6), margin + usable * rng.range(0.82, 0.95));
    strokes.push(smoothPath(second, rng.range(0.9, 1.15)));
    last = second[second.length - 1];
  }

  // Underline flourish: leaves the last letter, swings back under the name.
  const sweepY = baseline + xHeight * rng.range(1.6, 2.4);
  const flourish: Point[] = [
    last,
    { x: last.x + rng.range(2, 6), y: sweepY - xHeight * 0.5 },
    { x: width * rng.range(0.55, 0.7), y: sweepY + rng.range(-1, 1.5) },
    { x: margin + rng.range(0, width * 0.12), y: sweepY + rng.range(-2, 1) },
  ];
  if (rng.next() < 0.7) strokes.push(smoothPath(flourish, 0.9));

  return { strokes, dots };
}
