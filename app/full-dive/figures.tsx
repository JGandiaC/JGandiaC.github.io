"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  PARAMS, POWER_NS, SIGNALS, clamp, defaultMix, drawPatient, powerAt, rng,
  simulateSession, type Arch, type PowerPoint, type SessionOut,
} from "./sim";
import { t, ui, type Lang, type Pair } from "./content";
import s from "./fulldive.module.css";

/* Palette, scoped to this route: amber is demonstrated, blue is simulated,
   red is a hard limit, green is something that can actually be measured. */
const AMBER = "#f0b429", BLUE = "#5b7fa6", RED = "#d4604a", GREEN = "#4fa67e",
      PAPER = "#dce3ec", DIM = "#8a96ad", LINE = "#24304a", SURFACE = "#121a2b";

const SANS = '13px "Helvetica Neue", Inter, system-ui, sans-serif';
const SMALL = '11px "Helvetica Neue", Inter, system-ui, sans-serif';

function useCanvas(height: number, draw: (c: CanvasRenderingContext2D, w: number, h: number) => void, deps: unknown[]) {
  const ref = useRef<HTMLCanvasElement>(null);
  const drawRef = useRef(draw);
  drawRef.current = draw;
  const render = useCallback(() => {
    const cv = ref.current;
    if (!cv) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = cv.clientWidth;
    if (!w) return;
    if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(height * dpr)) {
      cv.width = Math.round(w * dpr);
      cv.height = Math.round(height * dpr);
    }
    const c = cv.getContext("2d");
    if (!c) return;
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    c.clearRect(0, 0, w, height);
    drawRef.current(c, w, height);
  }, [height]);
  useEffect(() => {
    render();
    const ro = new ResizeObserver(render);
    if (ref.current) ro.observe(ref.current);
    return () => ro.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [render, ...deps]);
  return { ref, render };
}

const label = (c: CanvasRenderingContext2D, text: string, x: number, y: number,
               o: { color?: string; align?: CanvasTextAlign; font?: string } = {}) => {
  c.font = o.font ?? SANS;
  c.fillStyle = o.color ?? DIM;
  c.textAlign = o.align ?? "left";
  c.textBaseline = "middle";
  c.fillText(text, x, y);
};

const reduced = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ======================================================= 1. the funnel */
/** Channels the retina delivers, against percepts any interface has written.
    The animation is the argument: almost nothing gets through. */
export function Funnel({ lang }: { lang: Lang }) {
  const phase = useRef(0);
  const { ref, render } = useCanvas(320, (c, w, h) => {
    const left = 12, right = w - 12, midY = h / 2;
    const gateX = w * 0.62;
    const ticks = 140;
    for (let i = 0; i < ticks; i++) {
      const p = ((i / ticks) + phase.current) % 1;
      const y = midY + Math.sin(i * 12.9898) * (h * 0.4);
      const x = left + p * (gateX - left);
      c.globalAlpha = 0.12 + 0.5 * (1 - p);
      c.fillStyle = BLUE;
      c.fillRect(x, y, 10, 1.4);
    }
    c.globalAlpha = 1;
    // the gate
    c.strokeStyle = RED;
    c.lineWidth = 1.5;
    c.beginPath();
    c.moveTo(gateX, 14);
    c.lineTo(gateX, h - 14);
    c.stroke();
    // what survives it
    for (let i = 0; i < 7; i++) {
      const p = ((i / 7) * 1.4 + phase.current * 0.55) % 1;
      const y = midY + (i - 3) * 13;
      c.fillStyle = AMBER;
      c.globalAlpha = 0.35 + 0.65 * (1 - Math.abs(p - 0.5) * 2);
      c.fillRect(gateX + 6 + p * (right - gateX - 16), y, 14, 2);
    }
    c.globalAlpha = 1;
    label(c, "~10 Mbit/s", left, 18, { color: BLUE });
    label(c, t({ es: "lo que entrega la retina", en: "what the retina delivers" }, lang), left, 34, { font: SMALL });
    label(c, "~40 bit/s", right, 18, { color: AMBER, align: "right" });
    label(c, t(ui.achieved, lang), right, 34, { align: "right", font: SMALL });
    label(c, t({ es: "4–6 órdenes de magnitud", en: "4–6 orders of magnitude" }, lang), gateX - 10, h - 20,
      { align: "right", color: RED, font: SMALL });
    if (!reduced()) phase.current = (phase.current + 0.0022) % 1;
  }, [lang]);

  useEffect(() => {
    if (reduced()) return;
    let id = 0;
    const loop = () => { render(); id = requestAnimationFrame(loop); };
    id = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(id);
  }, [render]);

  return <canvas ref={ref} className={s.canvas} style={{ height: 320 }}
    aria-label={t({ es: "Canales que entrega la retina frente a percepciones que una interfaz ha conseguido escribir",
                    en: "Channels the retina delivers against percepts an interface has managed to write" }, lang)} />;
}

