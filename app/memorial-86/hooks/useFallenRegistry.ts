"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { LIMITS, OFFICIAL_RECORDS_URL, STORAGE_KEYS } from "../lib/constants";
import { type FallenRecord, mergeRecords, parseRecordList, toExportJson } from "../lib/records";

type Flowers = Record<string, number>;

export type ImportResult = { added: number; skipped: number; errors: string[] };

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeStorage(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false; // private mode or quota exceeded: keep working in memory
  }
}

/**
 * Official records (read-only, from caidos.json) merged with personal ones and flower counts
 * kept in localStorage. Everything happens in the browser: no backend.
 */
export function useFallenRegistry() {
  const [official, setOfficial] = useState<FallenRecord[]>([]);
  const [personal, setPersonal] = useState<FallenRecord[]>([]);
  const [flowers, setFlowers] = useState<Flowers>({});
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const [storageOk, setStorageOk] = useState(true);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const stored = parseRecordList(readStorage<unknown>(STORAGE_KEYS.personal, []));
    setPersonal(stored.records);
    const f = readStorage<unknown>(STORAGE_KEYS.flowers, {});
    if (f && typeof f === "object" && !Array.isArray(f)) {
      setFlowers(
        Object.fromEntries(
          Object.entries(f as Record<string, unknown>).filter(([, v]) => typeof v === "number" && Number.isFinite(v) && v >= 0),
        ) as Flowers,
      );
    }
    setHydrated(true);

    const ctrl = new AbortController();
    fetch(OFFICIAL_RECORDS_URL, { cache: "no-cache", signal: ctrl.signal })
      .then((res) => {
        if (!res.ok) throw new Error(String(res.status));
        return res.json();
      })
      .then((json: unknown) => {
        setOfficial(parseRecordList(json).records);
        setStatus("ready");
      })
      .catch((err: unknown) => {
        if ((err as Error).name !== "AbortError") setStatus("error");
      });
    return () => ctrl.abort();
  }, []);

  // Persist only after the first read, so an empty initial state never wipes saved data.
  useEffect(() => {
    if (hydrated) setStorageOk(writeStorage(STORAGE_KEYS.personal, personal));
  }, [personal, hydrated]);
  useEffect(() => {
    if (hydrated) writeStorage(STORAGE_KEYS.flowers, flowers);
  }, [flowers, hydrated]);

  const records = useMemo(() => mergeRecords(official, personal), [official, personal]);
  const officialIds = useMemo(() => new Set(official.map((r) => r.id)), [official]);

  const add = useCallback((record: FallenRecord) => setPersonal((list) => [...list, record]), []);

  const update = useCallback(
    (record: FallenRecord) => setPersonal((list) => list.map((r) => (r.id === record.id ? record : r))),
    [],
  );

  const remove = useCallback((id: string) => {
    setPersonal((list) => list.filter((r) => r.id !== id));
    setFlowers(({ [id]: _, ...rest }) => rest);
  }, []);

  const leaveFlower = useCallback((id: string) => setFlowers((f) => ({ ...f, [id]: (f[id] ?? 0) + 1 })), []);

  const exportPersonal = useCallback(() => {
    const blob = new Blob([toExportJson(personal)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `memorial-86-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 0);
  }, [personal]);

  const importFile = useCallback(
    async (file: File): Promise<ImportResult> => {
      if (file.size > LIMITS.importBytes) return { added: 0, skipped: 0, errors: ["El fichero supera 1 MB."] };
      let json: unknown;
      try {
        json = JSON.parse(await file.text());
      } catch {
        return { added: 0, skipped: 0, errors: ["El fichero no es un JSON válido."] };
      }
      const { records, errors } = parseRecordList(json);
      const known = new Set([...officialIds, ...personal.map((r) => r.id)]);
      const fresh = records.filter((r) => !known.has(r.id));
      if (fresh.length) setPersonal((list) => [...list, ...fresh]);
      return { added: fresh.length, skipped: records.length - fresh.length, errors };
    },
    [officialIds, personal],
  );

  return { records, flowers, status, storageOk, personalCount: personal.length, add, update, remove, leaveFlower, exportPersonal, importFile };
}

export type FallenRegistry = ReturnType<typeof useFallenRegistry>;
