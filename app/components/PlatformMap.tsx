"use client";

import { useCallback, useEffect, useRef, useState } from "react";

type Tone = "cyan" | "violet" | "pink";
type Node = { id: string; x: number; y: number; label: string; sub: string; info: string; tone: Tone };

const NODES: Node[] = [
  { id: "people", x: 90, y: 235, label: "Equipo", sub: "auditores", tone: "cyan", info: "Auditores y asistentes de IA que usan la plataforma cada día, también por voz." },
  { id: "sso", x: 255, y: 235, label: "SSO", sub: "Office 365 · LDAP", tone: "violet", info: "Acceso único con Office 365 o LDAP y administración centralizada de roles y permisos." },
  { id: "kong", x: 420, y: 235, label: "Kong", sub: "OAuth2 · RBAC", tone: "pink", info: "API gateway con OAuth2 y un plugin propio en Lua que añade los roles y permisos de cada petición." },
  { id: "apis", x: 585, y: 110, label: "APIs", sub: "FastAPI · Express · Go", tone: "cyan", info: "Riesgos, evidencias, correo, informes y documentos: servicios pequeños con contratos OpenAPI." },
  { id: "agents", x: 585, y: 235, label: "Agentes", sub: "multiagente · MCP", tone: "violet", info: "23 agentes de auditoría y un gateway MCP que respeta los permisos de quien pregunta." },
  { id: "nexia", x: 585, y: 360, label: "NexIA", sub: "middleware de IA", tone: "pink", info: "Un contrato único sobre todos los modelos, con RAG, guardrails, caché, costes y trazas." },
  { id: "data", x: 745, y: 190, label: "Datos", sub: "Postgres · Mongo · Redis", tone: "cyan", info: "PostgreSQL con pgvector, MongoDB, SQL Server y Redis Stack para colas y búsqueda vectorial." },
  { id: "servers", x: 915, y: 70, label: "Servidores", sub: "UNIX · Windows · red", tone: "violet", info: "Agentes de auditoría en cada host: chroot SSH y evidencias cifradas de extremo a extremo." },
  { id: "cloud", x: 915, y: 300, label: "Modelos", sub: "Azure · Anthropic · Gemini", tone: "pink", info: "Proveedores intercambiables con failover y circuit breaker." },
  { id: "local", x: 915, y: 410, label: "LLM local", sub: "OnPrem · túnel SSH", tone: "cyan", info: "Modelos propios OnPrem publicados en el clúster por un túnel saliente, sin exponerlos a la red." },
];

const EDGES: [string, string][] = [
  ["people", "sso"], ["sso", "kong"], ["kong", "apis"], ["kong", "agents"], ["kong", "nexia"],
  ["agents", "nexia"], ["nexia", "data"], ["apis", "data"], ["agents", "data"], ["servers", "apis"], ["nexia", "cloud"], ["nexia", "local"],
];

// One request, followed through the platform.
const TRACE: { node: string; text: string; jump?: boolean }[] = [
  { node: "people", text: "Una auditora pregunta por voz qué controles fallan en una sociedad." },
  { node: "sso", text: "Ya ha iniciado sesión una vez con Office 365; su identidad viaja con la petición." },
  { node: "kong", text: "Kong valida el token OAuth2 y añade sus roles y permisos." },
  { node: "agents", text: "El orquestador elige qué agentes especialistas intervienen." },
  { node: "data", text: "Cada agente lee solo los datos que esa persona puede ver." },
  { node: "nexia", text: "NexIA aplica guardrails, caché semántica y control de costes." },
  { node: "cloud", text: "Responde el modelo adecuado, en la nube o en el LLM local." },
  { node: "people", text: "Vuelve un informe con el riesgo y la evidencia citada.", jump: true },
];

const W = 150;
const H = 50;
const STEP_MS = 2600;
const byId = Object.fromEntries(NODES.map((n) => [n.id, n]));

// Clip a centre-to-centre line to the node boxes so the drawn length is the visible length.
function edgePoint(from: Node, to: Node, inset = 6) {
  const dx = to.x - from.x, dy = to.y - from.y;
  const t = Math.min((W / 2 + inset) / Math.abs(dx || 1e-9), (H / 2 + inset) / Math.abs(dy || 1e-9));
  return { x: from.x + dx * t, y: from.y + dy * t };
}

function segmentOf(i: number) {
  if (i === 0 || TRACE[i].jump) return null;
  const A = byId[TRACE[i - 1].node], B = byId[TRACE[i].node];
  const a = edgePoint(A, B), b = edgePoint(B, A);
  const len = Math.hypot(b.x - a.x, b.y - a.y);
  return { a, b, d: `M${a.x.toFixed(1)} ${a.y.toFixed(1)} L${b.x.toFixed(1)} ${b.y.toFixed(1)}`, ms: Math.round(Math.min(800, Math.max(300, len * 2.6))) };
}

