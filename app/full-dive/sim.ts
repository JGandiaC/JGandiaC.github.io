/* Generative model of a patient in pain, and of a device trying to help.
   Ported from the research repository's in-silico engine.

   Nothing here is a measurement. Each parameter carries a provenance tag:
   'lit' is a literature value, 'proxy' is borrowed from an adjacent
   phenomenon, and 'invented' means nobody has measured it and the number
   exists so the model can run. The page prints those tags, and the two
   load-bearing inventions — the autocorrelation of pain ratings and the
   minute-by-minute shape of a procedure — have never been published at all. */

export type Tag = "lit" | "proxy" | "invented";
export type Param = { v: number; tag: Tag; es: string; en: string };

export const PARAMS: Record<string, Param> = {
  baseline: { v: 3.6, tag: "proxy",
    es: "el pico de una cura de quemados es VAS 4,2 (DE 3,3), lo que implica un nivel de reposo menor",
    en: "burn dressing-change peak is VAS 4.2 (SD 3.3), implying a lower resting level" },
  peak: { v: 8.2, tag: "proxy",
    es: "desbridamiento en tanque: «peor dolor» 7,6; cura de apósito 4,2",
    en: "hydrotank debridement worst pain 7.6; dressing change 4.2" },
  tauRise: { v: 600, tag: "lit",
    es: "el dolor episódico alcanza su pico en una mediana de 10 min",
    en: "breakthrough pain reaches its peak in a median of 10 min" },
  tauFall: { v: 1800, tag: "lit",
    es: "duración mediana del episodio, 30–60 min",
    en: "median episode duration, 30–60 min" },
  procedureLen: { v: 2640, tag: "lit",
    es: "cura de quemados media, 44 min (DE 20,2)",
    en: "mean burn dressing change, 44 min (SD 20.2)" },
  ar1: { v: 0.92, tag: "invented",
    es: "no existe publicada ninguna autocorrelación de las puntuaciones de dolor",
    en: "no autocorrelation of pain ratings has ever been published" },
  sem: { v: 0.75, tag: "lit",
    es: "error estándar de medida del NRS, 0,48–1,02 puntos",
    en: "NRS standard error of measurement, 0.48–1.02 points" },
  dropout: { v: 0.08, tag: "invented",
    es: "caída de sensor; no medida para este montaje",
    en: "sensor dropout; unmeasured for this montage" },
  motionGain: { v: 2.4, tag: "invented",
    es: "multiplicador del ruido mientras se manipula al paciente",
    en: "noise multiplier while the patient is handled" },
  gainResponder: { v: 0.53, tag: "lit",
    es: "analgesia por realidad virtual, 53 % en el subgrupo más sensible",
    en: "virtual-reality analgesia, 53% in the most responsive subgroup" },
  gainPoor: { v: 0.1, tag: "lit",
    es: "10 % en lesionados por explosión: un factor cinco de diferencia",
    en: "10% in the blast-injury subgroup: a fivefold spread" },
  gainAdverse: { v: -0.38, tag: "lit",
    es: "un ensayo de 2009 en quemados encontró más dolor con realidad virtual, 7,3 frente a 5,3",
    en: "a 2009 burn trial found more pain with virtual reality, 7.3 against 5.3" },
  nocebo: { v: 0.5, tag: "lit",
    es: "nocebo g = 0,50 en 105 experimentos; los dispositivos dan efectos grandes",
    en: "nocebo g = 0.50 across 105 experiments; devices produce large effects" },
  extinctRate: { v: 0.25, tag: "invented",
    es: "extinción por episodio reforzado; la dirección está respaldada, la tasa no",
    en: "extinction per reinforced episode; the direction is supported, the rate is not" },
  partialProtect: { v: 0.85, tag: "invented",
    es: "el refuerzo parcial resiste la extinción; el tamaño de esa protección es una elección",
    en: "partial reinforcement resists extinction; the size of that protection is a choice" },
  doseLo: { v: 0.35, tag: "invented",
    es: "borde inferior de la ventana de inmersión entregada; no existe un objetivo equivalente al ECAP",
    en: "lower edge of the delivered-immersion window; no ECAP-equivalent target exists" },
  doseHi: { v: 0.7, tag: "invented",
    es: "borde superior, fijado por debajo del umbral de mareo y no por eficacia",
    en: "upper edge, set below the sickness threshold rather than from efficacy" },
  sickOnset: { v: 600, tag: "lit",
    es: "cibermareo: ~25 % ya severo a los 10 min, y sigue subiendo pasados los 15",
    en: "cybersickness: ~25% already severe by 10 min, still rising past 15" },
  mixAdverse: { v: 0.15, tag: "invented",
    es: "proporción que empeora: el número inventado de mayor consecuencia de toda la página",
    en: "share who get worse: the most consequential invented number on this page" },
};

