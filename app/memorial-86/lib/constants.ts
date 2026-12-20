/**
 * Prefix for every static asset of the memorial. Empty on a user/organisation Pages site;
 * set NEXT_PUBLIC_BASE_PATH (e.g. "/repo") if the site is ever served from a sub-path.
 */
export const BASE_PATH = (process.env.NEXT_PUBLIC_BASE_PATH ?? "").replace(/\/$/, "");

export const asset = (path: string) => `${BASE_PATH}/${path.replace(/^\//, "")}`;

export const OFFICIAL_RECORDS_URL = asset("caidos.json");

const track = (id: string, title: string, file: string) => ({ id, title, src: asset(`music/${encodeURIComponent(file)}`) });

export const DEFAULT_TRACKS = [
  track("the-answer", "The Answer", "1-01 - THE ANSWER.mp3"),
  track("voices-of-the-chord", "Voices of the Chord", "1-05 - Voices of the Chord.mp3"),
  track("eighty-six", "Eighty-Six", "1-02 - EIGHTY-SIX.mp3"),
  track("shin", "Shin", "1-07 - Shin.mp3"),
];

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
