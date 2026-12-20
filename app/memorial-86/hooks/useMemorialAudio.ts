"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { DEFAULT_TRACKS, STORAGE_KEYS } from "../lib/constants";

export type Track = { id: string; title: string; src: string; local?: boolean };

type Prefs = { volume: number; trackId: string };

const FADE_IN_MS = 1800;
const FADE_OUT_MS = 700;
const SWITCH_FADE_MS = 350;

const clamp01 = (n: number) => Math.min(1, Math.max(0, n));

function loadPrefs(): Partial<Prefs> {
  try {
    const p = JSON.parse(localStorage.getItem(STORAGE_KEYS.prefs) ?? "{}") as Partial<Prefs>;
    return {
      volume: typeof p.volume === "number" ? clamp01(p.volume) : undefined,
      trackId: typeof p.trackId === "string" ? p.trackId : undefined,
    };
  } catch {
    return {};
  }
}

/**
 * One HTMLAudioElement for the whole memorial. Never starts on its own:
 * `play()` must come from a user gesture. Volume changes are faded, missing files are skipped.
 */
export function useMemorialAudio() {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const fadeRef = useRef(0);
  const wantPlayRef = useRef(false);

  const [tracks, setTracks] = useState<Track[]>(() => DEFAULT_TRACKS.map((t) => ({ ...t })));
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  // Playback time is published to subscribers only (the player), not as state here:
  // updating it would re-render the whole memorial four times a second.
  const timeListeners = useRef(new Set<() => void>());
  const timeSnapshot = useRef(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolumeState] = useState(0.6);
  const [failed, setFailed] = useState<Record<string, true>>({});
  const [message, setMessage] = useState<string | null>(null);
  const [prefsLoaded, setPrefsLoaded] = useState(false);

  // Mirrors for event listeners, which outlive renders.
  const state = useRef({ tracks, index, volume, failed });
  state.current = { tracks, index, volume, failed };

  const fadeTo = useCallback((target: number, ms: number) => {
    const a = audioRef.current;
    if (!a) return Promise.resolve();
    cancelAnimationFrame(fadeRef.current);
    const from = a.volume;
    const start = performance.now();
    return new Promise<void>((resolve) => {
      const step = (now: number) => {
        const t = Math.min(1, (now - start) / ms);
        a.volume = clamp01(from + (target - from) * (1 - Math.pow(1 - t, 2)));
        if (t < 1) fadeRef.current = requestAnimationFrame(step);
        else resolve();
      };
      fadeRef.current = requestAnimationFrame(step);
    });
  }, []);

  /** Marks the current track as missing and, if the listener wants music, moves to the next playable one. */
  const failCurrent = useCallback(() => {
    const { tracks: list, index: i, failed: f } = state.current;
    const track = list[i];
    if (!track) return;
    const nowFailed = { ...f, [track.id]: true as const };
    setFailed(nowFailed);
    setMessage(`Pista no disponible: «${track.title}»`);
    if (!wantPlayRef.current) return;
    const nextIdx = list.findIndex((t, k) => k !== i && !nowFailed[t.id]);
    if (nextIdx >= 0) setIndex(nextIdx);
    else {
      wantPlayRef.current = false;
      setPlaying(false);
      setMessage("Ninguna pista disponible. Añade un MP3 local.");
    }
  }, []);

  const startPlayback = useCallback(() => {
    const a = audioRef.current;
    if (!a) return;
    if (!a.src) a.src = state.current.tracks[state.current.index].src;
    a.volume = 0;
    a.play()
      .then(() => fadeTo(state.current.volume, FADE_IN_MS))
      .catch((err: DOMException) => {
        if (err.name === "NotAllowedError") {
          wantPlayRef.current = false;
          setMessage("El navegador bloqueó la reproducción. Pulsa reproducir.");
        } else if (err.name !== "AbortError") {
          failCurrent(); // e.g. the source already failed to load before play was pressed
        }
      });
  }, [fadeTo, failCurrent]);

  useEffect(() => {
    const a = new Audio();
    a.preload = "metadata";
    audioRef.current = a;

    const onTime = () => {
      timeSnapshot.current = a.currentTime;
      timeListeners.current.forEach((l) => l());
    };
    const onMeta = () => setDuration(Number.isFinite(a.duration) ? a.duration : 0);
    const onPlay = () => setPlaying(true);
    const onPause = () => setPlaying(false);
    const onEnded = () => setIndex((i) => (i + 1) % state.current.tracks.length);
    const onError = () => failCurrent();

    a.addEventListener("timeupdate", onTime);
    a.addEventListener("loadedmetadata", onMeta);
    a.addEventListener("durationchange", onMeta);
    a.addEventListener("play", onPlay);
    a.addEventListener("pause", onPause);
    a.addEventListener("ended", onEnded);
    a.addEventListener("error", onError);

    const prefs = loadPrefs();
    if (prefs.volume !== undefined) setVolumeState(prefs.volume);
    const saved = state.current.tracks.findIndex((t) => t.id === prefs.trackId);
    if (saved >= 0) setIndex(saved);
    setPrefsLoaded(true);

    return () => {
      cancelAnimationFrame(fadeRef.current);
      a.pause();
      a.removeAttribute("src");
      a.load();
      a.removeEventListener("timeupdate", onTime);
      a.removeEventListener("loadedmetadata", onMeta);
      a.removeEventListener("durationchange", onMeta);
      a.removeEventListener("play", onPlay);
      a.removeEventListener("pause", onPause);
      a.removeEventListener("ended", onEnded);
      a.removeEventListener("error", onError);
      audioRef.current = null;
    };
  }, [failCurrent]);

  // Revoke blob URLs of local files when the memorial unmounts.
  useEffect(() => () => state.current.tracks.forEach((t) => t.local && URL.revokeObjectURL(t.src)), []);

  // Load the selected track; keep playing if the listener was already listening.
  const src = tracks[index]?.src;
  useEffect(() => {
    const a = audioRef.current;
    if (!a || !src || a.src.endsWith(src)) return;
    a.src = src;
    timeSnapshot.current = 0;
    timeListeners.current.forEach((l) => l());
    setDuration(0);
    if (wantPlayRef.current) startPlayback();
  }, [src, startPlayback]);

  useEffect(() => {
    if (!prefsLoaded) return;
    try {
      localStorage.setItem(STORAGE_KEYS.prefs, JSON.stringify({ volume, trackId: tracks[index]?.local ? undefined : tracks[index]?.id }));
    } catch {
      /* preferences are optional */
    }
  }, [volume, index, tracks, prefsLoaded]);

  const play = useCallback(() => {
    wantPlayRef.current = true;
    setMessage(null);
    startPlayback();
  }, [startPlayback]);

  const pause = useCallback(async () => {
    wantPlayRef.current = false;
    await fadeTo(0, FADE_OUT_MS);
    if (!wantPlayRef.current) audioRef.current?.pause();
  }, [fadeTo]);

  const toggle = useCallback(() => (wantPlayRef.current ? pause() : play()), [pause, play]);

  const select = useCallback(
    async (i: number) => {
      const target = ((i % tracks.length) + tracks.length) % tracks.length;
      if (target === index) return;
      if (wantPlayRef.current && audioRef.current && !audioRef.current.paused) await fadeTo(0, SWITCH_FADE_MS);
      setIndex(target);
    },
    [fadeTo, tracks.length, index],
  );

  const next = useCallback(() => select(index + 1), [select, index]);
  const prev = useCallback(() => {
    const a = audioRef.current;
    if (a && a.currentTime > 4) a.currentTime = 0;
    else select(index - 1);
  }, [select, index]);

  const seek = useCallback((t: number) => {
    const a = audioRef.current;
    if (a && Number.isFinite(t)) a.currentTime = t;
  }, []);

  const setVolume = useCallback((v: number) => {
    const value = clamp01(v);
    setVolumeState(value);
    cancelAnimationFrame(fadeRef.current);
    if (audioRef.current && wantPlayRef.current) audioRef.current.volume = value;
  }, []);

  const addLocalFiles = useCallback((files: FileList | File[]) => {
    const mp3s = Array.from(files).filter((f) => f.type === "audio/mpeg" || /\.mp3$/i.test(f.name));
    if (!mp3s.length) {
      setMessage("Selecciona ficheros .mp3.");
      return;
    }
    const added: Track[] = mp3s.map((f) => ({
      id: `local-${f.name}-${f.size}-${f.lastModified}`,
      title: f.name.replace(/\.mp3$/i, ""),
      src: URL.createObjectURL(f),
      local: true,
    }));
    const list = state.current.tracks;
    const fresh = added.filter((t) => !list.some((x) => x.id === t.id));
    added.filter((t) => !fresh.includes(t)).forEach((t) => URL.revokeObjectURL(t.src));
    if (fresh.length) {
      setTracks([...list, ...fresh]);
      setIndex(list.length);
    }
    setMessage(null);
  }, []);

  /** Read on demand by the memorial timeline, so it never re-renders per frame. */
  const getTime = useCallback(() => audioRef.current?.currentTime ?? 0, []);
  /** Last time reported by the element: a stable snapshot for useSyncExternalStore. */
  const getTimeSnapshot = useCallback(() => timeSnapshot.current, []);
  const subscribeTime = useCallback((listener: () => void) => {
    timeListeners.current.add(listener);
    return () => {
      timeListeners.current.delete(listener);
    };
  }, []);

  return {
    tracks,
    index,
    track: tracks[index],
    playing,
    subscribeTime,
    getTimeSnapshot,
    duration,
    volume,
    failed,
    message,
    play,
    pause,
    toggle,
    next,
    prev,
    select,
    seek,
    setVolume,
    addLocalFiles,
    getTime,
  };
}

export type MemorialAudio = ReturnType<typeof useMemorialAudio>;
