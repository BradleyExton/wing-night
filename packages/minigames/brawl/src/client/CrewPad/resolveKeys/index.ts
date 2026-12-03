import type { BrawlCrewWalk } from "@wingnight/shared";

/**
 * The pad on a keyboard, for a laptop: the dev sandbox and the teaser played at a desk. W A S D or
 * the arrows are the stick; Space, Enter or X is the peck. A keyboard is eight-way by nature, so
 * it says exactly what the stick says.
 */
export type PadKey = "left" | "right" | "up" | "down" | "peck";

const PAD_KEYS: Record<string, PadKey> = {
  KeyA: "left",
  ArrowLeft: "left",
  KeyD: "right",
  ArrowRight: "right",
  KeyW: "up",
  ArrowUp: "up",
  KeyS: "down",
  ArrowDown: "down",
  Space: "peck",
  Enter: "peck",
  KeyX: "peck"
};

/** The pad key a physical key is (`KeyboardEvent.code`), or null for a key the pad does not use. */
export const resolvePadKey = (code: string): PadKey | null => PAD_KEYS[code] ?? null;

// The stick's eight directions, clockwise from east, by the step along the street and across it.
const DIR_BY_STEP: Record<string, BrawlCrewWalk> = {
  "0,0": 0,
  "1,0": 1,
  "1,1": 2,
  "0,1": 3,
  "-1,1": 4,
  "-1,0": 5,
  "-1,-1": 6,
  "0,-1": 7,
  "1,-1": 8
};

/** Where the stick is for the keys held down. Opposite keys cancel, as two thumbs would. */
export const resolveKeysDir = (held: ReadonlySet<PadKey>): BrawlCrewWalk => {
  const x = (held.has("right") ? 1 : 0) - (held.has("left") ? 1 : 0);
  const z = (held.has("down") ? 1 : 0) - (held.has("up") ? 1 : 0);

  return DIR_BY_STEP[`${x},${z}`] ?? 0;
};
