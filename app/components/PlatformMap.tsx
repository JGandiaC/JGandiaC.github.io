"use client";

import { useState } from "react";

type Node = { id: string; x: number; y: number; label: string; sub: string; info: string; tone: "cyan" | "violet" | "pink" };

const NODES: Node[] = [
  { id: "people", x: 90, y: 235, label: "Equipo", sub: "auditores", tone: "cyan", info: "Auditores y asistentes de IA que usan la plataforma cada día, también por voz." },
  { id: "sso", x: 255, y: 235, label: "SSO", sub: "Office 365 · LDAP", tone: "violet", info: "Acceso único con Office 365 o LDAP y administración centralizada de roles y permisos." },
  { id: "kong", x: 420, y: 235, label: "Kong", sub: "OAuth2 · RBAC", tone: "pink", info: "API gateway con OAuth2 y un plugin propio en Lua que inyecta los roles y permisos de cada petición." },
  { id: "apis", x: 585, y: 110, label: "APIs", sub: "FastAPI · Express · Go", tone: "cyan", info: "Riesgos, evidencias, correo, informes y documentos: servicios pequeños con contratos OpenAPI." },
  { id: "agents", x: 585, y: 235, label: "Agentes", sub: "multiagente · MCP", tone: "violet", info: "23 agentes de auditoría y un gateway MCP que respeta los permisos del usuario que pregunta." },
  { id: "nexia", x: 585, y: 360, label: "NexIA", sub: "middleware de IA", tone: "pink", info: "Un contrato único sobre todos los modelos, con RAG, guardrails, caché, costes y trazas." },
  { id: "data", x: 745, y: 190, label: "Datos", sub: "Postgres · Mongo · Redis", tone: "cyan", info: "PostgreSQL con pgvector, MongoDB, SQL Server y Redis Stack para colas y búsqueda vectorial." },
  { id: "servers", x: 915, y: 70, label: "Servidores", sub: "UNIX · Windows · red", tone: "violet", info: "Agentes de auditoría en cada host: chroot SSH y evidencias cifradas de extremo a extremo." },
  { id: "cloud", x: 915, y: 300, label: "Modelos", sub: "Azure · Anthropic · Gemini", tone: "pink", info: "Proveedores intercambiables con failover y circuit breaker." },
  { id: "local", x: 915, y: 410, label: "LLM local", sub: "OnPrem · túnel SSH", tone: "cyan", info: "Modelos propios OnPrem publicados en el clúster por un túnel saliente, sin exponerlos a la red." },
];

const EDGES: [string, string][] = [
  ["people", "sso"], ["sso", "kong"], ["kong", "apis"], ["kong", "agents"], ["kong", "nexia"],
  ["agents", "nexia"], ["apis", "data"], ["agents", "data"], ["servers", "apis"], ["nexia", "cloud"], ["nexia", "local"],
];

const W = 150;
const H = 50;
const byId = Object.fromEntries(NODES.map((n) => [n.id, n]));

export default function PlatformMap() {
  const [active, setActive] = useState<Node | null>(null);
  const on = (n: Node | null) => () => setActive(n);
  const lit = (a: string, b: string) => active && (active.id === a || active.id === b);

  return (
    <figure className="map">
      <div className="map-scroll">
        <svg viewBox="0 0 1000 470" role="group" aria-label="Mapa de la plataforma">
          <rect className="map-k8s" x="492" y="56" width="340" height="366" rx="22" />
          <text className="map-k8s-label" x="508" y="78">Kubernetes · AKS</text>

          {EDGES.map(([a, b], i) => {
            const A = byId[a], B = byId[b];
            const d = `M${A.x} ${A.y} L${B.x} ${B.y}`;
            return (
              <g key={`${a}-${b}`} className={lit(a, b) ? "edge lit" : "edge"}>
                <path id={`e${i}`} d={d} />
                <circle r="3.5" className={`pulse ${B.tone}`}>
                  <animateMotion dur="2.6s" begin={`${(i * 0.37).toFixed(2)}s`} repeatCount="indefinite">
                    <mpath href={`#e${i}`} />
                  </animateMotion>
                </circle>
              </g>
            );
          })}

          {NODES.map((n, idx) => (
            <g
              key={n.id}
              className={`node ${n.tone}${active?.id === n.id ? " on" : ""}`}
              transform={`translate(${n.x - W / 2} ${n.y - H / 2})`}
              style={{ animationDelay: `${idx * 90}ms` }}
              tabIndex={0}
              role="button"
              aria-label={`${n.label}: ${n.info}`}
              onMouseEnter={on(n)}
              onFocus={on(n)}
              onMouseLeave={on(null)}
              onBlur={on(null)}
            >
              <rect width={W} height={H} rx="12" />
              <text className="node-label" x={W / 2} y="22">{n.label}</text>
              <text className="node-sub" x={W / 2} y="39">{n.sub}</text>
            </g>
          ))}
        </svg>
      </div>
      <p className="map-hint" aria-hidden="true">Desliza el mapa para verlo entero.</p>
      <figcaption aria-live="polite">
        {active ? (
          <><strong>{active.label}.</strong> {active.info}</>
        ) : (
          "Pasa el cursor o navega con el teclado por cada pieza para ver qué hace."
        )}
      </figcaption>
    </figure>
  );
}
