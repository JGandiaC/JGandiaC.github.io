/**
 * Bridge between the DOM tag grid and the WebGL stage, outside React state so that
 * hovering or scrolling never re-renders components.
 */

/** Hit area of each tag in the DOM (button), by record id. The stage draws the 3D tag over it. */
export const tagAnchors = new Map<string, HTMLElement>();

/** Pending angular pushes (rad/s) from pointer or focus, consumed by the stage each frame. */
export const tagImpulses = new Map<string, number>();

export function pushTag(id: string, velocity: number) {
  tagImpulses.set(id, (tagImpulses.get(id) ?? 0) + velocity);
}

/* Whether the 3D stage is running; the grid falls back to SVG tags until it is. */
let ready = false;
const listeners = new Set<() => void>();

export const stageReady = {
  get: () => ready,
  set(value: boolean) {
    if (ready === value) return;
    ready = value;
    listeners.forEach((l) => l());
  },
  subscribe(listener: () => void) {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },
};