/* ==================================================== 2. the bandwidth */
export function Bandwidth({ lang }: { lang: Lang }) {
  const { ref } = useCanvas(300, (c, w, h) => {
    const padL = 10, top = 40, bottom = h - 30;
    const lo = Math.log10(0.3), hi = Math.log10(3600);
    const X = (sec: number) => padL + ((Math.log10(sec) - lo) / (hi - lo)) * (w - padL - 12);
    for (const [sec, txt] of [[1, "1 s"], [10, "10 s"], [60, "1 min"], [600, "10 min"], [3600, "1 h"]] as [number, string][]) {
      c.strokeStyle = LINE;
      c.lineWidth = 1;
      c.beginPath(); c.moveTo(X(sec), top - 14); c.lineTo(X(sec), bottom + 8); c.stroke();
      label(c, txt, X(sec), bottom + 20, { align: "center", font: SMALL });
    }
    const rowH = (bottom - top - 40) / SIGNALS.length;
    SIGNALS.forEach((sg, i) => {
      const y = top + 12 + i * rowH + rowH / 2;
      const col = sg.period <= 3 ? GREEN : sg.period > 60 ? RED : BLUE;
      c.fillStyle = col;
      c.globalAlpha = 0.26;
      c.fillRect(padL, y - 8, X(sg.period) - padL, 16);
      c.globalAlpha = 1;
      c.fillRect(X(sg.period) - 2, y - 10, 2, 20);
      label(c, lang === "es" ? sg.es : sg.en, padL + 7, y, { color: PAPER });
      label(c, sg.period < 60 ? `${sg.period} s` : `${Math.round(sg.period / 60)} min`, X(sg.period) + 8, y, { color: col, font: SMALL });
    });
    const marks: [number, Pair, string][] = [
      [600, { es: "pico del dolor episódico", en: "breakthrough pain peak" }, AMBER],
      [900, { es: "cibermareo severo", en: "severe cybersickness" }, RED],
      [2640, { es: "cura de quemados", en: "burn dressing change" }, RED],
    ];
    marks.forEach(([sec, txt, col], i) => {
      c.strokeStyle = col;
      c.setLineDash([3, 3]);
      c.beginPath(); c.moveTo(X(sec), top - 14); c.lineTo(X(sec), bottom + 2); c.stroke();
      c.setLineDash([]);
      label(c, t(txt, lang), X(sec) - 6, top - 26 + i * 13, { align: "right", color: col, font: SMALL });
    });
    label(c, t({ es: "periodo mínimo de actualización del lazo", en: "minimum loop update period" }, lang), padL, 14, { font: SMALL });
  }, [lang]);
  return <canvas ref={ref} className={s.canvas} style={{ height: 300 }}
    aria-label={t({ es: "Periodo mínimo de actualización de cada señal frente a la dinámica del dolor",
                    en: "Minimum update period of each signal against the dynamics of pain" }, lang)} />;
}

