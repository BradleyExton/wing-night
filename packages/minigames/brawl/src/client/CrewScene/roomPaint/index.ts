import {
  BRAWL_CREW_WORLD,
  resolveBrawlCrewDancerSpots,
  resolveBrawlCrewDancersWaiting,
  type BrawlCrewBackRoom,
  type BrawlCrewBackRoomFrame,
  type BrawlCrewStaff,
  type BrawlCrewStaffKind
} from "@wingnight/shared";

import { resolveGroundY } from "../Backdrop/layout/index.js";
import { GOON_WALK_FRAME_TICKS } from "../Goons/index.js";
import type { HenPaint } from "../HenSlot/index.js";

/**
 * The back room's figures as the scene paints them (docs/minigames/brawl-crew-spec.md §5): the
 * sleeper, wherever the frame has him, the dancers on the couch with him, and whoever comes for him. Pure: a frame in, what to
 * write onto the DOM out.
 */

/** How high across a carrier's back he rides, and how far in front of her he is drawn. */
const CARRY_LIFT = 8;
const CARRY_DEPTH = 2;
/** How far his name is nudged up when it has to sit over his carrier's. */
const CARRY_TAG_RISE = 4.5;
/** And when the dancers are on the couch with him: over their heads, not behind them. */
const COUCH_TAG_RISE = 8;

export type SleeperState = "couch" | "floor" | "dragged" | "carried";

export type SleeperPaint = {
  x: number;
  groundY: number;
  /** His place in the draw order: his own line, or just in front of the hen carrying him. */
  z: number;
  facing: -1 | 1;
  /** World units up off the floor: nought lying down, across a hen's back otherwise. */
  lift: number;
  opacity: number;
  state: SleeperState;
  /** Nought to one: how far round him the lift's ring has closed. */
  ring: number;
  tagX: number;
  /** How far above its usual place his name sits. */
  tagRise: number;
};

/**
 * Where he is drawn. On a hen's back he is drawn from HER paint, not the frame's own numbers, so
 * an ending that walks her off the street takes him with her. On the floor he lies where the sim
 * has him, with the ring closing round him while somebody stands over him.
 */
export const resolveSleeperPaint = (room: BrawlCrewBackRoomFrame, carrier: HenPaint | null, tick: number): SleeperPaint => {
  const { sleeper } = room;

  if (carrier !== null) {
    return {
      x: carrier.x,
      groundY: carrier.groundY,
      z: carrier.z + CARRY_DEPTH,
      facing: carrier.facing,
      lift: CARRY_LIFT + (carrier.lift ?? 0),
      opacity: 1,
      state: "carried",
      ring: 0,
      tagX: carrier.tagX,
      tagRise: CARRY_TAG_RISE
    };
  }

  const since = sleeper.liftSinceTick;

  return {
    x: sleeper.x,
    groundY: resolveGroundY(sleeper.z),
    z: sleeper.z,
    facing: 1,
    lift: 0,
    opacity: 1,
    state: sleeper.isDragged ? "dragged" : sleeper.movedTick === null ? "couch" : "floor",
    ring: since === null ? 0 : Math.min(1, Math.max(0, (tick - since) / BRAWL_CREW_WORLD.reviveTicks)),
    tagX: sleeper.x,
    tagRise: sleeper.movedTick === null && resolveBrawlCrewDancersWaiting(room) > 0 ? COUCH_TAG_RISE : 0
  };
};

/** What one of them is doing, as a screen draws it. `couch` is a dancer who has not got up yet. */
export type RoomFigureState = "couch" | "approach" | "attack" | "ko";

/** One of the figures out for him — or, for a dancer, still on the couch with him. */
export type RoomFigure = {
  id: number;
  kind: BrawlCrewStaffKind;
  x: number;
  z: number;
  facing: -1 | 1;
  state: RoomFigureState;
};

/** A dancer on the couch is drawn just in front of him: she is dancing on him. */
const COUCH_DEPTH = 0.5;

/**
 * One of them by what it is doing: running for him, with hold of him (or of the hen carrying
 * him), or on its back once it is put down. The goose is drawn by the street's own goose in these
 * states; a dancer is the cast's hen, walking, pecking and out cold.
 */
