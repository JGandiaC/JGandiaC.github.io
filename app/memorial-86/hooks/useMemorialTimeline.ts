"use client";

import { useEffect, useRef, useState } from "react";

/**
 * How many names should be visible, paced by the music without analysing it:
 * names are spread evenly over the track (or a fixed clock when silent).
 * Polls the clock each frame but only renders when the count changes.
 */
export function useMemorialTimeline(opts: {
  active: boolean;
  total: number;
  getTime: () => number;
  playing: boolean;
  duration: number;
  /** Pace when there is no music, in seconds per name. */
  silentInterval?: number;
}) {
  const { active, total, getTime, playing, duration, silentInterval = 6 } = opts;
  const [shown, setShown] = useState(0);
  const shownRef = useRef(0);

  useEffect(() => {
    if (!active) {
      shownRef.current = 0;
      setShown(0);
      return;
    }
    const lead = 3; // first name appears after the room has dimmed
    const interval =
      playing && duration > 0 ? Math.max(2.5, Math.min(12, (duration - lead) / Math.max(1, total))) : silentInterval;
    const startedAt = performance.now();
    const audioStart = getTime();
    const base = shownRef.current; // resume where we were if the music starts/stops mid-way
    const firstDelay = base ? interval : lead;
    let raf = 0;

    const tick = () => {
      const elapsed = playing ? Math.max(0, getTime() - audioStart) : (performance.now() - startedAt) / 1000;
      const due = elapsed < firstDelay ? 0 : 1 + Math.floor((elapsed - firstDelay) / interval);
      const count = Math.min(total, base + due);
      if (count !== shownRef.current) {
        shownRef.current = count;
        setShown(count);
      }
      if (count < total && !document.hidden) raf = requestAnimationFrame(tick);
    };
    const onVisible = () => {
      if (!document.hidden) {
        cancelAnimationFrame(raf);
        raf = requestAnimationFrame(tick);
      }
    };
    raf = requestAnimationFrame(tick);
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [active, total, getTime, playing, duration, silentInterval]);

  return shown;
}
