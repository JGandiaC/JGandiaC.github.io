"use client";

import { type MotionValue, motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { type ReactNode, useRef } from "react";
import type { Pointer } from "../hooks/usePointerParallax";
import styles from "../memorial.module.css";
import { Emblem } from "./Cinematic";
import GLScene from "./GLScene";
import { LilyField, Sky } from "./Landscape";
import { CloudBank, LegionEyes, RuinedCity, Walker } from "./Scenery";

function Layer(props: { depth: number; pointer: Pointer; progress: MotionValue<number>; className?: string; children: ReactNode }) {
  const { depth, pointer, progress, className, children } = props;
  const reduce = useReducedMotion();
  const k = reduce ? 0 : 1;
  const x = useTransform(pointer.x, (v) => -v * depth * 28 * k);
  // Far layers lag behind the scroll, near layers keep up with it.
  const y = useTransform([progress, pointer.y], ([s, p]: number[]) => (s * (1 - depth) * 420 - p * depth * 10) * k);
  return (
    <motion.div className={`${styles.layer} ${className ?? ""}`} style={{ x, y }} aria-hidden="true">
      {children}
    </motion.div>
  );
}

type Props = {
  pointer: Pointer;
  onEnter: (withMusic: boolean) => void;
  /** False while the opening sequence plays: the hero holds its entrance until then. */
  ready: boolean;
};

export default function Hero({ pointer, onEnter, ready }: Props) {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const titleOpacity = useTransform(scrollYProgress, [0, 0.55], [1, 0]);
  const titleY = useTransform(scrollYProgress, [0, 1], [0, reduce ? 0 : -140]);
  const veil = useTransform(scrollYProgress, [0, 1], [0, 0.85]);

  const rise = (delay: number) =>
    reduce
      ? {}
      : {
          initial: { opacity: 0, y: 18 },
          animate: ready ? { opacity: 1, y: 0 } : { opacity: 0, y: 18 },
          transition: { delay, duration: 1.6, ease: [0.22, 1, 0.36, 1] as const },
        };

  return (
    <header ref={ref} className={styles.hero}>
      <div className={styles.heroScene}>
        <Layer depth={0.08} pointer={pointer} progress={scrollYProgress}>
          <Sky className={styles.fill} />
        </Layer>
        <CloudBank />
        <Layer depth={0.25} pointer={pointer} progress={scrollYProgress}>
          <RuinedCity row="far" className={styles.fill} />
          <div className={`${styles.walker} ${styles.walkerSentry}`}>
            <Walker className={styles.walkerSvg} />
            <span className={styles.walkerBeam} />
          </div>
          <LegionEyes />
        </Layer>
        <Layer depth={0.38} pointer={pointer} progress={scrollYProgress}>
          <div className={`${styles.fog} ${styles.fogBack}`} />
        </Layer>
        <GLScene
          variant="hero"
          className={styles.glHero}
          pointer={pointer}
          progress={scrollYProgress}
          fallback={<LilyField className={styles.fill} />}
        />
        <div className={`${styles.fog} ${styles.fogFront}`} aria-hidden="true" />
        <motion.div className={styles.heroVeil} style={{ opacity: veil }} aria-hidden="true" />
      </div>

      <div className={styles.hud} aria-hidden="true">
        <span className={styles.hudCorner} />
        <span className={styles.hudCorner} />
        <span className={styles.hudCorner} />
        <span className={styles.hudCorner} />
        <p className={styles.hudLine}>
          <span className={styles.hudDot} /> PARA-RAID · RESONANCIA ESTABLE
        </p>
        <p className={`${styles.hudLine} ${styles.hudRight}`}>SECTOR 86 · ZONA NO HABITADA</p>
      </div>
      <motion.div className={styles.heroContent} style={{ opacity: titleOpacity, y: titleY }}>
        <motion.div {...rise(0.1)}>
          <Emblem className={styles.heroEmblem} play={ready} />
        </motion.div>
        <motion.p className={styles.kicker} {...rise(0.3)}>
          Sector 86 · Registro de los que no tuvieron registro
        </motion.p>
        <motion.h1 className={styles.title} {...rise(0.6)}>
          <span className={styles.titleNum}>86</span>
          <span className={styles.titleBar} aria-hidden="true" />
          <span className={styles.titleWord}>Memorial</span>
          {!reduce && ready && <span className={styles.titleSweep} aria-hidden="true" />}
        </motion.h1>
        <motion.p className={styles.epitaph} {...rise(1.1)}>
          No tuvieron tumba ni nombre en los partes de guerra.
          <br />
          Aquí, cada chapa los devuelve a la memoria de alguien.
        </motion.p>
        <motion.div className={styles.heroActions} {...rise(1.6)}>
          <button type="button" className={styles.btnPrimary} onClick={() => onEnter(true)}>
            Entrar al Memorial
          </button>
          <button type="button" className={styles.btnGhost} onClick={() => onEnter(false)}>
            Entrar en silencio
          </button>
        </motion.div>
      </motion.div>
      <span className={styles.scrollCue} aria-hidden="true" />
    </header>
  );
}