/* ================================================= 3. the architectures */
export function Architectures({ lang }: { lang: Lang }) {
  const phase = useRef(0);
  const { ref, render } = useCanvas(340, (c, w, h) => {
    const bw = Math.min(118, (w - 60) / 5), bh = 42;
    const gap = (w - 16 - bw * 5) / 4;
    const box = (x: number, y: number, a: string, b: string, col: string) => {
      c.strokeStyle = col; c.lineWidth = 1.2; c.fillStyle = SURFACE;
      c.fillRect(x, y, bw, bh); c.strokeRect(x, y, bw, bh);
      label(c, a, x + bw / 2, y + (b ? 15 : bh / 2), { align: "center", color: col, font: SMALL });
      if (b) label(c, b, x + bw / 2, y + 29, { align: "center", font: SMALL });
    };
    const arrow = (x1: number, y: number, x2: number, broken: boolean, col: string, off: number) => {
      c.strokeStyle = broken ? RED : col; c.lineWidth = 1.2;
      c.setLineDash(broken ? [4, 4] : []);
      c.beginPath(); c.moveTo(x1, y); c.lineTo(x2, y); c.stroke();
      c.setLineDash([]);
      c.beginPath(); c.moveTo(x2, y); c.lineTo(x2 - 5, y - 3.5); c.lineTo(x2 - 5, y + 3.5);
      c.closePath(); c.fillStyle = broken ? RED : col; c.fill();
      if (!reduced()) {
        const p = (phase.current + off) % 1;
        c.fillStyle = broken ? RED : AMBER;
        c.beginPath(); c.arc(x1 + (x2 - x1) * p, y, 2.4, 0, 7); c.fill();
      }
    };
    const rows: [number, [string, string, string][], string, Pair][] = [
      [60, [
        [t({ es: "paciente", en: "patient" }, lang), "", PAPER],
        [t({ es: "bioseñal", en: "biosignal" }, lang), t({ es: "ruidosa", en: "noisy" }, lang), BLUE],
        [t({ es: "decodificador", en: "decoder" }, lang), t({ es: "de DOLOR", en: "of PAIN" }, lang), RED],
        [t({ es: "política", en: "policy" }, lang), "", BLUE],
        [t({ es: "contenido", en: "content" }, lang), "", BLUE],
      ], RED, { es: "① sobre el dolor estimado — no se identifica", en: "① on estimated pain — not identified" }],
      [214, [
        [t({ es: "paciente", en: "patient" }, lang), "", PAPER],
        [t({ es: "compromiso", en: "engagement" }, lang), t({ es: "medible", en: "measurable" }, lang), GREEN],
        [t({ es: "control a rango", en: "control to range" }, lang), t({ es: "solo reduce", en: "reduce only" }, lang), GREEN],
        [t({ es: "contenido", en: "content" }, lang), "", BLUE],
        [t({ es: "dolor", en: "pain" }, lang), t({ es: "variable final", en: "endpoint" }, lang), AMBER],
      ], GREEN, { es: "② sobre la dosis entregada — el dolor queda fuera", en: "② on delivered dose — pain sits outside" }],
    ];
    rows.forEach(([y, boxes, col, caption], ri) => {
      boxes.forEach((b, i) => box(8 + i * (bw + gap), y, b[0], b[1], b[2]));
      const n = ri === 0 ? 4 : 3;
      for (let i = 0; i < n; i++) {
        arrow(8 + i * (bw + gap) + bw, y + bh / 2, 8 + (i + 1) * (bw + gap), ri === 0 && i === 1, col, i * 0.25);
      }
      const lastX = 8 + n * (bw + gap) + bw / 2;
      c.strokeStyle = col; c.lineWidth = 1.2;
      c.setLineDash(ri === 0 ? [4, 4] : []);
      c.beginPath();
      c.moveTo(lastX, y + bh); c.lineTo(lastX, y + bh + 22);
      c.lineTo(8 + bw / 2, y + bh + 22); c.lineTo(8 + bw / 2, y + bh);
      c.stroke(); c.setLineDash([]);
      label(c, t(caption, lang), 8, y - 24, { color: col });
    });
    if (!reduced()) phase.current = (phase.current + 0.004) % 1;
  }, [lang]);

  useEffect(() => {
    if (reduced()) return;
    let id = 0;
    const loop = () => { render(); id = requestAnimationFrame(loop); };
    id = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(id);
  }, [render]);

  return <canvas ref={ref} className={s.canvas} style={{ height: 340 }}
    aria-label={t({ es: "Las dos arquitecturas del lazo: sobre la estimación de dolor y sobre la dosis entregada",
                    en: "The two loop architectures: on the pain estimate and on the delivered dose" }, lang)} />;
}

