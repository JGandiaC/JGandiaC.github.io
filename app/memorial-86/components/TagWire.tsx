"use client";

import { memo, useCallback } from "react";
import { overlay, pushTag, stageFocus, tagAnchors } from "../gl/tagBus";
import type { Fallen } from "../lib/records";
import styles from "../memorial.module.css";

type Props = {
  records: Fallen[];
  flowers: Record<string, number>;
  onOpen: (id: string) => void;
  /** Section to bring on screen when a tag gets keyboard focus from elsewhere. */
  sectionId: string;
};

const Anchor = memo(function Anchor({ record, flowers, onOpen, sectionId }: { record: Fallen; flowers: number; onOpen: (id: string) => void; sectionId: string }) {
  const ref = useCallback(
    (el: HTMLButtonElement | null) => {
      if (el) tagAnchors.set(record.id, el);
      else tagAnchors.delete(record.id);
    },
    [record.id],
  );
  return (
    <li>
      <button
        ref={ref}
        type="button"
        className={styles.wireTag}
        onPointerEnter={(e) => pushTag(record.id, (e.movementX || (e.nativeEvent.offsetX < e.currentTarget.clientWidth / 2 ? 6 : -6)) * 0.03)}
        onFocus={() => {
          stageFocus.focused = record.id;
          pushTag(record.id, 0.35);
          if (overlay.el?.dataset.active !== "true") document.getElementById(sectionId)?.scrollIntoView({ block: "start" });
        }}
        onBlur={() => {
          if (stageFocus.focused === record.id) stageFocus.focused = null;
        }}
        onClick={() => onOpen(record.id)}
        aria-label={`Abrir la chapa de ${record.name}${record.example ? " (ejemplo)" : ""}${flowers ? `, ${flowers} flores` : ""}`}
      >
        <span className={styles.wireMeta} aria-hidden="true">
          {record.example && <span className={styles.badge}>Ejemplo</span>}
          {record.origin === "personal" && <span className={`${styles.badge} ${styles.badgePersonal}`}>Personal</span>}
          {flowers > 0 && <span className={styles.flowerCount}>✿ {flowers}</span>}
        </span>
      </button>
    </li>
  );
});

/**
 * Accessible layer over the 3D wire: one real button per tag, moved every frame by the
 * stage to sit exactly over its tag. Keyboard focus drives the camera to that tag.
 */
export default function TagWire({ records, flowers, onOpen, sectionId }: Props) {
  const ref = useCallback((el: HTMLDivElement | null) => {
    overlay.el = el;
  }, []);
  return (
    <div ref={ref} className={styles.wireOverlay}>
      <ul aria-label="Chapas de los caídos">
        {records.map((r) => (
          <Anchor key={r.id} record={r} flowers={flowers[r.id] ?? 0} onOpen={onOpen} sectionId={sectionId} />
        ))}
      </ul>
    </div>
  );
}