export const resolveStaffState = (staff: Pick<BrawlCrewStaff, "koTick" | "hasHim" | "grabSinceTick">): Exclude<RoomFigureState, "couch"> => {
  if (staff.koTick !== null) {
    return "ko";
  }

  return staff.hasHim || staff.grabSinceTick !== null ? "attack" : "approach";
};

/**
 * Everyone the room draws besides him: the dancers who are still on the couch (where the sim will
 * get them up from, `resolveBrawlCrewDancerSpots`, under the ids they will have when it does, so
 * one slot dances and then runs), and whoever is out. `furniture` is the block's room; without it
 * nobody is drawn waiting.
 */
export const resolveRoomFigures = (room: BrawlCrewBackRoomFrame, furniture: BrawlCrewBackRoom | null): RoomFigure[] => {
  const waiting =
    furniture === null
      ? []
      : resolveBrawlCrewDancerSpots(furniture)
          .slice(room.staffSent)
          .map((spot, index): RoomFigure => ({ id: room.staffSent + index, kind: "dancer", x: spot.x, z: spot.z, facing: spot.facing, state: "couch" }));

  return [
    ...waiting,
    ...room.staff.map((staff): RoomFigure => ({ id: staff.id, kind: staff.kind, x: staff.x, z: staff.z, facing: staff.facing, state: resolveStaffState(staff) }))
  ];
};

/** Where one of them sits in the draw order: on its own line, or just over him while it is on the couch. */
export const resolveRoomFigureDepth = (figure: Pick<RoomFigure, "z" | "state">): number => {
  return figure.state === "couch" ? figure.z + COUCH_DEPTH : figure.z;
};

/**
 * The tick one of them is drawn at. A goose's walk turns a frame over every eight ticks and
 * nothing else about it changes; a dancer's poses move by themselves, so she is never redrawn.
 */
export const resolveStaffDrawTick = (figure: Pick<RoomFigure, "kind" | "state">, tick: number): number => {
  return figure.kind === "dancer" || figure.state !== "approach" ? 0 : Math.floor(tick / GOON_WALK_FRAME_TICKS) * GOON_WALK_FRAME_TICKS;
};

/** Who is drawn and how, as one string: the figure layer re-renders when it changes. */
export const resolveStaffSignature = (room: BrawlCrewBackRoomFrame | null, furniture: BrawlCrewBackRoom | null, tick: number): string => {
  if (room === null) {
    return "";
  }

  return resolveRoomFigures(room, furniture)
    .map((figure) => `${figure.id}:${figure.kind}:${figure.state}:${resolveStaffDrawTick(figure, tick)}`)
    .join(",");
};

/** How high in the cab's back seat he rides, and how far over its roof sign his name does. */
const CAB_SEAT_LIFT = 7;
const CAB_TAG_RISE = 5;
/** How high between two of the staff he is carried back. */
const TUCK_LIFT = 9;

const mix = (from: number, to: number, share: number): number => from + (to - from) * share;

/**
 * Him at a moment of the back room's clear (`resolveCabBeat`): slid from wherever his carrier's
 * own beat has him to the cab's back seat, gone behind its door once he is in, and from then on
 * wherever the cab is — his name rides on over its roof as it pulls away. `seat` is where the
 * seat is drawn: its place along the street and the line the cab stands on.
 */
export const resolveSleeperInCab = (paint: SleeperPaint, beat: { load: number; away: number }, seat: { x: number; groundY: number }): SleeperPaint => ({
  ...paint,
  x: mix(paint.x, seat.x, beat.load) + beat.away,
  groundY: mix(paint.groundY, seat.groundY, beat.load),
  lift: mix(paint.lift, CAB_SEAT_LIFT, beat.load),
  opacity: Math.round((1 - beat.load * beat.load) * 100) / 100,
  ring: 0,
  tagX: mix(paint.tagX, seat.x, beat.load) + beat.away,
  tagRise: mix(paint.tagRise, CAB_TAG_RISE, beat.load)
});

/**
 * Him at a moment of the back room's bell (`resolveTuckBeat`): hoisted from wherever he was —
 * the floor, or the back of the hen who had him — up between two of the staff, and carried back
 * the way he came.
 */
export const resolveSleeperTucked = (paint: SleeperPaint, beat: { dx: number; hoist: number }): SleeperPaint => ({
  ...paint,
  x: paint.x + beat.dx,
  lift: mix(paint.lift, TUCK_LIFT, beat.hoist),
  ring: 0,
  tagX: paint.tagX + beat.dx
});
