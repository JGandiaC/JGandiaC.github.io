/**
 * Prefix for every static asset of the memorial. Empty on a user/organisation Pages site;
 * set NEXT_PUBLIC_BASE_PATH (e.g. "/repo") if the site is ever served from a sub-path.
 */
export const BASE_PATH = (process.env.NEXT_PUBLIC_BASE_PATH ?? "").replace(/\/$/, "");

export const asset = (path: string) => `${BASE_PATH}/${path.replace(/^\//, "")}`;

export const OFFICIAL_RECORDS_URL = asset("caidos.json");

/** Issue form that proposes a record for caidos.json; an approved issue is merged by .github/workflows/memorial-record.yml. */
export const PROPOSE_RECORD_URL = "https://github.com/JGandiaC/JGandiaC.github.io/issues/new?template=memorial-86.yml";

// Files are named by the first 12 hex chars of their SHA-256; the label shows the same id.
const track = (hash: string) => ({ id: hash, title: `TX-${hash.slice(0, 6).toUpperCase()}`, src: asset(`music/${hash}.mp3`) });

export const DEFAULT_TRACKS = [track("509b0948900e"), track("c994f73c6563"), track("03ef941c07a7"), track("988ee5262b18")];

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