/* ====================================================== 4. one session */
export function Session({ lang }: { lang: Lang }) {
  const [arch, setArch] = useState<Arch>("dose");
  const [type, setType] = useState("mix");
  const [signal, setSignal] = useState("eda");
  const [noise, setNoise] = useState(0.75);
  const [seed, setSeed] = useState(11);
  const [out, setOut] = useState<SessionOut | null>(null);

  useEffect(() => {
    const r = rng(seed);
    const mix = type === "mix" ? defaultMix()
      : type === "responder" ? { responder: 1, poor: 0, adverse: 0 }
      : type === "poor" ? { responder: 0, poor: 1, adverse: 0 }
      : { responder: 0, poor: 0, adverse: 1 };
    setOut(simulateSession(drawPatient(r, mix), { arch, signal, sem: noise, rand: r }));
  }, [arch, type, signal, noise, seed]);

  const { ref } = useCanvas(300, (c, w, h) => {
    if (!out) return;
    const tr = out.trace, pad = 8, top = 10, bot = h - 22;
    const X = (i: number) => pad + (i / (tr.length - 1)) * (w - 2 * pad);
    const Y = (v: number) => bot - (v / 10) * (bot - top);
    c.fillStyle = "rgba(91,127,166,.16)";
    tr.forEach((p, i) => { if (p.wide) c.fillRect(X(i), top, (w - 2 * pad) / tr.length + 0.6, bot - top); });
    c.beginPath();
    tr.forEach((p, i) => c.lineTo(X(i), Y(clamp(p.hi, 0, 10))));
    for (let i = tr.length - 1; i >= 0; i--) c.lineTo(X(i), Y(clamp(tr[i].lo, 0, 10)));
    c.closePath(); c.fillStyle = "rgba(91,127,166,.3)"; c.fill();
    const line = (key: "a" | "felt" | "est" | "truth", col: string, lw: number, scale = 1) => {
      c.beginPath(); c.strokeStyle = col; c.lineWidth = lw;
      tr.forEach((p, i) => c.lineTo(X(i), Y(clamp(p[key] * scale, 0, 10))));
      c.stroke();
    };
    line("a", RED, 1.2, 8);
    line("felt", GREEN, 1.6);
    line("est", AMBER, 1.2);
    line("truth", PAPER, 1.9);
    for (let v = 0; v <= 10; v += 5) {
      c.strokeStyle = LINE;
      c.beginPath(); c.moveTo(pad, Y(v)); c.lineTo(w - pad, Y(v)); c.stroke();
      label(c, String(v), pad + 2, Y(v) - 8, { font: SMALL });
    }
    label(c, "0 min", pad, bot + 12, { font: SMALL });
    label(c, "44 min", w - pad, bot + 12, { align: "right", font: SMALL });
    if (out.withdrawn) label(c, t({ es: "abandonó por cibermareo", en: "withdrew, cybersickness" }, lang), w - pad, top + 8,
      { align: "right", color: RED, font: SMALL });
  }, [out, lang]);

  const pct = (v: number) => (Number.isFinite(v) ? `${Math.round(v * 100)}%` : "—");

  return (
    <div>
      <canvas ref={ref} className={s.canvas} style={{ height: 300 }}
        aria-label={t({ es: "Trayectoria simulada de una sesión de 44 minutos", en: "Simulated trajectory of a 44-minute session" }, lang)} />
      <ul className={s.legend}>
        <li><i style={{ background: PAPER }} />{t(ui.truth, lang)}</li>
        <li><i style={{ background: AMBER }} />{t(ui.estimate, lang)}</li>
        <li><i style={{ background: BLUE }} />{t(ui.interval, lang)}</li>
        <li><i style={{ background: GREEN }} />{t(ui.felt, lang)}</li>
        <li><i style={{ background: RED }} />{t(ui.dose, lang)}</li>
      </ul>
      <div className={s.controls}>
        <label>{t(ui.arch, lang)}
          <select value={arch} onChange={(e) => setArch(e.target.value as Arch)}>
            <option value="dose">{t(ui.archDose, lang)}</option>
            <option value="pain">{t(ui.archPain, lang)}</option>
            <option value="open">{t(ui.archOpen, lang)}</option>
            <option value="none">{t(ui.archNone, lang)}</option>
          </select>
        </label>
        <label>{t(ui.patient, lang)}
          <select value={type} onChange={(e) => setType(e.target.value)}>
            <option value="mix">{t(ui.mixed, lang)}</option>
            <option value="responder">{t(ui.responder, lang)}</option>
            <option value="poor">{t(ui.poor, lang)}</option>
            <option value="adverse">{t(ui.adverse, lang)}</option>
          </select>
        </label>
        <label>{t(ui.signal, lang)}
          <select value={signal} onChange={(e) => setSignal(e.target.value)}>
            {SIGNALS.map((sg) => <option key={sg.id} value={sg.id}>{(lang === "es" ? sg.es : sg.en)} · {sg.period} s</option>)}
          </select>
        </label>
        <label>{t(ui.noise, lang)} <b>{noise.toFixed(2)}</b>
          <input type="range" min={0.3} max={2} step={0.05} value={noise} onChange={(e) => setNoise(+e.target.value)} />
        </label>
        <button type="button" onClick={() => setSeed((x) => (x * 7 + 13) % 99991)}>{t(ui.another, lang)}</button>
      </div>
      <div className={s.readout}>
        <div><span>{t(ui.meanPain, lang)}</span><b>{out ? out.meanPain.toFixed(2) : "—"}</b></div>
        <div><span>{t(ui.inWindow, lang)}</span><b>{out ? pct(out.timeInWindow) : "—"}</b></div>
        <div><span>{t(ui.coverage, lang)}</span><b>{out ? pct(out.coverage) : "—"}</b></div>
        <div><span>{t(ui.exhausted, lang)}</span><b>{out ? pct(out.exhausted) : "—"}</b></div>
        <div><span>{t(ui.withdrew, lang)}</span><b>{out ? t(out.withdrawn ? ui.yes : ui.no, lang) : "—"}</b></div>
      </div>
    </div>
  );
}

