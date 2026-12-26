import { LIMITS, PROPOSE_RECORD_URL } from "./constants";

/** Shape stored in caidos.json, localStorage and export files. */
export type FallenRecord = {
  id: string;
  name: string;
  /** YYYY-MM-DD */
  date: string;
  dedication?: string;
  /** uint32 seed of the procedural signature. */
  seed: number;
  /** ISO 8601 */
  createdAt: string;
  /** Marks the bundled fictional samples. */
  example?: boolean;
};

export type Origin = "official" | "personal";
export type Fallen = FallenRecord & { origin: Origin };

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

export function isValidDay(value: string) {
  if (!DATE_RE.test(value)) return false;
  const d = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === value;
}

/** Returns the cleaned record, or a human readable reason why it is rejected. */
export function parseRecord(raw: unknown): { ok: true; record: FallenRecord } | { ok: false; error: string } {
  if (typeof raw !== "object" || raw === null || Array.isArray(raw)) return { ok: false, error: "no es un objeto" };
  const r = raw as Record<string, unknown>;

  if (typeof r.id !== "string" || !r.id.trim() || r.id.length > 80) return { ok: false, error: "id ausente o inválido" };
  if (typeof r.name !== "string" || !r.name.trim()) return { ok: false, error: `«${r.id}»: nombre vacío` };
  if (r.name.trim().length > LIMITS.name) return { ok: false, error: `«${r.id}»: nombre de más de ${LIMITS.name} caracteres` };
  if (typeof r.date !== "string" || !isValidDay(r.date)) return { ok: false, error: `«${r.id}»: fecha inválida (AAAA-MM-DD)` };
  if (r.dedication !== undefined && typeof r.dedication !== "string") return { ok: false, error: `«${r.id}»: dedicatoria inválida` };
  if (typeof r.dedication === "string" && r.dedication.length > LIMITS.dedication)
    return { ok: false, error: `«${r.id}»: dedicatoria de más de ${LIMITS.dedication} caracteres` };
  if (typeof r.seed !== "number" || !Number.isInteger(r.seed) || r.seed < 0 || r.seed > 0xffffffff)
    return { ok: false, error: `«${r.id}»: semilla de firma inválida` };
  if (typeof r.createdAt !== "string" || Number.isNaN(Date.parse(r.createdAt)))
    return { ok: false, error: `«${r.id}»: fecha de creación inválida` };

  const dedication = typeof r.dedication === "string" ? r.dedication.trim() : "";
  return {
    ok: true,
    record: {
      id: r.id.trim(),
      name: r.name.trim(),
      date: r.date,
      ...(dedication ? { dedication } : {}),
      seed: r.seed,
      createdAt: r.createdAt,
      ...(r.example === true ? { example: true } : {}),
    },
  };
}

/** Accepts either a bare array or `{ records: [...] }`. */
export function parseRecordList(raw: unknown) {
  const list = Array.isArray(raw) ? raw : (raw as { records?: unknown } | null)?.records;
  if (!Array.isArray(list)) return { records: [] as FallenRecord[], errors: ["El JSON no contiene una lista de registros."] };
  const records: FallenRecord[] = [];
  const errors: string[] = [];
  const seen = new Set<string>();
  for (const item of list.slice(0, LIMITS.importRecords)) {
    const res = parseRecord(item);
    if (!res.ok) errors.push(res.error);
    else if (seen.has(res.record.id)) errors.push(`«${res.record.id}»: id repetido en el fichero`);
    else {
      seen.add(res.record.id);
      records.push(res.record);
    }
  }
  if (list.length > LIMITS.importRecords) errors.push(`Solo se leen los primeros ${LIMITS.importRecords} registros.`);
  return { records, errors };
}

/** Official records win: a personal record can never shadow one with the same id. */
export function mergeRecords(official: FallenRecord[], personal: FallenRecord[]): Fallen[] {
  const ids = new Set(official.map((r) => r.id));
  return [
    ...official.map((r) => ({ ...r, origin: "official" as const })),
    ...personal.filter((r) => !ids.has(r.id)).map((r) => ({ ...r, origin: "personal" as const })),
  ];
}

export function toExportJson(records: FallenRecord[]) {
  const clean = records.map(({ id, name, date, dedication, seed, createdAt, example }) => ({
    id,
    name,
    date,
    ...(dedication ? { dedication } : {}),
    seed,
    createdAt,
    ...(example ? { example } : {}),
  }));
  return JSON.stringify({ format: "memorial-86", version: 1, exportedAt: new Date().toISOString(), records: clean }, null, 2);
}

/** GitHub issue link with the record pre-filled, for the shared memorial. */
export function proposeUrl({ id, name, date, dedication, seed, createdAt }: FallenRecord) {
  const json = JSON.stringify({ id, name, date, ...(dedication ? { dedication } : {}), seed, createdAt }, null, 2);
  return `${PROPOSE_RECORD_URL}&title=${encodeURIComponent(`Memorial 86: ${name}`)}&registro=${encodeURIComponent(json)}`;
}

const MONTHS = ["ENE", "FEB", "MAR", "ABR", "MAY", "JUN", "JUL", "AGO", "SEP", "OCT", "NOV", "DIC"];

/** "2024-03-07" → "07 MAR 2024" */
export function formatDay(value: string) {
  if (!isValidDay(value)) return value;
  const [y, m, d] = value.split("-");
  return `${d} ${MONTHS[Number(m) - 1]} ${y}`;
}

/** Serial engraved on the tag, derived from the seed. */
export function serialFor(seed: number) {
  const hex = seed.toString(16).toUpperCase().padStart(8, "0");
  return `${hex.slice(0, 2)}-${hex.slice(2, 6)}-${hex.slice(6)}`;
}

/** Splits a name into at most two lines that fit a tag face. */
export function layoutName(name: string) {
  const text = name.toUpperCase().trim() || "—";
  const max = 13;
  if (text.length <= max) return [text];
  const cut = text.lastIndexOf(" ", Math.min(text.length - 1, Math.ceil(text.length / 2) + 4));
  if (cut > 0) return [text.slice(0, cut), text.slice(cut + 1)];
  return [text.slice(0, Math.ceil(text.length / 2)), text.slice(Math.ceil(text.length / 2))];
}
