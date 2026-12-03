import { BRAWL_CREW_WORLD, type BrawlCrewBlock } from "@wingnight/shared";

/**
 * Where the rooms of Crossover's stand along the block (docs/minigames/brawl-crew-spec.md §5): a
 * room is a window the camera already locks to, so the walls are read off the block's own waves
 * and nothing here is a number the sim does not have. Left to right: the front lot and the doors,
 * the floor (wave 0), the back room behind its curtain (wave 1), the rear door (wave 2), then
 * outside again — the covered patio and the rear lot, where the cab waits across the way-out line.
 */
export type BackRoomPlan = {
  /** The front doors: outside to the left of here, the floor to the right. */
  doorX: number;
  /** The bead curtain into the back room. */
  curtainX: number;
  /** The doorway through to the rear. */
  rearX: number;
  /** The steel door in the back wall: outside again past it. */
  backDoorX: number;
  /** Where the patio's roof ends and the rear lot begins. */
  patioEndX: number;
  /** The couch he is found on, or null on a block that somehow has no room. */
  couchX: number | null;
  /** The cab's tail: it stands across the way-out line, its back door on it. */
  cabX: number;
};

/** How far into the first window the front doors are: the crew starts outside them, under the pole sign. */
const DOOR_LEAD = 60;
const PATIO_LENGTH = 104;
/** How far short of the way-out line the cab's tail is: far enough that the whole cab is in the last window. */
const CAB_BEFORE_EXIT = 6;

export const resolveBackRoomPlan = (block: Pick<BrawlCrewBlock, "waves" | "length" | "exitX" | "backRoom">): BackRoomPlan => {
  const backDoorX = block.length - BRAWL_CREW_WORLD.width;

  return {
    doorX: (block.waves[0]?.lockX ?? 0) + DOOR_LEAD,
    curtainX: block.waves[1]?.lockX ?? BRAWL_CREW_WORLD.width,
    rearX: block.waves[2]?.lockX ?? BRAWL_CREW_WORLD.width * 2,
    backDoorX,
    patioEndX: backDoorX + PATIO_LENGTH,
    couchX: block.backRoom?.couchX ?? null,
    cabX: block.exitX - CAB_BEFORE_EXIT
  };
};

/**
 * The room's own lines down the window. The far wall meets the floor a little above the band's
 * back, so the band has a strip of floor behind it; the ceiling is drawn well above the window's
 * top, because the wall's wide arena gives up picture from the top and must never show sky indoors.
 */
export const ROOM_LINES = {
  ceilingTop: -60,
  /** Where the tube lights hang: low enough to survive the wall's crop. */
  tubeY: 20,
  wallBase: 66,
  /** Outside, the lot's tarmac starts here: the same line the building's front stands on. */
  lotTop: 62
} as const;

/** The line the cab stands on: just behind the band, like every other piece of the lot. */
export const CAB_BASE_Y = ROOM_LINES.lotTop + 4;

/** How far along the cab its back seat is, from its tail. */
const CAB_SEAT_ALONG = 12;

/** Where the cab's back seat is drawn: where the clear's ending puts him (`resolveSleeperInCab`). */
export const resolveCabSeat = (block: Pick<BrawlCrewBlock, "waves" | "length" | "exitX" | "backRoom">): { x: number; groundY: number } => ({
  x: resolveBackRoomPlan(block).cabX + CAB_SEAT_ALONG,
  groundY: CAB_BASE_Y
});