/* ==================================================== 5. the extinction */
export function Extinction({ lang }: { lang: Lang }) {
  const [rate, setRate] = useState(0.25);
  const { ref } = useCanvas(270, (c, w, h) => {
    const pad = 38, top = 14, bot = h - 26, sessions = 20;
    const X = (i: number) => pad + (i / (sessions - 1)) * (w - pad - 12);
    const Y = (v: number) => bot - v * (bot - top);
    [0, 0.5, 1].forEach((v) => {
      c.strokeStyle = LINE;
      c.beginPath(); c.moveTo(pad, Y(v)); c.lineTo(w - 12, Y(v)); c.stroke();
      label(c, `${Math.round(v * 100)}%`, pad - 6, Y(v), { align: "right", font: SMALL });
    });
    const curve = (protect: number, col: string) => {
      c.beginPath(); c.strokeStyle = col; c.lineWidth = 1.9;
      for (let i = 0; i < sessions; i++) c.lineTo(X(i), Y(Math.pow(1 - rate * (1 - protect), i)));
      c.stroke();
    };
    curve(0, RED);
    curve(PARAMS.partialProtect.v, GREEN);
    label(c, t({ es: "efecto analgésico conservado", en: "analgesic effect retained" }, lang), pad, top + 2, { font: SMALL });
    label(c, t({ es: "sesión 1", en: "session 1" }, lang), pad, bot + 12, { font: SMALL });
    label(c, t({ es: "sesión 20", en: "session 20" }, lang), w - 12, bot + 12, { align: "right", font: SMALL });
    if (rate === 0) label(c, t({ es: "tasa a cero: la hipótesis no predice nada", en: "rate at zero: the hypothesis predicts nothing" }, lang),
      w - 14, top + 18, { align: "right", font: SMALL });
  }, [rate, lang]);

  return (
    <div>
      <canvas ref={ref} className={s.canvas} style={{ height: 270 }}
        aria-label={t({ es: "Efecto analgésico conservado a lo largo de veinte sesiones bajo refuerzo continuo y parcial",
                        en: "Analgesic effect retained across twenty sessions under continuous and partial reinforcement" }, lang)} />
      <ul className={s.legend}>
        <li><i style={{ background: RED }} />{t(ui.continuous, lang)}</li>
        <li><i style={{ background: GREEN }} />{t(ui.partial, lang)}</li>
      </ul>
      <div className={s.controls}>
        <label>{t(ui.rate, lang)} <b>{rate.toFixed(2)}</b>
          <input type="range" min={0} max={0.6} step={0.02} value={rate} onChange={(e) => setRate(+e.target.value)} />
        </label>
      </div>
    </div>
  );
}

