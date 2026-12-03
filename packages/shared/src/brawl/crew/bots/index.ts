import { isBrawlGoonGuarded } from "../../world/index.js";
import type {
  BrawlCrewBlock,
  BrawlCrewFrame,
  BrawlCrewGoon,
  BrawlCrewHen,
  BrawlCrewInput,
  BrawlCrewStaff,
  BrawlCrewWalk
} from "../types.js";
import { BRAWL_CREW_BACK_ROOM, BRAWL_CREW_WORLD } from "../world/index.js";

/**
 * Hens that play themselves: what the balance tests pin the street against, and what the dev
 * sandbox puts on a button so one person can see a full crew (docs/minigames/brawl-crew-spec.md
 * §0.8 step 7, §0.9). A bot reads the frame and says where its thumbs are; `resolveBrawlCrewBotInputs`
 * turns that into the inputs a pad would have sent — only what changed.
 */
export type BrawlCrewBotThumbs = { dir: BrawlCrewWalk; held: boolean };

export type BrawlCrewBot = (frame: BrawlCrewFrame, block: BrawlCrewBlock, slot: number) => BrawlCrewBotThumbs;

const WORLD = BRAWL_CREW_WORLD;

const STAND: BrawlCrewBotThumbs = { dir: 0, held: false };

/** The stick direction for a step along the street and a step across it. */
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

const resolveDir = (x: -1 | 0 | 1, z: -1 | 0 | 1): BrawlCrewWalk => DIR_BY_STEP[`${x},${z}`] ?? 0;

const signOf = (value: number): -1 | 0 | 1 => (value > 0 ? 1 : value < 0 ? -1 : 0);

/** The masher: holds right and holds the peck from the first tick, whatever happens. The floor. */
export const brawlCrewMasher: BrawlCrewBot = () => ({ dir: 1, held: true });

const isFightable = (goon: BrawlCrewGoon): boolean => {
  return goon.state !== "ko" && goon.state !== "gone" && goon.state !== "entering";
};

/** Her goon: the nearest one she can fight, one that is on her counted nearer than one that is not. */
const resolveNearest = (hen: BrawlCrewHen, goons: readonly BrawlCrewGoon[]): BrawlCrewGoon | null => {
  let best: BrawlCrewGoon | null = null;
  let bestScore = 0;

  for (const goon of goons) {
    if (!isFightable(goon)) {
      continue;
    }

    const score = Math.abs(goon.x - hen.x) + Math.abs(goon.z - hen.z) * 2 + (goon.target === hen.slot ? 0 : 20);

    if (best === null || score < bestScore) {
      best = goon;
      bestScore = score;
    }
  }

  return best;
};

/** The downed teammate this hen is the nearest up hen to, if there is one: hers to get up. */
const resolveFallen = (hen: BrawlCrewHen, hens: readonly BrawlCrewHen[]): BrawlCrewHen | null => {
  const distance = (from: BrawlCrewHen, to: BrawlCrewHen): number => Math.abs(from.x - to.x) + Math.abs(from.z - to.z);

  for (const fallen of hens) {
    if (fallen.state !== "down") {
      continue;
    }

    const isNearest = hens.every((other) => {
      return other.state !== "up" || other.slot === hen.slot || distance(other, fallen) > distance(hen, fallen) ||
        (distance(other, fallen) === distance(hen, fallen) && other.slot > hen.slot);
    });

    if (isNearest) {
      return fallen;
    }
  }

  return null;
};

/**
 * The brawler: a player who has learnt the game. She goes to the downed teammate nearest her and
 * stands over her; otherwise she gets onto her nearest goon's line, turns to face it, walks into
 * reach and pecks in time with her cooldown — holding off a helmet goose until its guard is up in
 * the honk. Between waves she walks on.
 */
