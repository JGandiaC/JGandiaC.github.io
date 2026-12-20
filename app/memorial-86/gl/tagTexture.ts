import * as THREE from "three";
import { createRng, hashString } from "../lib/random";
import { formatDay, layoutName, serialFor } from "../lib/records";
import { generateSignature } from "../lib/signature";

/** Face of the tag in shape units: width 1, height 1.56 (same proportions as the SVG tag). */
export const FACE_W = 1;
export const FACE_H = 1.56;

const W = 320;
const H = Math.round(W * FACE_H);
const S = W / 100; // SVG tag units → canvas px (the SVG face is 100 units wide)
const toX = (svgX: number) => (svgX - 10) * S;
const toY = (svgY: number) => (svgY - 36) * S;

type Face = { map: THREE.CanvasTexture; bump: THREE.CanvasTexture };

/**
 * Paints the engraving of one tag: a colour map (brushed steel, dark grooves with a lit lip)
 * and a bump map (grooves cut into the metal). Pure function of name, date and seed.
 */
export function paintTagFace(name: string, date: string, seed: number, font: string): Face {
  const color = document.createElement("canvas");
  const bump = document.createElement("canvas");
  color.width = bump.width = W;
  color.height = bump.height = H;
  const c = color.getContext("2d")!;
  const b = bump.getContext("2d")!;
  const rng = createRng(seed ^ 0x5bd1e995);

  // Steel with brushed grain
  const g = c.createLinearGradient(0, 0, W, H);
  g.addColorStop(0, "#e3e8ef");
  g.addColorStop(0.45, "#b3bdca");
  g.addColorStop(1, "#d3dae3");
  c.fillStyle = g;
  c.fillRect(0, 0, W, H);
  b.fillStyle = "#808080";
  b.fillRect(0, 0, W, H);
  for (let i = 0; i < 220; i++) {
    const y = rng.range(0, H);
    const x = rng.range(-80, W);
    const len = rng.range(40, 260);
    const light = rng.next() > 0.45;
    c.fillStyle = light ? `rgba(255,255,255,${rng.range(0.05, 0.25)})` : `rgba(15,23,42,${rng.range(0.04, 0.16)})`;
    c.fillRect(x, y, len, rng.range(0.5, 1.4));
    b.fillStyle = light ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.06)";
    b.fillRect(x, y, len, 1);
  }
  // Wear: scratches and pits
  for (let i = 0; i < rng.int(8, 18); i++) {
    const x = rng.range(10, W - 10);
    const y = rng.range(10, H - 10);
    const a = rng.range(0, Math.PI);
    const len = rng.range(10, 60);
    for (const ctx of [c, b]) {
      ctx.strokeStyle = ctx === c ? "rgba(30,41,59,0.28)" : "rgba(0,0,0,0.35)";
      ctx.lineWidth = rng.range(0.6, 1.4);
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + Math.cos(a) * len, y + Math.sin(a) * len);
      ctx.stroke();
    }
  }
  // Edge darkening
  const v = c.createRadialGradient(W * 0.45, H * 0.4, W * 0.3, W / 2, H / 2, W * 0.95);
  v.addColorStop(0, "rgba(14,17,22,0)");
  v.addColorStop(1, "rgba(14,17,22,0.4)");
  c.fillStyle = v;
  c.fillRect(0, 0, W, H);

  const engrave = (text: string, svgY: number, size: number, spacing: number) => {
    const px = size * S;
    for (const ctx of [c, b]) {
      ctx.font = `500 ${px}px ${font}`;
      ctx.textAlign = "center";
      ctx.textBaseline = "alphabetic";
      if ("letterSpacing" in ctx) (ctx as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = `${spacing * S}px`;
    }
    const w = c.measureText(text).width;
    const maxW = 88 * S;
    const fit = w > maxW ? maxW / w : 1;
    const draw = (ctx: CanvasRenderingContext2D, fill: string, dy: number) => {
      ctx.save();
      ctx.translate(W / 2, toY(svgY) + dy);
      ctx.scale(fit, fit);
      ctx.fillStyle = fill;
      ctx.fillText(text, 0, 0);
      ctx.restore();
    };
    draw(c, "rgba(248,250,252,0.65)", 1.6);
    draw(c, "#222b38", 0);
    draw(b, "#000", 0);
  };

  const lines = layoutName(name);
  const afterName = lines.length > 1 ? 118 : 114;
  engrave(`86 · ESC. ${(hashString(String(seed)) % 900) + 100}`, 74, 6.2, 1.4);
  (lines.length > 1 ? [92, 104] : [99]).forEach((y, i) => engrave(lines[i], y, lines.length > 1 ? 9.5 : 11, 0.6));
  engrave(formatDay(date), afterName + 12, 7.2, 0.8);
  engrave(`SN ${serialFor(seed)}`, afterName + 23, 5.6, 0.6);

  // Procedural signature, etched
  const sig = generateSignature(seed, 100, 32);
  for (const ctx of [c, b]) {
    ctx.save();
    ctx.translate(toX(16), toY(afterName + 30));
    ctx.scale(0.88 * S, 0.88 * S);
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    for (const d of sig.strokes) {
      const path = new Path2D(d);
      if (ctx === c) {
        ctx.strokeStyle = "rgba(248,250,252,0.55)";
        ctx.lineWidth = 1.2;
        ctx.save();
        ctx.translate(0, 0.5);
        ctx.stroke(path);
        ctx.restore();
      }
      ctx.strokeStyle = ctx === c ? "#1f2937" : "#000";
      ctx.lineWidth = 1.05;
      ctx.stroke(path);
    }
    ctx.fillStyle = ctx === c ? "#1f2937" : "#000";
    for (const p of sig.dots) {
      ctx.beginPath();
      ctx.arc(p.x, p.y, 0.8, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  const map = new THREE.CanvasTexture(color);
  map.colorSpace = THREE.SRGBColorSpace;
  const bumpTex = new THREE.CanvasTexture(bump);
  for (const t of [map, bumpTex]) {
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(1 / FACE_W, 1 / FACE_H); // extruded faces use shape coordinates as UVs
    t.anisotropy = 4;
  }
  return { map, bump: bumpTex };
}

/** Tag outline with the punched hole, in face units, origin bottom-left. */
export function tagShape() {
  const r = 0.17;
  const s = new THREE.Shape();
  s.moveTo(r, 0);
  s.lineTo(FACE_W - r, 0);
  s.quadraticCurveTo(FACE_W, 0, FACE_W, r);
  s.lineTo(FACE_W, FACE_H - r);
  s.quadraticCurveTo(FACE_W, FACE_H, FACE_W - r, FACE_H);
  s.lineTo(r, FACE_H);
  s.quadraticCurveTo(0, FACE_H, 0, FACE_H - r);
  s.lineTo(0, r);
  s.quadraticCurveTo(0, 0, r, 0);
  const hole = new THREE.Path();
  // SVG hole at (60, 53) r 5.5 → face units
  hole.absarc(0.5, FACE_H - (53 - 36) / 100, 0.055, 0, Math.PI * 2, true);
  s.holes.push(hole);
  return s;
}
