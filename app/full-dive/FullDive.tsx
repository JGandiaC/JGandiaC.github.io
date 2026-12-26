"use client";

import { useEffect, useRef, useState } from "react";
import { Architectures, Bandwidth, Extinction, Power, Provenance, Session } from "./figures";
import Hero from "./Hero";
import {
  access, arch, bandwidth, extinction, findings, funnel, gates, hero, honest, power, session, solution, thesis, t, ui, type Lang,
} from "./content";
import s from "./fulldive.module.css";

/** Sections fade up once as they arrive. One orchestrated reveal, nothing else. */
function Reveal({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { setShown(true); return; }
    // Also reveal anything already at or above the viewport. Without this, a
    // jump to the bottom of the page leaves every section it skipped hidden,
    // because they never intersect on the way.
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting || e.boundingClientRect.top < 0) { setShown(true); io.disconnect(); }
    }, { rootMargin: "0px 0px -12% 0px" });
    io.observe(el);
    const onJump = () => { if (el.getBoundingClientRect().top < window.innerHeight) setShown(true); };
    onJump();
    window.addEventListener("scroll", onJump, { passive: true });
    return () => { io.disconnect(); window.removeEventListener("scroll", onJump); };
  }, []);
  return <div ref={ref} className={`${s.reveal}${shown ? " " + s.shown : ""}`}>{children}</div>;
}