const P = Object.fromEntries(Object.entries(PARAMS).map(([k, o]) => [k, o.v])) as Record<string, number>;

export type Signal = { id: string; es: string; en: string; period: number; tag: Tag; es_note: string; en_note: string };

/** The floor each signal puts under the loop's update period. The controller
    can never be faster than its slowest necessary measurement. */
export const SIGNALS: Signal[] = [
  { id: "pupil", es: "Pupilometría", en: "Pupillometry", period: 1.25, tag: "lit",
    es_note: "dilatación: inicio 0,3 s, pico 1,25 s", en_note: "dilation: onset 0.3 s, peak 1.25 s" },
  { id: "eda", es: "Respuesta electrodérmica", en: "Electrodermal response", period: 3, tag: "proxy",
    es_note: "latencia y recuperación sin medir para este uso", en_note: "latency and recovery unmeasured for this use" },
  { id: "rmssd", es: "RMSSD", en: "RMSSD", period: 10, tag: "lit",
    es_note: "válido desde un solo registro de 10 s", en_note: "valid from a single 10 s record" },
  { id: "hf", es: "Potencia HF", en: "HF power", period: 240, tag: "lit",
    es_note: "necesita unos 4 min de registro", en_note: "needs about 4 min of record" },
  { id: "nrs", es: "Autoinforme NRS", en: "Self-report NRS", period: 60, tag: "invented",
    es_note: "preguntar más a menudo cambia lo que se mide", en_note: "asking more often changes what is measured" },
];

/* ------------------------------------------------------------------ RNG */
export function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export function gaussFrom(r: () => number) {
  let u = 0, v = 0;
  while (u === 0) u = r();
  while (v === 0) v = r();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}
export const clamp = (x: number, a: number, b: number) => (x < a ? a : x > b ? b : x);

export type PatientType = "responder" | "poor" | "adverse";
export type Patient = { type: PatientType; gain: number; base: number; peak: number; sens: number; nocebo: number; exhausted: number };
export type Mix = { responder: number; poor: number; adverse: number };

export const defaultMix = (): Mix => {
  const adverse = P.mixAdverse, rest = 1 - adverse;
  return { responder: rest * 0.53, poor: rest * 0.47, adverse };
};

/** Response is drawn from a three-component mixture, because large within-group
    effects alongside small effects against sham is the signature of one. */
export function drawPatient(r: () => number, mix: Mix = defaultMix(), sem = P.sem): Patient {
  const u = r();
  let type: PatientType, gain: number;
  if (u < mix.responder) { type = "responder"; gain = P.gainResponder * (0.7 + 0.6 * r()); }
  else if (u < mix.responder + mix.poor) { type = "poor"; gain = P.gainPoor * (0.5 + r()); }
  else { type = "adverse"; gain = P.gainAdverse * (0.6 + 0.8 * r()); }
  void sem;
  return {
    type, gain,
    base: clamp(P.baseline + gaussFrom(r) * 1.1, 0, 9),
    peak: clamp(P.peak + gaussFrom(r) * 1.6, 1, 10),
    sens: 0.6 + 0.8 * r(),
    nocebo: P.nocebo * (0.5 + r()),
    exhausted: 0,
  };
}

