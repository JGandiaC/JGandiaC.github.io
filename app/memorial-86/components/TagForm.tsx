"use client";

import { type FormEvent, useEffect, useId, useRef, useState } from "react";
import type { ImportResult } from "../hooks/useFallenRegistry";
import { LIMITS } from "../lib/constants";
import { randomId, randomSeed } from "../lib/random";
import { type Fallen, type FallenRecord, isValidDay, parseRecord } from "../lib/records";
import styles from "../memorial.module.css";
import DogTag from "./DogTag";

type Props = {
  editing: Fallen | null;
  personalCount: number;
  storageOk: boolean;
  onSave: (record: FallenRecord, isNew: boolean) => void;
  onCancelEdit: () => void;
  onExport: () => void;
  onImport: (file: File) => Promise<ImportResult>;
};

const today = () => new Date().toISOString().slice(0, 10);

export default function TagForm({ editing, personalCount, storageOk, onSave, onCancelEdit, onExport, onImport }: Props) {
  const uid = useId();
  const [name, setName] = useState("");
  const [date, setDate] = useState("");
  const [dedication, setDedication] = useState("");
  const [seed, setSeed] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const nameRef = useRef<HTMLInputElement>(null);

  // Seed and date only on the client, so the prerendered markup matches hydration.
  useEffect(() => {
    setSeed(randomSeed());
    setDate(today());
  }, []);

  useEffect(() => {
    if (!editing) return;
    setName(editing.name);
    setDate(editing.date);
    setDedication(editing.dedication ?? "");
    setSeed(editing.seed);
    setError(null);
    setStatus(null);
    nameRef.current?.focus();
  }, [editing]);

  const reset = () => {
    setName("");
    setDate(today());
    setDedication("");
    setSeed(randomSeed());
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return setError("Escribe un nombre o callsign.");
    if (!isValidDay(date)) return setError("La fecha no es válida.");
    const candidate = {
      id: editing?.id ?? randomId(),
      name,
      date,
      dedication,
      seed,
      createdAt: editing?.createdAt ?? new Date().toISOString(),
    };
    const parsed = parseRecord(candidate);
    if (!parsed.ok) return setError(parsed.error);
    onSave(parsed.record, !editing);
    setError(null);
    setStatus(editing ? `Chapa de ${parsed.record.name} actualizada.` : `${parsed.record.name} ha sido inscrito en el memorial.`);
    reset();
  };

  const cancel = () => {
    reset();
    setError(null);
    onCancelEdit();
  };

  const pickFile = async (files: FileList | null) => {
    const file = files?.[0];
    if (!file) return;
    const res = await onImport(file);
    if (fileRef.current) fileRef.current.value = "";
    const parts = [`${res.added} importados`];
    if (res.skipped) parts.push(`${res.skipped} ya existían`);
    if (res.errors.length) parts.push(`${res.errors.length} con errores (${res.errors.slice(0, 2).join("; ")}${res.errors.length > 2 ? "…" : ""})`);
    setStatus(`Importación: ${parts.join(", ")}.`);
  };

  return (
    <div className={styles.forge}>
      <div className={styles.forgePreview} aria-live="off">
        <DogTag key={seed} name={name || "Sin nombre"} date={isValidDay(date) ? date : ""} seed={seed} chain={70} engrave="chars" title="Previsualización de la chapa" />
        <button type="button" className={styles.btnGhost} onClick={() => setSeed(randomSeed())}>
          Regenerar firma
        </button>
      </div>

      <form className={styles.form} onSubmit={submit} noValidate>
        <h3 className={styles.formTitle}>{editing ? `Editando · ${editing.name}` : "Grabar una chapa"}</h3>

        <label className={styles.formField} htmlFor={`${uid}-name`}>
          <span>Nombre o callsign</span>
          <input
            ref={nameRef}
            id={`${uid}-name`}
            value={name}
            maxLength={LIMITS.name}
            onChange={(e) => setName(e.target.value)}
            required
            autoComplete="off"
            aria-invalid={error ? !name.trim() : undefined}
          />
        </label>

        <label className={styles.formField} htmlFor={`${uid}-date`}>
          <span>Fecha</span>
          <input id={`${uid}-date`} type="date" value={date} onChange={(e) => setDate(e.target.value)} required />
        </label>

        <label className={styles.formField} htmlFor={`${uid}-ded`}>
          <span>
            Dedicatoria <em>(opcional)</em>
          </span>
          <textarea id={`${uid}-ded`} value={dedication} maxLength={LIMITS.dedication} rows={4} onChange={(e) => setDedication(e.target.value)} />
          <small className={styles.counter}>
            {dedication.length}/{LIMITS.dedication}
          </small>
        </label>

        {error && (
          <p className={styles.formError} role="alert">
            {error}
          </p>
        )}

        <div className={styles.formActions}>
          <button type="submit" className={styles.btnPrimary}>
            {editing ? "Guardar cambios" : "Grabar en el memorial"}
          </button>
          {editing && (
            <button type="button" className={styles.btnText} onClick={cancel}>
              Cancelar edición
            </button>
          )}
        </div>

        <p className={styles.srOnly} role="status">
          {status}
        </p>
        {status && (
          <p className={styles.formStatus} aria-hidden="true">
            {status}
          </p>
        )}

        <div className={styles.archive}>
          <p className={styles.archiveNote}>
            Tus registros personales ({personalCount}) viven solo en este navegador. Abre una chapa tuya y pulsa «Proponer al memorial» para que aparezca para todos.
            {!storageOk && " El almacenamiento local no está disponible: se perderán al cerrar la página."}
          </p>
          <div className={styles.archiveActions}>
            <button type="button" className={styles.btnText} onClick={onExport} disabled={!personalCount}>
              Exportar JSON
            </button>
            <button type="button" className={styles.btnText} onClick={() => fileRef.current?.click()}>
              Importar JSON
            </button>
            <input
              ref={fileRef}
              type="file"
              accept="application/json,.json"
              hidden
              onChange={(e) => pickFile(e.target.files)}
            />
          </div>
        </div>
      </form>
    </div>
  );
}
