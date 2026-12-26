// Appends the record proposed in a GitHub issue body (env ISSUE_BODY) to public/caidos.json.
// Run by .github/workflows/memorial-record.yml; exits non-zero with a readable reason on bad input.
import { readFileSync, writeFileSync } from "node:fs";
import { parseRecord } from "../app/memorial-86/lib/records";

const FILE = "public/caidos.json";

export function addFromIssue(body: string, file: { records: unknown[] }) {
  const start = body.indexOf("{");
  const end = body.lastIndexOf("}");
  if (start < 0 || end < start) throw new Error("La issue no contiene un registro JSON.");
  let raw: unknown;
  try {
    raw = JSON.parse(body.slice(start, end + 1));
  } catch {
    throw new Error("El registro no es un JSON válido.");
  }
  const res = parseRecord(raw);
  if (!res.ok) throw new Error(`Registro inválido: ${res.error}`);
  const { example: _, ...record } = res.record;
  if (file.records.some((r) => (r as { id?: unknown }).id === record.id)) throw new Error(`Ya existe un registro con id «${record.id}».`);
  return { ...file, records: [...file.records, record] };
}

if (process.argv[2] === "--self-test") {
  const body = '### Registro\n\n```json\n{"id":"x1","name":"Ana","date":"2026-01-02","seed":7,"createdAt":"2026-01-02T00:00:00Z","example":true}\n```';
  const out = addFromIssue(body, { records: [] });
  console.assert(out.records.length === 1 && !("example" in (out.records[0] as object)), "adds clean record");
  let dup = false;
  try { addFromIssue(body, out); } catch { dup = true; }
  console.assert(dup, "rejects duplicate id");
  let bad = false;
  try { addFromIssue("sin json", out); } catch { bad = true; }
  console.assert(bad, "rejects missing json");
  console.log("self-test ok");
} else {
  try {
    const file = JSON.parse(readFileSync(FILE, "utf8"));
    writeFileSync(FILE, `${JSON.stringify(addFromIssue(process.env.ISSUE_BODY ?? "", file), null, 2)}\n`);
  } catch (err) {
    console.error((err as Error).message);
    process.exit(1);
  }
}
