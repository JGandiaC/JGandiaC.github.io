"use client";

import { AnimatePresence, motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { type CSSProperties, useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Emblem, IntroSequence, RollCall, SplitTitle, TitleCard } from "./components/Cinematic";
import Hero from "./components/Hero";
import MemorialMode from "./components/MemorialMode";
import MetalDefs from "./components/MetalDefs";
import MusicPlayer from "./components/MusicPlayer";
import TagField from "./components/TagField";
import TagForm from "./components/TagForm";
import TagModal from "./components/TagModal";
import { stageReady } from "./gl/tagBus";
import { useFallenRegistry } from "./hooks/useFallenRegistry";
import { useMemorialAudio } from "./hooks/useMemorialAudio";
import { usePointerParallax } from "./hooks/usePointerParallax";
import type { Fallen, FallenRecord } from "./lib/records";
import styles from "./memorial.module.css";

// The WebGL stage loads after first paint and never on the server.
const Stage = dynamic(() => import("./components/Stage"), { ssr: false });

export default function Memorial() {
  const registry = useFallenRegistry();
  const audio = useMemorialAudio();
  const pointer = usePointerParallax();
  const reduce = useReducedMotion();

  const [openId, setOpenId] = useState<string | null>(null);
  const [editing, setEditing] = useState<Fallen | null>(null);
  const [mode, setMode] = useState(false);
  const [curtain, setCurtain] = useState(false);
  const [ready, setReady] = useState(false);
  const fieldRef = useRef<HTMLElement>(null);
  const forgeRef = useRef<HTMLElement>(null);
  const in3d = useSyncExternalStore(stageReady.subscribe, stageReady.get, () => false);
  // Where the reader is relative to the tag field: 0 above, 1 inside, 2 past it.
  const [field, setField] = useState(0);
  const [fieldSeen, setFieldSeen] = useState(false);
  const introDone = useCallback(() => setReady(true), []);
  const heroRef = useRef<HTMLDivElement>(null);
  const [lily, setLily] = useState(1);
  // On the 3D wire the heading clears out once the walk starts, so it never sits over the tags.
  const { scrollYProgress: walk } = useScroll({ target: fieldRef, offset: ["start start", "end end"] });
  const headOpacity = useTransform(walk, [0, 0.1], [1, 0]);
  const headY = useTransform(walk, [0, 0.1], [0, reduce ? 0 : -60]);
  const headVisibility = useTransform(walk, (v) => (v > 0.1 ? "hidden" : "visible"));

  // The lily field grows under the hero and the tag field, and sinks away elsewhere.
  useEffect(() => {
    const seen = new Map<Element, boolean>();
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => seen.set(e.target, e.isIntersecting));
      const inField = !!seen.get(fieldRef.current!);
      const past = !inField && (fieldRef.current?.getBoundingClientRect().top ?? 1) < 0;
      setFieldSeen(inField);
      setLily(seen.get(heroRef.current!) ? 1 : inField || past ? 0.8 : 0);
    });
    if (heroRef.current) io.observe(heroRef.current);
    if (fieldRef.current) io.observe(fieldRef.current);
    // The camera comes down to the wire once the tag field fills most of the screen.
    // Past the field it stays on the wire: the forge rises over it like a curtain.
    const near = new IntersectionObserver(([e]) => setField(e.isIntersecting ? 1 : e.boundingClientRect.top < 0 ? 2 : 0), {
      rootMargin: "-45% 0px -45% 0px",
    });
    if (fieldRef.current) near.observe(fieldRef.current);
    return () => {
      io.disconnect();
      near.disconnect();
    };
  }, []);

  const open = registry.records.find((r) => r.id === openId) ?? null;

  const enter = (withMusic: boolean) => {
    if (withMusic) audio.play(); // inside the click: counts as the user gesture
    const go = () => fieldRef.current?.scrollIntoView({ behavior: reduce ? "auto" : "instant", block: "start" });
    if (reduce) return go();
    setCurtain(true);
    setTimeout(go, 900); // scroll while the curtain is closed
    setTimeout(() => setCurtain(false), 1100);
  };

  const closeModal = useCallback(() => setOpenId(null), []);
  const exitMode = useCallback(() => setMode(false), []);

  const save = (record: FallenRecord, isNew: boolean) => {
    if (isNew) registry.add(record);
    else registry.update(record);
    setEditing(null);
  };

  const edit = (record: Fallen) => {
    setOpenId(null);
    setEditing(record);
    forgeRef.current?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
  };

  const remove = (id: string) => {
    registry.remove(id);
    setOpenId(null);
    if (editing?.id === id) setEditing(null);
  };

  return (
    <div className={styles.root} data-mode={mode ? "memorial" : undefined}>
      <MetalDefs />
      <IntroSequence onDone={introDone} />

      <div inert={mode || undefined}>
        <Link href="/" className={styles.home}>
          ← Inicio
        </Link>
        <div ref={heroRef}>
          <Hero pointer={pointer} onEnter={enter} ready={ready} />
        </div>

        <main className={styles.main}>
          <RollCall records={registry.records} />
          <TitleCard numeral="I" title="Lista de caídos" caption="Ninguno de estos nombres aparece en los partes oficiales." />

          <section
            ref={fieldRef}
            id="m86-field"
            className={in3d ? styles.wireSection : styles.fieldSection}
            style={in3d ? ({ "--wire-len": Math.max(1, registry.records.length) } as CSSProperties) : undefined}
            aria-labelledby="m86-field-title"
          >
            <div className={`${styles.section} ${styles.fieldContent}`}>
              <motion.div
                className={styles.sectionHead}
                style={in3d ? { opacity: headOpacity, y: headY, visibility: headVisibility } : undefined}
              >
                <p className={styles.kicker}>Campo de chapas</p>
                <SplitTitle id="m86-field-title" className={styles.sectionTitle} text="Los que no volvieron" />
                <p className={styles.lede}>
                  {in3d
                    ? "Cuelgan del alambre, sobre los lirios, donde cayeron. Baja para recorrerlo. Abre una chapa y deja una flor a sus pies."
                    : "Cada chapa guarda un nombre, una fecha y una firma que nadie más tiene. Acércate. Tócalas. Ábrelas."}
                </p>
                <button type="button" className={`${styles.btnGhost} ${styles.secondary}`} onClick={() => setMode(true)}>
                  Activar modo memorial
                </button>
              </motion.div>
              <TagField
                records={registry.records}
                flowers={registry.flowers}
                status={registry.status}
                onOpen={setOpenId}
                sectionId="m86-field"
              />
            </div>
          </section>

          <div className={styles.afterField}>
            <TitleCard numeral="II" title="La forja" caption="Un nombre grabado en metal no se borra." />

            <section ref={forgeRef} className={`${styles.section} ${styles.secondary}`} aria-labelledby="m86-forge-title">
              <div className={styles.sectionHead}>
                <p className={styles.kicker}>Forja</p>
                <SplitTitle id="m86-forge-title" className={styles.sectionTitle} text="Inscribir un nombre" />
                <p className={styles.lede}>
                  Graba la chapa de alguien a quien quieras recordar. Se guarda en este navegador; puedes exportarla y llevarla contigo.
                </p>
              </div>
              <TagForm
                editing={editing}
                personalCount={registry.personalCount}
                storageOk={registry.storageOk}
                onSave={save}
                onCancelEdit={() => setEditing(null)}
                onExport={registry.exportPersonal}
                onImport={registry.importFile}
              />
            </section>

            <footer className={styles.footer}>
              <Emblem className={styles.footerEmblem} />
              <p>
                Memorial no oficial inspirado en <cite>86 — Eighty-Six</cite>. Los registros marcados como ejemplo son ficticios.
              </p>
              <Link href="/">Volver al inicio</Link>
            </footer>
          </div>
        </main>

        <MusicPlayer audio={audio} />
      </div>

      <Stage
        className={styles.stage}
        records={registry.records}
        flowers={registry.flowers}
        lily={lily}
        field={field}
        fieldRef={fieldRef}
        active={!mode && !(field === 2 && !fieldSeen)}
        pointer={pointer}
      />
      <div className={styles.grain} aria-hidden="true" />
      <div className={styles.vignette} aria-hidden="true" />

      <TagModal
        record={open}
        flowers={open ? (registry.flowers[open.id] ?? 0) : 0}
        onClose={closeModal}
        onFlower={registry.leaveFlower}
        onEdit={edit}
        onDelete={remove}
        in3d={in3d}
      />

      <AnimatePresence>{mode && <MemorialMode records={registry.records} audio={audio} onExit={exitMode} />}</AnimatePresence>

      <AnimatePresence>
        {curtain && (
          <motion.div
            className={styles.curtain}
            aria-hidden="true"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.9, ease: [0.65, 0, 0.35, 1] }}
          >
            <motion.span
              className={styles.letterboxTop}
              initial={{ scaleY: 0 }}
              animate={{ scaleY: 1 }}
              exit={{ scaleY: 0 }}
              transition={{ duration: 0.9 }}
            />
            <motion.span
              className={styles.letterboxBottom}
              initial={{ scaleY: 0 }}
              animate={{ scaleY: 1 }}
              exit={{ scaleY: 0 }}
              transition={{ duration: 0.9 }}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
