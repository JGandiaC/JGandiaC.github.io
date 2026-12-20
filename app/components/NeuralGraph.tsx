"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { genSteps, nexiaUses } from "../content";
import { webglAvailable } from "./webgl";

const NeuralScene = dynamic(() => import("./NeuralScene"), { ssr: false });

const STEP_MS = 5200;

/**
 * Explains how a generative model writes, stage by stage, over a 3D graph of a tiny transformer,
 * and how NexIA wraps the model in each real use case. All content lives in the DOM; the 3D
 * graph is decoration and is skipped when WebGL is missing.
 */
export default function NeuralGraph() {
  const wrap = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const [gl, setGl] = useState(false);
  const [reduce, setReduce] = useState(false);
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [caseIdx, setCaseIdx] = useState(0);
  const useCase = nexiaUses[caseIdx];

  useEffect(() => {
    setGl(webglAvailable());
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduce(mq.matches);
    if (mq.matches) setPlaying(false);
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { rootMargin: "100px" });
    if (wrap.current) io.observe(wrap.current);
    return () => io.disconnect();
  }, []);

  // Autoplay walks through the stages while the section is on screen.
  useEffect(() => {
    if (!playing || !visible) return;
    const t = setTimeout(() => setStep((s) => (s + 1) % genSteps.length), STEP_MS);
    return () => clearTimeout(t);
  }, [playing, visible, step]);

  const choose = (i: number) => {
    setStep(i);
    setPlaying(false);
  };

  const current = genSteps[step];

  return (
    <div className="nn" ref={wrap}>
      <div className={`nn-stage ${useCase.tone}`}>
        {gl ? (
          <NeuralScene active={visible} stage={current.id} useCase={useCase} playing={playing} reduce={reduce} />
        ) : (
          <p className="nn-fallback">
            {useCase.prompt.join("")} → <strong>{useCase.next[0].token}</strong>
          </p>
        )}
        <p className="nn-caption" aria-live="polite">
          <span className="nn-count">
            {step + 1}/{genSteps.length}
          </span>
          <strong>{current.title}.</strong> {current.detail}
        </p>
      </div>

      <div className="nn-side">
        <div className="trace-bar nn-bar">
          <div className="trace-controls">
            <button type="button" onClick={() => choose((step + genSteps.length - 1) % genSteps.length)} aria-label="Paso anterior">
              <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M10 3L5 8l5 5" /></svg>
            </button>
            <button type="button" onClick={() => setPlaying((p) => !p)} aria-label={playing ? "Pausar" : "Reproducir"} aria-pressed={playing}>
              <svg viewBox="0 0 16 16" aria-hidden="true">{playing ? <path d="M5 3v10M11 3v10" /> : <path d="M5 3l8 5-8 5z" />}</svg>
            </button>
            <button type="button" onClick={() => choose((step + 1) % genSteps.length)} aria-label="Paso siguiente">
              <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M6 3l5 5-5 5" /></svg>
            </button>
          </div>
        </div>
        <ol className="nn-steps">
          {genSteps.map((s, i) => (
            <li key={s.id}>
              <button type="button" className={i === step ? "now" : i < step ? "done" : ""} aria-current={i === step ? "step" : undefined} onClick={() => choose(i)}>
                <span>{String(i + 1).padStart(2, "0")}</span> {s.title}
              </button>
            </li>
          ))}
        </ol>

        <h3 className="nn-h3">Qué hace NexIA alrededor del modelo</h3>
        <div className="nn-cases" role="tablist" aria-label="Casos de uso de NexIA">
          {nexiaUses.map((u, i) => (
            <button
              key={u.id}
              type="button"
              role="tab"
              id={`nn-tab-${u.id}`}
              aria-selected={i === caseIdx}
              aria-controls="nn-case-panel"
              tabIndex={i === caseIdx ? 0 : -1}
              className={`${u.tone}${i === caseIdx ? " on" : ""}`}
              onClick={() => setCaseIdx(i)}
              onKeyDown={(e) => {
                const d = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0;
                if (!d) return;
                e.preventDefault();
                const next = (i + d + nexiaUses.length) % nexiaUses.length;
                setCaseIdx(next);
                document.getElementById(`nn-tab-${nexiaUses[next].id}`)?.focus();
              }}
            >
              {u.title}
            </button>
          ))}
        </div>
        <div id="nn-case-panel" role="tabpanel" aria-labelledby={`nn-tab-${useCase.id}`} className="nn-case">
          <p className="nn-prompt">
            <span className="nn-k">Entrada</span>
            {useCase.prompt.map((t, i) => (
              <code key={i}>{t.trim() || "␣"}</code>
            ))}
          </p>
          <ul className="nn-next" aria-label="Siguiente token más probable">
            {useCase.next.map((n) => (
              <li key={n.token}>
                <code>{n.token}</code>
                <span className="nn-p" style={{ inlineSize: `${Math.round(n.p * 100)}%` }} aria-hidden="true" />
                <span className="nn-pv">{Math.round(n.p * 100)}%</span>
              </li>
            ))}
          </ul>
          <p className="nn-around">{useCase.around}</p>
        </div>
      </div>
    </div>
  );
}