export const brawlCrewBrawler: BrawlCrewBot = (frame, block, slot) => {
  const hen = frame.hens[slot];

  if (hen === undefined || hen.state === "down") {
    return STAND;
  }

  const fallen = resolveFallen(hen, frame.hens);

  if (fallen !== null) {
    const dx = fallen.x - hen.x;
    const dz = fallen.z - hen.z;
    const isOver = Math.abs(dx) <= WORLD.reviveReach - 2 && Math.abs(dz) <= WORLD.peckDepthBand - 2;

    return isOver ? STAND : { dir: resolveDir(Math.abs(dx) > WORLD.reviveReach - 4 ? signOf(dx) : 0, Math.abs(dz) > 2 ? signOf(dz) : 0), held: false };
  }

  const goon = resolveNearest(hen, frame.goons);

  if (goon === null) {
    const isWalkingOn = !frame.cameraLocked || frame.waveIndex >= block.waves.length;

    return isWalkingOn ? { dir: 1, held: false } : STAND;
  }

  const dx = goon.x - hen.x;
  const dz = goon.z - hen.z;
  const side: -1 | 1 = dx >= 0 ? 1 : -1;
  const reach = WORLD.henRadius + WORLD.peckReach + WORLD.goons[goon.kind].halfWidth - 3;
  const isInReach = Math.abs(dx) <= reach;
  const isOnLine = Math.abs(dz) <= WORLD.peckDepthBand - 2;

  if (!isInReach || !isOnLine) {
    return { dir: resolveDir(isInReach ? 0 : side, Math.abs(dz) > 2 ? signOf(dz) : 0), held: false };
  }

  if (hen.facing !== side) {
    return { dir: resolveDir(side, 0), held: false };
  }

  // She presses in time with the cooldown rather than leaving the thumb down: a fresh press opens
  // a peck a rest sooner than a held one repeats (`peckHoldRestTicks`).
  return { dir: 0, held: !isBrawlGoonGuarded(goon) && frame.tick >= hen.peckCooldownUntilTick };
};

/** How close one of the staff gets to a hen carrying him alone before she puts him down to deal with it. */
const RESCUER_ALONE_REACH = 40;
/** Where an escort walks: this far behind him, between him and the edge the staff come in from. */
const RESCUER_ESCORT_BEHIND = 12;

/**
 * Which of the staff is this hen's to see off, if any: each one standing, in the order they came
 * out, goes to the nearest up hen who is not carrying him and has none yet. A crew with nobody
 * free leaves them to the carrier herself (`resolveLoneThreat`).
 */
const resolveStaffFor = (hen: BrawlCrewHen, frame: BrawlCrewFrame, carrier: number | null): BrawlCrewStaff | null => {
  const taken = new Set<number>();

  for (const staff of frame.backRoom?.staff ?? []) {
    if (staff.koTick !== null) {
      continue;
    }

    let guard: BrawlCrewHen | null = null;
    let guardDistance = 0;

    for (const other of frame.hens) {
      if (other.state !== "up" || other.slot === carrier || taken.has(other.slot)) {
        continue;
      }

      const distance = Math.abs(other.x - staff.x) + Math.abs(other.z - staff.z) * 2;

      if (guard === null || distance < guardDistance) {
        guard = other;
        guardDistance = distance;
      }
    }

    if (guard === null) {
      return null;
    }

    if (guard.slot === hen.slot) {
      return staff;
    }

    taken.add(guard.slot);
  }

  return null;
};

/** Seeing one of the staff off: onto its line, turned to face it, into reach, and a peck in time with the cooldown. */
const peckStaff = (hen: BrawlCrewHen, staff: BrawlCrewStaff, tick: number): BrawlCrewBotThumbs => {
  const dx = staff.x - hen.x;
  const dz = staff.z - hen.z;
  const side: -1 | 1 = dx >= 0 ? 1 : -1;
  const isInReach = Math.abs(dx) <= WORLD.henRadius + WORLD.peckReach + BRAWL_CREW_BACK_ROOM.staffHalfWidth - 3;
  const isOnLine = Math.abs(dz) <= WORLD.peckDepthBand - 2;

  if (!isInReach || !isOnLine) {
    return { dir: resolveDir(isInReach ? 0 : side, Math.abs(dz) > 2 ? signOf(dz) : 0), held: false };
  }

  if (hen.facing !== side) {
    return { dir: resolveDir(side, 0), held: false };
  }

  return { dir: 0, held: tick >= hen.peckCooldownUntilTick };
};

