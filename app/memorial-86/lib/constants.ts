/**
 * Prefix for every static asset of the memorial. Empty on a user/organisation Pages site;
 * set NEXT_PUBLIC_BASE_PATH (e.g. "/repo") if the site is ever served from a sub-path.
 */
export const BASE_PATH = (process.env.NEXT_PUBLIC_BASE_PATH ?? "").replace(/\/$/, "");

export const asset = (path: string) => `${BASE_PATH}/${path.replace(/^\//, "")}`;

export const OFFICIAL_RECORDS_URL = asset("caidos.json");

export const DEFAULT_TRACKS = [
  { id: "4n", title: "4N", src: asset("music/4N.mp3") },
  { id: "voice-of-the-chord", title: "Voice of the Chord", src: asset("music/Voice-of-the-Chord.mp3") },
] as const;

export const STORAGE_KEYS = {
  personal: "memorial86:personal",
  flowers: "memorial86:flowers",
  prefs: "memorial86:prefs",
} as const;

export const LIMITS = {
  name: 40,
  dedication: 600,
  importBytes: 1_000_000,
  importRecords: 2_000,
} as const;
