"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { offerFlower, stageFocus } from "../gl/tagBus";
import { useDialog } from "../hooks/useDialog";
import { type Fallen, formatDay, proposeUrl } from "../lib/records";
import styles from "../memorial.module.css";
import DogTag from "./DogTag";
import { LilyGlyph } from "./Landscape";

type Props = {
  record: Fallen | null;
  flowers: number;
  onClose: () => void;
  onFlower: (id: string) => void;
  onEdit: (record: Fallen) => void;
  onDelete: (id: string) => void;
  /** With the WebGL stage: a side panel that leaves the 3D tag in view, and flowers fall in 3D. */
  in3d?: boolean;
};

const EASE = [0.22, 1, 0.36, 1] as const;

function Panel({ record, flowers, onClose, onFlower, onEdit, onDelete, in3d = false }: Props & { record: Fallen }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const [offerings, setOfferings] = useState<number[]>([]);
  const [confirming, setConfirming] = useState(false);
  const [announce, setAnnounce] = useState("");
  const nextKey = useRef(0);

  useDialog(ref, true, onClose);

  // The camera frames the open tag beside the panel.
  useEffect(() => {
    if (!in3d) return;
    stageFocus.selected = record.id;
    return () => {
      if (stageFocus.selected === record.id) stageFocus.selected = null;
    };
  }, [in3d, record.id]);

  useEffect(() => {
    if (!offerings.length) return;
    const t = setTimeout(() => setOfferings((o) => o.slice(1)), 2600);
    return () => clearTimeout(t);
  }, [offerings]);

  const leaveFlower = () => {
    if (in3d) offerFlower(record.id); // before the count changes: the stage drops it first
    onFlower(record.id);
    if (!in3d) setOfferings((o) => [...o.slice(-4), nextKey.current++]);
    setAnnounce(in3d ? `Tu flor cae a los pies de ${record.name}.` : `Has dejado una flor por ${record.name}.`);
  };

  const titleId = `m86-modal-${record.id}`;
  const laid = Math.min(flowers, 9);

  return (
    <motion.div
      className={in3d ? styles.drawerBackdrop : styles.modalBackdrop}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: reduce ? 0 : 0.5 }}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <motion.div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className={in3d ? styles.drawer : styles.modal}
        initial={reduce ? { opacity: 0 } : in3d ? { opacity: 0, x: 60 } : { opacity: 0, y: 40, scale: 0.97 }}
        animate={{ opacity: 1, x: 0, y: 0, scale: 1 }}
        exit={reduce ? { opacity: 0 } : in3d ? { opacity: 0, x: 60 } : { opacity: 0, y: 24, scale: 0.98 }}
        transition={{ duration: reduce ? 0.01 : 0.7, ease: EASE }}
      >
        <button type="button" className={styles.modalClose} onClick={onClose} aria-label="Cerrar">
          ×
        </button>

        {!in3d && (
          <div className={styles.modalTag}>
            <div className={styles.modalTagGlow} aria-hidden="true" />
            <DogTag name={record.name} date={record.date} seed={record.seed} chain={60} engrave="chars" />
            <div className={styles.offeringGround} aria-hidden="true">
              {Array.from({ length: laid }, (_, i) => (
                <LilyGlyph key={i} className={styles.laidLily} />
              ))}
            </div>
            <AnimatePresence>
              {offerings.map((k) => (
                <motion.div
                  key={k}
                  className={styles.offering}
                  aria-hidden="true"
                  initial={reduce ? { opacity: 0 } : { opacity: 0, y: -160, rotate: -24, scale: 0.8 }}
                  animate={
                    reduce
                      ? { opacity: [0, 1, 0] }
                      : { opacity: [0, 1, 1, 0], y: [-160, -40, 0, 6], rotate: [-24, 8, -3, 0], scale: [0.8, 1, 1, 0.9] }
                  }
                  exit={{ opacity: 0 }}
                  transition={{ duration: reduce ? 1.2 : 2.4, ease: "easeInOut", times: reduce ? undefined : [0, 0.45, 0.85, 1] }}
                >
                  <LilyGlyph className={styles.offeringLily} />
                  {!reduce && <span className={styles.offeringRipple} />}
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}

        <div className={styles.modalBody}>
          <p className={styles.kicker}>
            {record.origin === "official" ? "Registro oficial" : "Registro personal"}
            {record.example && " · Ejemplo ficticio"}
          </p>
          <h2 id={titleId} className={styles.modalName}>
            {record.name}
          </h2>
          <p className={styles.modalDate}>
            <time dateTime={record.date}>{formatDay(record.date)}</time>
          </p>
          {record.dedication ? (
            <blockquote className={styles.dedication}>{record.dedication}</blockquote>
          ) : (
            <p className={styles.dedicationEmpty}>Sin dedicatoria. Su nombre basta.</p>
          )}

          <div className={styles.flowerRow}>
            <button type="button" className={styles.btnPrimary} onClick={leaveFlower} data-autofocus>
              Dejar una flor
            </button>
            <span className={styles.flowerTotal}>
              <motion.span key={flowers} initial={reduce ? false : { opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }}>
                {flowers}
              </motion.span>{" "}
              {flowers === 1 ? "flor depositada" : "flores depositadas"}
            </span>
          </div>
          <p className={styles.srOnly} role="status">
            {announce}
          </p>

          {record.origin === "personal" && (
            <div className={styles.modalActions}>
              <button type="button" className={styles.btnText} onClick={() => onEdit(record)}>
                Editar
              </button>
              <a className={styles.btnText} href={proposeUrl(record)} target="_blank" rel="noopener noreferrer">
                Proponer al memorial
              </a>
              {confirming ? (
                <>
                  <button type="button" className={`${styles.btnText} ${styles.danger}`} onClick={() => onDelete(record.id)}>
                    Confirmar eliminación
                  </button>
                  <button type="button" className={styles.btnText} onClick={() => setConfirming(false)}>
                    Cancelar
                  </button>
                </>
              ) : (
                <button type="button" className={styles.btnText} onClick={() => setConfirming(true)}>
                  Eliminar
                </button>
              )}
            </div>
          )}
          <p className={styles.modalFoot}>
            Inscrito el {new Date(record.createdAt).toLocaleDateString("es-ES", { day: "2-digit", month: "long", year: "numeric" })}
          </p>
        </div>
      </motion.div>
    </motion.div>
  );
}

/** `onClose` must be stable (useCallback): the dialog effect depends on it. */
export default function TagModal(props: Props) {
  return <AnimatePresence>{props.record && <Panel key={props.record.id} {...props} record={props.record} />}</AnimatePresence>;
}
