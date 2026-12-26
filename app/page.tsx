import CaseFlows from "./components/CaseFlows";
import HeroBackdrop from "./components/HeroBackdrop";
import NeuralGraph from "./components/NeuralGraph";
import Reveal from "./components/Reveal";
import Spotlight from "./components/Spotlight";
import PlatformMap from "./components/PlatformMap";
import SiteNav from "./components/SiteNav";
import { activity, cases, person, pillars, principles, stack, work } from "./content";

export default function Home() {
  return (
    <>
      <SiteNav />
      <main id="top">
        <Spotlight />
        <Reveal />
        <div className="progress" aria-hidden="true" />
        <header className="hero">
          <HeroBackdrop />
          <div className="hero-text">
            <img className="avatar" src="/avatar.png" alt="" width={64} height={64} />
            <h1>{person.name}</h1>
            <div className="hero-copy">
              <p className="intro">{person.intro}</p>
              <nav className="links" aria-label="Enlaces">
                <a href={person.github}>GitHub</a>
                {person.linkedin && <a href={person.linkedin}>LinkedIn</a>}
                {person.email && <a href={`mailto:${person.email}`}>{person.email}</a>}
                <a href="/memorial-86/">86 · Memorial</a>
                <a href="/full-dive/">Full dive · I+D</a>
              </nav>
            </div>
          </div>
          <PlatformMap />
        </header>

        <section className="band" aria-labelledby="perfil">
          <h2 id="perfil">Perfil</h2>
          <p className="lead">{person.lead}</p>
          <dl className="pillars">
            {pillars.map((p) => (
              <div key={p.title} className={`pillar ${p.accent}`}>
                <dt>{p.title}</dt>
                <dd>{p.text}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="band" aria-labelledby="ia">
          <h2 id="ia">Cómo escribe una IA generativa</h2>
          <p className="note">
            Un modelo de lenguaje no busca respuestas: predice el siguiente trozo de texto, una y otra vez. Recorre la red paso a paso y
            elige un caso de NexIA para ver qué entra, qué sale y qué control se pone alrededor.
          </p>
          <NeuralGraph />
        </section>

        <section className="band" aria-labelledby="casos">
          <h2 id="casos">Cómo funcionan</h2>
          <p className="note">Cinco piezas de la plataforma, paso a paso. Elige un caso y recorre su flujo.</p>
          <CaseFlows cases={cases} />
        </section>

        <section className="band" aria-labelledby="trabajo">
          <h2 id="trabajo">Todo lo que he construido</h2>
          <p className="note">
            Casi todo vive en repositorios privados, así que aquí cuento el qué y el cómo. Abre cada línea para ver el detalle.
          </p>
          <ul className="work">
            {work.map((w) => (
              <li key={w.title}>
                <details>
                  <summary>
                    <span className="work-title">{w.title}</span>
                    <span className="work-summary">{w.summary}</span>
                  </summary>
                  <p>{w.detail}</p>
                </details>
              </li>
            ))}
          </ul>
        </section>

        <section className="band" aria-labelledby="principios">
          <h2 id="principios">Cómo trabajo</h2>
          <dl className="principles">
            {principles.map((p) => (
              <div key={p.title}>
                <dt>{p.title}</dt>
                <dd>{p.text}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="band" aria-labelledby="stack">
          <h2 id="stack">Tecnologías</h2>
          <dl className="stack">
            {stack.map((s) => (
              <div key={s.area}>
                <dt>{s.area}</dt>
                <dd>
                  <ul>
                    {s.items.map((i) => (
                      <li key={i}>{i}</li>
                    ))}
                  </ul>
                </dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="band" aria-labelledby="actividad">
          <h2 id="actividad">Actividad</h2>
          <p className="note">Incluye el trabajo privado de forma agregada. Se actualiza cada día.</p>
          <div className="activity">
            <img src={activity.stats} alt="Contribuciones, commits, pull requests, lenguajes, racha y repositorios" loading="lazy" />
            <img src={activity.calendar} alt="Calendario de contribuciones del último año" loading="lazy" />
            <div className="activity-pair">
              <img src={activity.languages} alt="Lenguajes más usados" loading="lazy" />
              <img src={activity.rhythm} alt="Commits por día de la semana y hora" loading="lazy" />
            </div>
          </div>
        </section>

        <footer className="footer">
          <svg className="waves" viewBox="0 0 1200 120" preserveAspectRatio="none" aria-hidden="true">
            <path className="wave w1" d="M0 60 Q150 30 300 60 T600 60 T900 60 T1200 60 T1500 60 V120 H0Z" />
            <path className="wave w2" d="M0 74 Q150 50 300 74 T600 74 T900 74 T1200 74 T1500 74 V120 H0Z" />
            <path className="wave w3" d="M0 88 Q150 70 300 88 T600 88 T900 88 T1200 88 T1500 88 V120 H0Z" />
          </svg>
          <p className="footer-title">¿Hablamos?</p>
          <p className="footer-text">
            Escríbeme por {person.linkedin ? <a href={person.linkedin}>LinkedIn</a> : <a href={person.github}>GitHub</a>}
            {person.email && (
              <>
                {" "}
                o a <a href={`mailto:${person.email}`}>{person.email}</a>
              </>
            )}
            .
          </p>
        </footer>
      </main>
    </>
  );
}