/**
 * The rescuer: a crew that has learnt the back room. On a block of street she is the brawler. In
 * the back room, in this order: she gets a downed teammate up; she sees off the one of the staff
 * that is hers; while a wave is up she fights it (and, carrying him, puts him down first); with
 * the room quiet she lifts him if she is the nearest free hen to him, carries him toward the door
 * if he is on her back, and otherwise walks a few steps behind him, where the staff come from. A
 * hen carrying him with nobody free to guard her puts him down herself when one of them is close.
 */
export const brawlCrewRescuer: BrawlCrewBot = (frame, block, slot) => {
  const room = frame.backRoom;
  const hen = frame.hens[slot];

  if (room === null || hen === undefined || hen.state !== "up") {
    return brawlCrewBrawler(frame, block, slot);
  }

  const { sleeper } = room;
  const isCarrier = sleeper.carrier === slot;
  const PUT_DOWN: BrawlCrewBotThumbs = { dir: 0, held: true };
  const isAlone = !frame.hens.some((other) => other.state === "up" && other.slot !== slot);

  if (resolveFallen(hen, frame.hens) !== null && (!isCarrier || isAlone)) {
    return isCarrier ? PUT_DOWN : brawlCrewBrawler(frame, block, slot);
  }

  const mine = resolveStaffFor(hen, frame, sleeper.carrier);

  if (mine !== null) {
    return peckStaff(hen, mine, frame.tick);
  }

  if (isCarrier && isAlone && room.staff.some((one) => one.koTick === null && Math.abs(one.x - hen.x) < RESCUER_ALONE_REACH)) {
    return PUT_DOWN;
  }

  if (frame.cameraLocked && frame.goons.some(isFightable)) {
    return isCarrier ? PUT_DOWN : brawlCrewBrawler(frame, block, slot);
  }

  if (isCarrier) {
    return { dir: 1, held: false };
  }

  const distanceTo = (other: BrawlCrewHen): number => Math.abs(other.x - sleeper.x) + Math.abs(other.z - sleeper.z);
  const isLifter =
    sleeper.carrier === null &&
    frame.hens.every((other) => {
      return other.state !== "up" || other.slot === slot || distanceTo(other) > distanceTo(hen) ||
        (distanceTo(other) === distanceTo(hen) && other.slot > slot);
    });
  const dz = sleeper.z - hen.z;

  if (isLifter) {
    const dx = sleeper.x - hen.x;
    const isOver = Math.abs(dx) <= WORLD.reviveReach - 2 && Math.abs(dz) <= WORLD.peckDepthBand - 2;

    return isOver ? STAND : { dir: resolveDir(Math.abs(dx) > WORLD.reviveReach - 4 ? signOf(dx) : 0, Math.abs(dz) > 2 ? signOf(dz) : 0), held: false };
  }

  const behind = sleeper.x - RESCUER_ESCORT_BEHIND - hen.x;

  return { dir: resolveDir(Math.abs(behind) > 6 ? signOf(behind) : 0, Math.abs(dz) > WORLD.peckDepthBand - 2 ? signOf(dz) : 0), held: false };
};

/**
 * What the crew's pads would send this tick for these bots: a walk where a bot's stick is not
 * where the frame has it, a peck where its thumb is not. One bot per slot; a slot with no bot
 * sends nothing.
 */
export const resolveBrawlCrewBotInputs = (
  frame: BrawlCrewFrame,
  block: BrawlCrewBlock,
  bots: readonly (BrawlCrewBot | null)[]
): BrawlCrewInput[] => {
  const inputs: BrawlCrewInput[] = [];

  frame.hens.forEach((hen) => {
    const bot = bots[hen.slot];

    if (bot === null || bot === undefined) {
      return;
    }

    const thumbs = bot(frame, block, hen.slot);

    if (thumbs.dir !== hen.walk) {
      inputs.push({ tick: frame.tick, hen: hen.slot, kind: "walk", dir: thumbs.dir });
    }

    if (thumbs.held !== hen.peckHeld) {
      inputs.push({ tick: frame.tick, hen: hen.slot, kind: "peck", held: thumbs.held });
    }
  });

  return inputs;
};