export type Step = { t: number; truth: number; est: number; lo: number; hi: number; felt: number; a: number; wide: boolean; withdrawn: boolean };
export type Arch = "dose" | "pain" | "open" | "none";
export type SessionOpts = { arch: Arch; signal: string; sem: number; minutes?: number; envCap?: number; widthGate?: number; randProb?: number; rand: () => number };
export type SessionOut = {
  trace: Step[]; meanPain: number; peakPain: number; coverage: number; abstainRate: number;
  timeInWindow: number; withdrawn: boolean; exhausted: number;
};

export function simulateSession(patient: Patient, o: SessionOpts): SessionOut {
  const dt = 1;
  const minutes = o.minutes ?? 44, envCap = o.envCap ?? 0.55, widthGate = o.widthGate ?? 3, randProb = o.randProb ?? 0.6;
  const r = o.rand;
  const steps = Math.round((minutes * 60) / dt);
  const sig = SIGNALS.find((s) => s.id === o.signal) ?? SIGNALS[1];
  const updateEvery = Math.max(1, Math.round(sig.period / dt));

  let truth = patient.base, est = patient.base, felt = patient.base, half = 2;
  let delivered = 0.12, measured = 0.12, sickness = 0, withdrawn = false;
  let acted = 0, abstained = 0, covered = 0, checks = 0, inWindow = 0, windowChecks = 0;
  let sumFelt = 0, peakFelt = 0;
  const lag = 4, pipeline: number[] = new Array(lag).fill(0.12);
  const trace: Step[] = [];
  const procStart = steps * 0.18, procEnd = procStart + P.procedureLen / dt;

  for (let i = 0; i < steps; i++) {
    const inProc = i > procStart && i < procEnd;
    const target = inProc ? patient.peak : patient.base;
    const tau = target > truth ? P.tauRise : P.tauFall;
    truth = clamp(truth + ((target - truth) * (dt / tau)) * 3 + gaussFrom(r) * 0.07, 0, 10);

    const dropped = r() < P.dropout * (inProc ? 2 : 1);
    const sigma = o.sem * (inProc ? P.motionGain : 1);
    if (i % updateEvery === 0 && !dropped) {
      est = clamp(est + (truth + gaussFrom(r) * sigma - est) * 0.35, 0, 10);
      half = 1.96 * sigma * 0.78;
      checks++;
      if (Math.abs(truth - est) <= half) covered++;
    } else if (dropped) half *= 1.04;

    let a = 0.12;
    const wide = 2 * half > widthGate;
    const available = !withdrawn && !dropped;

    if (o.arch === "none") a = 0;
    else if (o.arch === "open") a = envCap;
    else if (o.arch === "dose" && available) {
      // Control to range, never to a target, and the supervisor may only reduce.
      if (r() < randProb) {
        if (measured < P.doseLo) a = Math.min(delivered + 0.12, envCap);
        else if (measured > P.doseHi) a = Math.max(delivered - 0.15, 0);
        else a = delivered;
        acted++;
      }
      windowChecks++;
      if (measured >= P.doseLo && measured <= P.doseHi) inWindow++;
    } else if (available) {
      if (r() < randProb) {
        if (wide) { abstained++; a = 0.12; }
        else { a = Math.min(clamp((est / 10) * 1.25, 0, 1.25), envCap); acted++; }
      }
    }

    pipeline.push(a);
    delivered = pipeline.shift() as number;
    measured += (delivered + gaussFrom(r) * 0.09 - measured) * 0.4;

    if (a > 0.2) sickness += (patient.sens * dt) / P.sickOnset;
    if (sickness > 1 && !withdrawn && r() < 0.9 * dt / 60) withdrawn = true;
    if (withdrawn) a = 0;

    // A loop answering every pain event is continuous reinforcement, the
    // schedule that extinguishes.
    if (a > 0.2 && truth > patient.base + 1) {
      patient.exhausted = clamp(patient.exhausted + P.extinctRate / 60, 0, 1);
    }
    const effective = patient.gain * (1 - patient.exhausted);
    const expectancy = o.arch === "none" ? 0 : patient.nocebo * 0.35 * (a > 0.2 ? 1 : 0.4);
    felt += (clamp(truth - effective * a * 5.5 - (effective < 0 ? 0 : expectancy) + (withdrawn ? 0.8 : 0), 0, 10) - felt) * 0.25;
    sumFelt += felt;
    peakFelt = Math.max(peakFelt, felt);

    if (i % 5 === 0) trace.push({ t: i, truth, est, lo: est - half, hi: est + half, felt, a, wide, withdrawn });
  }

  return {
    trace, meanPain: sumFelt / steps, peakPain: peakFelt,
    coverage: checks ? covered / checks : NaN,
    abstainRate: acted + abstained ? abstained / (acted + abstained) : 0,
    timeInWindow: windowChecks ? inWindow / windowChecks : NaN,
    withdrawn, exhausted: patient.exhausted,
  };
}