export default function FullDive() {
  const [lang, setLang] = useState<Lang>("es");

  useEffect(() => { document.documentElement.lang = lang; }, [lang]);

  return (
    <div className={s.root}>
      <div className={s.wrap}>
        <div className={s.topbar}>
          <a href="/">← {t(ui.back, lang)}</a>
          <button type="button" className={s.lang} onClick={() => setLang(lang === "es" ? "en" : "es")}>
            {lang === "es" ? "English" : "Español"}
          </button>
        </div>

        <header className={s.hero}>
          <p className={s.kicker}>{t(hero.kicker, lang)}</p>
          <h1 className={s.title}>{t(hero.title, lang)}</h1>
          <p className={s.sub}>{t(hero.sub, lang)}</p>
          <Hero lang={lang} />
          <div className={s.scaleNote}>
            <span className={s.scaleIn}>
              <b>~10 Mbit/s</b> · {t({ es: "lo que entrega la retina", en: "what the retina delivers" }, lang)}
            </span>
            <span className={s.scaleGap}>
              <b>{t({ es: "4–6 órdenes de magnitud", en: "4–6 orders of magnitude" }, lang)}</b> ·{" "}
              {t({ es: "el hueco", en: "the gap" }, lang)}
            </span>
            <span className={s.scaleOut}>
              <b>~40 bit/s</b> · {t(ui.achieved, lang)}
            </span>
          </div>
          <div className={s.col}>
            <p className={s.lede}>{t(hero.lede, lang)}</p>
            <p className={s.verdict}>{t(hero.verdict, lang)}</p>
          </div>
        </header>

        {/* ------------------------------------------------ the funnel */}
        <Reveal>
          <section className={s.section}>
            <div className={s.col}>
              <h2 className={s.h2}>{t(funnel.title, lang)}</h2>
              <p>{t(funnel.body, lang)}</p>
            </div>
            <div className={s.col}>
              <p>{t(funnel.twist, lang)}</p>
            </div>
          </section>
        </Reveal>

        {/* ---------------------------------------------- the findings */}
        <Reveal>
          <section className={s.section}>
            <div className={s.col}>
              <h2 className={s.h2}>
                {t({ es: "Cinco cosas que la investigación no dejó en pie", en: "Five things the research did not leave standing" }, lang)}
              </h2>
              <p>
                {t({
                  es: "Cada una se sostiene sola y ninguna se arregla con más ingeniería. Juntas describen un dispositivo mucho más pequeño que el que se imagina, y mucho más defendible.",
                  en: "Each one stands on its own and none is fixed by more engineering. Together they describe a device far smaller than the one people imagine, and far more defensible.",
                }, lang)}
              </p>
            </div>
            <div className={s.findings}>
              {findings.map((f) => (
                <article key={f.n} className={s.finding}>
                  <span className={s.fnum}>{f.n}</span>
                  <h3>{t(f.title, lang)}</h3>
                  <p>{t(f.body, lang)}</p>
                </article>
              ))}
            </div>
          </section>
        </Reveal>

        {/* --------------------------------------------- the bandwidth */}
        <Reveal>
          <section className={s.section}>
            <p className={s.num}>01</p>
            <div className={s.col}>
              <h2 className={s.h2}>{t(bandwidth.title, lang)}</h2>
              <p>{t(bandwidth.body, lang)}</p>
            </div>
            <figure className={s.figure}>
              <Bandwidth lang={lang} />
              <ul className={s.legend}>
                <li><i style={{ background: "#4fa67e" }} />{t(ui.fast, lang)}</li>
                <li><i style={{ background: "#5b7fa6" }} />{t(ui.slowish, lang)}</li>
                <li><i style={{ background: "#d4604a" }} />{t(ui.tooSlow, lang)}</li>
              </ul>
            </figure>
            <div className={`${s.note} ${s.hard}`}>
              <span className={s.strong}>
                {t({ es: "Colisión de duraciones. ", en: "A collision of durations. " }, lang)}
              </span>
              {t(bandwidth.collision, lang)}
            </div>
          </section>
        </Reveal>

        {/* ------------------------------------------ the architecture */}
        <Reveal>
          <section className={s.section}>
            <p className={s.num}>02</p>
            <div className={s.col}>
              <h2 className={s.h2}>{t(arch.title, lang)}</h2>
              <p>{t(arch.body, lang)}</p>
            </div>
            <figure className={s.figure}>
              <Architectures lang={lang} />
            </figure>
            <div className={s.col}>
              <p>{t(arch.why, lang)}</p>
            </div>
          </section>
        </Reveal>

        {/* ----------------------------------------------- one session */}
        <Reveal>
          <section className={s.section}>
            <p className={s.num}>03</p>
            <div className={s.col}>
              <h2 className={s.h2}>{t(session.title, lang)}</h2>
              <p>{t(session.body, lang)}</p>
            </div>
            <figure className={s.figure}>
              <Session lang={lang} />
            </figure>
          </section>
        </Reveal>

        {/* ------------------------------------------- the extinction */}
        <Reveal>
          <section className={s.section}>
            <p className={s.num}>04</p>
            <div className={s.col}>
              <h2 className={s.h2}>{t(extinction.title, lang)}</h2>
              <p>{t(extinction.body, lang)}</p>
            </div>
            <figure className={s.figure}>
              <Extinction lang={lang} />
            </figure>
          </section>
        </Reveal>

        {/* ------------------------------------------------ the power */}
        <Reveal>
          <section className={s.section}>
            <p className={s.num}>05</p>
            <div className={s.col}>
              <h2 className={s.h2}>{t(power.title, lang)}</h2>
              <p>{t(power.body, lang)}</p>
            </div>
            <figure className={s.figure}>
              <Power lang={lang} />
            </figure>
            <div className={`${s.note} ${s.hard}`}>{t(power.warning, lang)}</div>
          </section>
        </Reveal>

        {/* ----------------------------------------------- the thesis */}
        <Reveal>
          <section className={s.section}>
            <p className={s.num}>{t(thesis.kicker, lang)}</p>
            <div className={s.col}>
              <h2 className={s.h2}>{t(thesis.title, lang)}</h2>
              <p className={s.claim}>{t(thesis.claim, lang)}</p>
              <p>{t(thesis.body, lang)}</p>
            </div>
            <div className={s.contribs}>
              {thesis.contribs.map((cb) => (
                <article key={cb.n} className={s.contrib}>
                  <span className={s.cnum}>{cb.n}</span>
                  <h3>{t(cb.title, lang)}</h3>
                  <p>{t(cb.body, lang)}</p>
                  <span className={s.cwhy}>{t(cb.why, lang)}</span>
                </article>
              ))}
            </div>

            <div className={s.col}>
              <h3 className={s.h2} style={{ fontSize: "1.15rem", marginTop: "2.2rem" }}>{t(thesis.arcTitle, lang)}</h3>
            </div>
            <table className={s.table}>
              <thead>
                <tr>
                  <th>{t({ es: "Fase", en: "Phase" }, lang)}</th>
                  <th>{t({ es: "Trabajo", en: "Work" }, lang)}</th>
                  <th>{t({ es: "Contrib.", en: "Contrib." }, lang)}</th>
                  <th>{t({ es: "Producto", en: "Product" }, lang)}</th>
                </tr>
              </thead>
              <tbody>
                {thesis.arc.map((row) => (
                  <tr key={row.which}>
                    <td className={s.num}>{t(row.year, lang)}</td>
                    <td>{t(row.work, lang)}</td>
                    <td className={s.num}>{row.which}</td>
                    <td>{t(row.out, lang)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className={`${s.note} ${s.good}`}>{t(thesis.arcNote, lang)}</div>

            <div className={s.col}>
              <h3 className={s.h2} style={{ fontSize: "1.15rem", marginTop: "2.2rem" }}>{t(thesis.killTitle, lang)}</h3>
              <p>{t(thesis.kill, lang)}</p>
              <p>{t(thesis.border, lang)}</p>
            </div>

            <h3 className={s.h2} style={{ fontSize: "1.15rem", marginTop: "2.6rem" }}>{t(solution.title, lang)}</h3>
            <div className={s.col}>
              <p>{t(solution.lede, lang)}</p>
              <p>{t(solution.turn, lang)}</p>
            </div>
            <div className={s.findings} style={{ margin: "1.6rem 0" }}>
              {solution.parts.map((p) => (
                <div className={s.finding} key={p.k.en}>
                  <h3>{t(p.k, lang)}</h3>
                  <p>{t(p.v, lang)}</p>
                </div>
              ))}
            </div>
            <div className={s.col}>
              <h3 className={s.h2} style={{ fontSize: "1.05rem" }}>{t(solution.hypTitle, lang)}</h3>
              <p className={s.claim}>{t(solution.hyp, lang)}</p>
              <p>{t(solution.hypWhy, lang)}</p>
              <h3 className={s.h2} style={{ fontSize: "1.05rem", marginTop: "2rem" }}>{t(solution.distTitle, lang)}</h3>
              <p>{t(solution.dist, lang)}</p>
              <p>{t(solution.distEnd, lang)}</p>
            </div>

            <div className={s.access}>
              <h3>{t(access.title, lang)}</h3>
              <p>{t(access.body, lang)}</p>
              <p>{t(access.noAccess, lang)}</p>
              <div className={s.accessLinks}>
                <a className={s.primary} href="https://github.com/JGandiaC/SAO" rel="noopener">
                  {t(access.repo, lang)} →
                </a>
                <a href="https://github.com/JGandiaC" rel="noopener">{t(access.ask, lang)}</a>
              </div>
            </div>
          </section>
        </Reveal>

        {/* ------------------------------------------------ the gates */}
        <Reveal>
          <section className={s.section}>
            <p className={s.num}>06</p>
            <div className={s.col}>
              <h2 className={s.h2}>{t(gates.title, lang)}</h2>
              <p>
                {t({ es: "Un experimento que no puede fallar no es un experimento.",
                     en: "An experiment that cannot fail is not an experiment." }, lang)}
              </p>
            </div>
            <table className={s.table}>
              <thead>
                <tr>
                  <th>{t({ es: "Puerta", en: "Gate" }, lang)}</th>
                  <th>{t({ es: "Umbral", en: "Threshold" }, lang)}</th>
                  <th>{t({ es: "Si no se cumple", en: "If it fails" }, lang)}</th>
                </tr>
              </thead>
              <tbody>
                {gates.rows.map((r) => (
                  <tr key={r.gate.en}>
                    <td>{t(r.gate, lang)}</td>
                    <td className={s.num}>{t(r.th, lang)}</td>
                    <td>{t(r.fail, lang)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className={`${s.note} ${s.good}`}>
              <span className={s.strong}>
                {t({ es: "El entregable que sobrevive a todo lo demás. ", en: "The deliverable that outlives everything else. " }, lang)}
              </span>
              {t(gates.deliverable, lang)}
            </div>
          </section>
        </Reveal>

        {/* ------------------------------------------- the provenance */}
        <Reveal>
          <section className={s.section}>
            <div className={s.col}>
              <h2 className={s.h2}>{t(honest.title, lang)}</h2>
              <p>{t(honest.body, lang)}</p>
              <h3 className={s.h2} style={{ fontSize: "1.1rem", marginTop: "2rem" }}>{t(ui.provenance, lang)}</h3>
            </div>
            <Provenance lang={lang} />
          </section>
        </Reveal>

        <footer className={s.footer}>
          <p>{t(honest.footer, lang)}</p>
          <p>
            <a href="https://github.com/JGandiaC/SAO" rel="noopener">{t(access.repo, lang)}</a>
            {" · "}
            <a href="https://github.com/JGandiaC" rel="noopener">{t(access.ask, lang)}</a>
            {" · "}
            <a href="/">{t(ui.back, lang)}</a>
          </p>
        </footer>
      </div>
    </div>
  );
}
