"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { type CSSProperties, useId, useRef, useState, useSyncExternalStore } from "react";
import type { MemorialAudio } from "../hooks/useMemorialAudio";
import styles from "../memorial.module.css";

const fmt = (s: number) => {
  if (!Number.isFinite(s) || s < 0) return "0:00";
  const m = Math.floor(s / 60);
  return `${m}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
};

/** Floating field-radio style player. Collapsed by default; never plays on its own. */
export default function MusicPlayer({ audio, compact = false }: { audio: MemorialAudio; compact?: boolean }) {
  const [open, setOpen] = useState(false);
  const reduce = useReducedMotion();
  const fileRef = useRef<HTMLInputElement>(null);
  const uid = useId();
  const panelId = `${uid}-panel`;
  const { track, playing, duration, volume, tracks, index, failed, message } = audio;
  const currentTime = useSyncExternalStore(audio.subscribeTime, audio.getTimeSnapshot, () => 0);

  return (
    <aside className={styles.player} aria-label="Reproductor musical">
      <AnimatePresence initial={false}>
        {open && !compact && (
          <motion.div
            id={panelId}
            className={styles.playerPanel}
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, y: 12 }}
            transition={{ duration: 0.3 }}
          >
            <label className={styles.playerRow} htmlFor={`${uid}-seek`}>
              <span className={styles.playerTime}>{fmt(currentTime)}</span>
              <input
                id={`${uid}-seek`}
                type="range"
                min={0}
                max={duration || 0}
                step={0.1}
                value={Math.min(currentTime, duration || 0)}
                onChange={(e) => audio.seek(Number(e.target.value))}
                disabled={!duration}
                aria-label="Progreso de la pista"
                aria-valuetext={`${fmt(currentTime)} de ${fmt(duration)}`}
                className={styles.range}
                style={{ "--fill": `${duration ? (currentTime / duration) * 100 : 0}%` } as CSSProperties}
              />
              <span className={styles.playerTime}>{fmt(duration)}</span>
            </label>

            <label className={styles.playerRow} htmlFor={`${uid}-vol`}>
              <span className={styles.playerLabel}>VOL</span>
              <input
                id={`${uid}-vol`}
                type="range"
                min={0}
                max={1}
                step={0.01}
                value={volume}
                onChange={(e) => audio.setVolume(Number(e.target.value))}
                aria-label="Volumen"
                aria-valuetext={`${Math.round(volume * 100)} %`}
                className={styles.range}
                style={{ "--fill": `${volume * 100}%` } as CSSProperties}
              />
              <span className={styles.playerTime}>{Math.round(volume * 100)}</span>
            </label>

            <ol className={styles.trackList} aria-label="Pistas">
              {tracks.map((t, i) => (
                <li key={t.id}>
                  <button
                    type="button"
                    onClick={() => audio.select(i)}
                    aria-current={i === index ? "true" : undefined}
                    className={failed[t.id] ? styles.trackFailed : undefined}
                  >
                    <span aria-hidden="true">{String(i + 1).padStart(2, "0")}</span> {t.title}
                    {t.local && <em> · local</em>}
                    {failed[t.id] && <em> · no disponible</em>}
                  </button>
                </li>
              ))}
            </ol>

            <button type="button" className={styles.btnText} onClick={() => fileRef.current?.click()}>
              Añadir MP3 local
            </button>
            <input
              ref={fileRef}
              type="file"
              accept="audio/mpeg,.mp3"
              multiple
              hidden
              onChange={(e) => {
                if (e.target.files) audio.addLocalFiles(e.target.files);
                e.target.value = "";
              }}
            />
          </motion.div>
        )}
      </AnimatePresence>

      <div className={styles.playerBar}>
        <span className={styles.playerLed} data-on={playing} aria-hidden="true" />
        <button type="button" className={styles.playerBtn} onClick={audio.prev} aria-label="Pista anterior">
          <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 3v10M13 3 6 8l7 5z" /></svg>
        </button>
        <button type="button" className={styles.playerBtn} onClick={audio.toggle} aria-label={playing ? "Pausar" : "Reproducir"}>
          {playing ? (
            <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M5 3v10M11 3v10" /></svg>
          ) : (
            <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M5 3l8 5-8 5z" /></svg>
          )}
        </button>
        <button type="button" className={styles.playerBtn} onClick={audio.next} aria-label="Pista siguiente">
          <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M12 3v10M3 3l7 5-7 5z" /></svg>
        </button>
        <span className={styles.playerTitle} aria-live="polite">
          {track?.title ?? "—"}
        </span>
        {!compact && (
          <button
            type="button"
            className={styles.playerBtn}
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            aria-controls={panelId}
            aria-label={open ? "Ocultar controles" : "Más controles"}
          >
            <svg viewBox="0 0 16 16" aria-hidden="true" style={{ transform: open ? "rotate(180deg)" : undefined }}>
              <path d="M3 10l5-5 5 5" />
            </svg>
          </button>
        )}
      </div>
      {message && (
        <p className={styles.playerMsg} role="status">
          {message}
        </p>
      )}
      <div className={styles.playerProgress} aria-hidden="true">
        <span style={{ transform: `scaleX(${duration ? currentTime / duration : 0})` }} />
      </div>
    </aside>
  );
}
