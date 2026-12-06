"use client";

import { useRef, useState, type KeyboardEvent } from "react";
import type { CaseStudy } from "../content";

export default function CaseFlows({ cases }: { cases: CaseStudy[] }) {
  const [active, setActive] = useState(0);
  const [step, setStep] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const c = cases[active];

  const select = (i: number) => {
    setActive(i);
    setStep(0);
  };

  // Arrow-key navigation between tabs, per the WAI-ARIA tabs pattern.
  const onTabKey = (e: KeyboardEvent) => {
    const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!d) return;
    e.preventDefault();
    const next = (active + d + cases.length) % cases.length;
    select(next);
    tabs.current[next]?.focus();
  };

  const progress = c.steps.length > 1 ? step / (c.steps.length - 1) : 1;

  return (
    <div className="cases">
      <div className="case-tabs" role="tablist" aria-label="Casos" onKeyDown={onTabKey}>
        {cases.map((k, i) => (
          <button
            key={k.id}
            ref={(el) => { tabs.current[i] = el; }}
            role="tab"
            id={`tab-${k.id}`}
            aria-selected={i === active}
            aria-controls={`panel-${k.id}`}
            tabIndex={i === active ? 0 : -1}
            className={`case-tab ${k.tone}`}
            onClick={() => select(i)}
          >
            {k.title}
          </button>
        ))}
      </div>

      <div className={`case-panel ${c.tone}`} role="tabpanel" id={`panel-${c.id}`} aria-labelledby={`tab-${c.id}`} key={c.id}>
        <p className="case-goal">{c.goal}</p>

        <div className="flow-wrap" style={{ ["--n" as string]: c.steps.length, ["--p" as string]: progress }}>
          <span className="flow-rail" aria-hidden="true"><span className="flow-fill" /></span>
          <ol className="flow">
            {c.steps.map((s, i) => (
              <li key={s.title} className={i === step ? "now" : i < step ? "done" : ""}>
                <button type="button" onClick={() => setStep(i)} aria-current={i === step ? "step" : undefined}>
                  <span className="flow-dot" aria-hidden="true" />
                  <span className="flow-title">{s.title}</span>
                </button>
              </li>
            ))}
          </ol>
        </div>

        <div className="flow-detail">
          <div className="flow-copy" key={`${c.id}-${step}`} aria-live="polite">
            <h3>{c.steps[step].title}</h3>
            <p>{c.steps[step].detail}</p>
          </div>
          <div className="flow-nav">
            <button type="button" onClick={() => setStep((s) => Math.max(0, s - 1))} disabled={step === 0}>
              Paso anterior
            </button>
            <button type="button" onClick={() => setStep((s) => Math.min(c.steps.length - 1, s + 1))} disabled={step === c.steps.length - 1}>
              Paso siguiente
            </button>
          </div>
        </div>

        <ul className="case-stack" aria-label="Tecnologías del caso">
          {c.stack.map((t) => <li key={t}>{t}</li>)}
        </ul>
      </div>
    </div>
  );
}