/* ========================================================= 6. the power */
export function Power({ lang }: { lang: Lang }) {
  const [adverse, setAdverse] = useState(0.15);
  const [reps, setReps] = useState(120);
  const [partial, setPartial] = useState(false);
  const [points, setPoints] = useState<PowerPoint[]>([]);
  const [busy, setBusy] = useState(false);

  const { ref } = useCanvas(320, (c, w, h) => {
    const padL = 40, padR = 14, top = 16, bot = h - 46;
    const X = (n: number) => padL + ((n - POWER_NS[0]) / (POWER_NS[POWER_NS.length - 1] - POWER_NS[0])) * (w - padL - padR);
    const Y = (p: number) => bot - p * (bot - top);
    [0, 0.5, 0.8, 1].forEach((v) => {
      c.strokeStyle = v === 0.8 ? AMBER : LINE;
      c.setLineDash(v === 0.8 ? [4, 4] : []);
      c.beginPath(); c.moveTo(padL, Y(v)); c.lineTo(w - padR, Y(v)); c.stroke();
      c.setLineDash([]);
      label(c, `${Math.round(v * 100)}%`, padL - 6, Y(v), { align: "right", color: v === 0.8 ? AMBER : DIM, font: SMALL });
    });
    POWER_NS.forEach((n) => label(c, String(n), X(n), bot + 14, { align: "center", font: SMALL }));
    label(c, t(ui.participants, lang), (padL + w) / 2, bot + 30, { align: "center", font: SMALL });
    label(c, t(ui.powerAxis, lang), padL, top, { font: SMALL });
    if (!points.length) {
      label(c, t(ui.run, lang), (padL + w) / 2, (top + bot) / 2, { align: "center", font: SANS });
      return;
    }
    c.beginPath(); c.strokeStyle = BLUE; c.lineWidth = 1.5;
    points.forEach((p) => c.lineTo(X(p.N), Y(p.power)));
    c.stroke();
    const e = (v: number) => Y(clamp(0.5 + v / 3, 0, 1));
    points.forEach((p) => {
      c.strokeStyle = "rgba(91,127,166,.55)"; c.lineWidth = 6;
      c.beginPath(); c.moveTo(X(p.N), e(p.lo)); c.lineTo(X(p.N), e(p.hi)); c.stroke();
      c.fillStyle = p.power >= 0.8 ? GREEN : AMBER;
      c.beginPath(); c.arc(X(p.N), Y(p.power), 3.4, 0, 7); c.fill();
    });
    c.strokeStyle = "rgba(220,227,236,.35)"; c.lineWidth = 1; c.setLineDash([2, 3]);
    c.beginPath(); c.moveTo(padL, Y(0.5)); c.lineTo(w - padR, Y(0.5)); c.stroke(); c.setLineDash([]);
    label(c, t(ui.zero, lang), w - padR, Y(0.5) - 9, { align: "right", font: SMALL });
  }, [points, lang]);

  const run = async () => {
    if (busy) return;
    setBusy(true);
    setPoints([]);
    const rest = 1 - adverse;
    const mix = { responder: rest * 0.53, poor: rest * 0.47, adverse };
    const acc: PowerPoint[] = [];
    for (const N of POWER_NS) {
      // One sample size per frame, so the page keeps answering while it runs.
      await new Promise((r) => setTimeout(r, 0));
      acc.push(powerAt(N, reps, mix, partial));
      setPoints([...acc]);
    }
    setBusy(false);
  };

  const hit = points.find((p) => p.power >= 0.8);
  const last = points[points.length - 1];

  return (
    <div>
      <canvas ref={ref} className={s.canvas} style={{ height: 320 }}
        aria-label={t({ es: "Curva de potencia obtenida por simulación de Monte Carlo frente al tamaño muestral",
                        en: "Power curve obtained by Monte Carlo simulation against sample size" }, lang)} />
      <div className={s.controls}>
        <label>{t(ui.adverseShare, lang)} <b>{Math.round(adverse * 100)}%</b>
          <input type="range" min={0} max={0.5} step={0.05} value={adverse} onChange={(e) => setAdverse(+e.target.value)} />
        </label>
        <label>{t(ui.reps, lang)} <b>{reps}</b>
          <input type="range" min={40} max={400} step={20} value={reps} onChange={(e) => setReps(+e.target.value)} />
        </label>
        <label>{t(ui.schedule, lang)}
          <select value={partial ? "partial" : "continuous"} onChange={(e) => setPartial(e.target.value === "partial")}>
            <option value="continuous">{t(ui.continuous, lang)}</option>
            <option value="partial">{t(ui.partial, lang)}</option>
          </select>
        </label>
        <button type="button" onClick={run} disabled={busy}>{busy ? t(ui.running, lang) : t(ui.run, lang)}</button>
      </div>
      <div className={s.readout}>
        <div><span>{t(ui.n80, lang)}</span><b>{points.length ? (hit ? hit.N : ">110") : "—"}</b></div>
        <div><span>{t(ui.effect, lang)}</span><b>{last ? last.median.toFixed(2) : "—"}</b></div>
      </div>
    </div>
  );
}

/* =============================================== 7. parameter provenance */
export function Provenance({ lang }: { lang: Lang }) {
  const name = { lit: ui.paramLit, proxy: ui.paramProxy, invented: ui.paramInvented };
  return (
    <table className={s.table}>
      <thead>
        <tr>
          <th>{t({ es: "Parámetro", en: "Parameter" }, lang)}</th>
          <th>{t({ es: "Valor", en: "Value" }, lang)}</th>
          <th>{t({ es: "Origen", en: "Origin" }, lang)}</th>
          <th>{t({ es: "Nota", en: "Note" }, lang)}</th>
        </tr>
      </thead>
      <tbody>
        {Object.entries(PARAMS).map(([k, p]) => (
          <tr key={k}>
            <td><code>{k}</code></td>
            <td className={s.num}>{lang === "es" ? String(p.v).replace(".", ",") : p.v}</td>
            <td><span className={`${s.tag} ${s[p.tag]}`}>{t(name[p.tag], lang)}</span></td>
            <td>{lang === "es" ? p.es : p.en}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