export default function PlatformMap() {
  const [hover, setHover] = useState<Node | null>(null);
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [visible, setVisible] = useState(true);
  const [reduced, setReduced] = useState(false);
  const ref = useRef<HTMLElement>(null);
  const scroller = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => {
      setReduced(mq.matches);
      if (mq.matches) setPlaying(false);
    };
    sync();
    mq.addEventListener("change", sync);
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.25 });
    if (ref.current) io.observe(ref.current);
    return () => {
      mq.removeEventListener("change", sync);
      io.disconnect();
    };
  }, []);

  const animate = playing && visible && !reduced; // ambient loops: stop when paused or offscreen
  const running = playing && visible && !hover;
  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      if (!document.hidden) setStep((s) => (s + 1) % TRACE.length);
    }, STEP_MS);
    return () => window.clearInterval(id);
  }, [running]);

  const go = useCallback((d: number) => {
    setPlaying(false);
    setStep((s) => (s + d + TRACE.length) % TRACE.length);
  }, []);

  // On narrow screens the map scrolls sideways: keep the active step in view.
  useEffect(() => {
    const el = scroller.current;
    if (!el || el.scrollWidth <= el.clientWidth || hover) return;
    const x = (byId[TRACE[step].node].x / 1000) * el.scrollWidth - el.clientWidth / 2;
    el.scrollTo({ left: Math.max(0, x), behavior: reduced ? "auto" : "smooth" });
  }, [step, hover, reduced]);

  const current = byId[TRACE[step].node];
  const visited = new Set(TRACE.slice(0, step + 1).map((t) => t.node));
  const segment = segmentOf(step);
  const route = TRACE.slice(0, step).map((_, i) => segmentOf(i)).filter(Boolean) as { d: string }[];

  const lit = (a: string, b: string) => hover && (hover.id === a || hover.id === b);

  return (
    <figure className={animate ? "map" : "map still"} id="mapa" ref={ref}>
      <div className="map-scroll" ref={scroller}>
        <svg viewBox="0 0 1000 470" role="group" aria-label="Mapa de la plataforma">
          <defs>
            <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="4" result="b" />
              <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
            </filter>
          </defs>

          <rect className="map-k8s" x="492" y="56" width="340" height="366" rx="22" />
          <text className="map-k8s-label" x="508" y="78">Kubernetes · AKS</text>

          {EDGES.map(([a, b], i) => {
            const A = byId[a], B = byId[b];
            return (
              <g key={`${a}-${b}`} className={lit(a, b) ? "edge lit" : "edge"}>
                <path id={`e${i}`} d={`M${A.x} ${A.y} L${B.x} ${B.y}`} />
                {animate && (
                  <circle r="2.5" className={`pulse ${B.tone}`} opacity="0">
                    <animateMotion dur="3.2s" begin={`${(i * 0.41).toFixed(2)}s`} repeatCount="indefinite">
                      <mpath href={`#e${i}`} />
                    </animateMotion>
                    {/* Hidden until its motion starts, so it never flashes at the origin. */}
                    <set attributeName="opacity" to="0.9" begin={`${(i * 0.41).toFixed(2)}s`} />
                  </circle>
                )}
              </g>
            );
          })}

          {!hover && route.map((r, i) => <path key={i} className="trace-past" d={r.d} />)}

          {NODES.map((n, idx) => {
            const cls = [
              "node",
              n.tone,
              hover?.id === n.id ? "on" : "",
              !hover && current.id === n.id ? "current" : "",
              !hover && visited.has(n.id) ? "visited" : "",
            ].join(" ");
            return (
              <g
                key={n.id}
                className={cls}
                style={{ animationDelay: `${idx * 90}ms` }}
                transform={`translate(${n.x - W / 2} ${n.y - H / 2})`}
                tabIndex={0}
                role="button"
                aria-label={`${n.label}: ${n.info}`}
                onMouseEnter={() => setHover(n)}
                onFocus={() => setHover(n)}
                onMouseLeave={() => setHover(null)}
                onBlur={() => setHover(null)}
              >
                <rect className="node-halo" x="-6" y="-6" width={W + 12} height={H + 12} rx="16" />
                <rect className="node-box" width={W} height={H} rx="12" />
                <text className="node-label" x={W / 2} y="22">{n.label}</text>
                <text className="node-sub" x={W / 2} y="39">{n.sub}</text>
              </g>
            );
          })}
          {segment && !hover && (
            <g key={step} className={`trace ${current.tone}`} style={{ ["--draw" as string]: `${segment.ms}ms` }}>
              <path id="trace-seg" className="trace-line" d={segment.d} pathLength={1} />
              {!reduced && (
                // Straight segments: the comet is a CSS translate on the same clock and easing as the draw.
                <circle
                  r="6"
                  className="trace-comet"
                  filter="url(#glow)"
                  style={{
                    ["--ax" as string]: `${segment.a.x}px`, ["--ay" as string]: `${segment.a.y}px`,
                    ["--bx" as string]: `${segment.b.x}px`, ["--by" as string]: `${segment.b.y}px`,
                  }}
                />
              )}
            </g>
          )}
        </svg>
      </div>
      <p className="map-hint" aria-hidden="true">Desliza el mapa para verlo entero.</p>

      <div className="trace-bar">
        <div className="trace-controls">
          <button type="button" onClick={() => go(-1)} aria-label="Paso anterior">
            <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M10 3 5 8l5 5" /></svg>
          </button>
          <button type="button" onClick={() => setPlaying((p) => !p)} aria-label={playing ? "Pausar recorrido" : "Reproducir recorrido"}>
            {playing ? (
              <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M5 3v10M11 3v10" /></svg>
            ) : (
              <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M5 3l8 5-8 5z" /></svg>
            )}
          </button>
          <button type="button" onClick={() => go(1)} aria-label="Paso siguiente">
            <svg viewBox="0 0 16 16" aria-hidden="true"><path d="m6 3 5 5-5 5" /></svg>
          </button>
        </div>
        <ol className="trace-dots" aria-hidden="true">
          {TRACE.map((_, i) => (
            <li key={i} className={i === step ? "now" : i < step ? "done" : ""} />
          ))}
        </ol>
        <p className="trace-text" aria-live="polite">
          {hover ? (
            <><strong>{hover.label}.</strong> {hover.info}</>
          ) : (
            <><span className="trace-count">Paso {step + 1} de {TRACE.length}</span> {TRACE[step].text}</>
          )}
        </p>
      </div>
    </figure>
  );
}