/* ------------------------------------------- the micro-randomised trial */
/* Each person contributes many decision points. The estimand is the causal
   excursion effect: the difference in the proximal outcome between being
   offered the content and not, over the points at which the person was
   available. The randomisation probability is fixed and bounded away from 0
   and 1, which is what keeps that estimand identified while the content
   itself adapts freely to the biosignal. */
type Row = { available: boolean; A?: number; Y?: number };

function participant(patient: Patient, r: () => number, decisions = 40, randProb = 0.6, partial = false): Row[] {
  const rows: Row[] = [];
  let state = patient.base, exhausted = 0;
  for (let k = 0; k < decisions; k++) {
    const shock = r() < 0.25 ? 2.8 * r() : 0;
    state = clamp(P.ar1 * state + (1 - P.ar1) * patient.base + shock + gaussFrom(r) * 0.5, 0, 10);
    if (r() > 0.8 || (patient.sens * k) / decisions > 1.6) { rows.push({ available: false }); continue; }
    const A = r() < randProb ? 1 : 0;
    if (A && state > patient.base + 1.2) {
      exhausted = clamp(exhausted + P.extinctRate * (1 - (partial ? P.partialProtect : 0)) * 0.08, 0, 1);
    }
    const effect = A ? patient.gain * (1 - exhausted) * 2.2 : 0;
    rows.push({ available: true, A, Y: clamp(state - effect + gaussFrom(r) * P.sem * 1.6, 0, 10) });
  }
  return rows;
}

export function excursionEffect(byPerson: Row[][]) {
  const per: number[] = [];
  for (const rows of byPerson) {
    let a = 0, b = 0, na = 0, nb = 0;
    for (const row of rows) {
      if (!row.available) continue;
      if (row.A) { a += row.Y as number; na++; } else { b += row.Y as number; nb++; }
    }
    if (na && nb) per.push(a / na - b / nb);
  }
  if (per.length < 3) return { est: NaN, se: NaN, t: NaN, n: per.length };
  const est = per.reduce((s, x) => s + x, 0) / per.length;
  const varr = per.reduce((s, x) => s + (x - est) ** 2, 0) / (per.length - 1);
  const se = Math.sqrt(varr / per.length);
  return { est, se, t: est / se, n: per.length };
}

export type PowerPoint = { N: number; power: number; median: number; lo: number; hi: number };

/** Power by simulation, because this design with this mixture has no closed form. */
export function powerAt(N: number, reps: number, mix: Mix, partial: boolean, seed = 7): PowerPoint {
  let hits = 0;
  const ests: number[] = [];
  for (let rep = 0; rep < reps; rep++) {
    const r = rng(seed + N * 1000 + rep);
    const byPerson: Row[][] = [];
    for (let i = 0; i < N; i++) byPerson.push(participant(drawPatient(r, mix), r, 40, 0.6, partial));
    const fit = excursionEffect(byPerson);
    if (Number.isFinite(fit.t) && Math.abs(fit.t) > 1.96) hits++;
    if (Number.isFinite(fit.est)) ests.push(fit.est);
  }
  ests.sort((a, b) => a - b);
  return {
    N, power: hits / reps,
    median: ests[Math.floor(ests.length / 2)] ?? NaN,
    lo: ests[Math.floor(ests.length * 0.05)] ?? NaN,
    hi: ests[Math.floor(ests.length * 0.95)] ?? NaN,
  };
}

export const POWER_NS = [10, 20, 30, 45, 60, 80, 110];
