/**
 * Bridge between the DOM and the WebGL stage, outside React state so that hovering,
 * focusing or scrolling never re-renders components.
 */

/** Accessible hit area of each tag (a DOM button), by record id. The stage moves it over the 3D tag. */
export const tagAnchors = new Map<string, HTMLElement>();

/** Fixed layer holding the anchors; the stage shows it only while the wire scene is on screen. */
export const overlay: { el: HTMLElement | null } = { el: null };

/** Pending angular pushes (rad/s) from pointer or focus, consumed by the stage each frame. */
export const tagImpulses = new Map<string, number>();

export function pushTag(id: string, velocity: number) {
  const v = (tagImpulses.get(id) ?? 0) + velocity;
  tagImpulses.set(id, Math.max(-0.9, Math.min(0.9, v))); // a nudge, never a spin
}

/** What the camera should look at: the focused (keyboard) or selected (open panel) tag. */
export const stageFocus: { focused: string | null; selected: string | null } = { focused: null, selected: null };

/** Flowers being laid right now: the stage drops a 3D lily for each, then plants it. */
export const offerings: string[] = [];

/** Flowers already counted but still falling, so the planted ones don't appear twice. */
export const fallingFlowers = new Map<string, number>();

/** Call before updating the flower count. */
export function offerFlower(id: string) {
  offerings.push(id);
  fallingFlowers.set(id, (fallingFlowers.get(id) ?? 0) + 1);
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
