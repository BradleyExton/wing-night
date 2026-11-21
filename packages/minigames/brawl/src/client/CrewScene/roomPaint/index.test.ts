import assert from "node:assert/strict";
import test from "node:test";
import { BRAWL_CREW_BACK_ROOM, BRAWL_CREW_WORLD, type BrawlCrewBackRoom, type BrawlCrewBackRoomFrame, type BrawlCrewStaff } from "@wingnight/shared";

import { resolveGroundY } from "../Backdrop/layout/index.js";
import type { HenPaint } from "../HenSlot/index.js";
import {
  resolveRoomFigureDepth,
  resolveRoomFigures,
  resolveSleeperInCab,
  resolveSleeperPaint,
  resolveSleeperTucked,
  resolveStaffDrawTick,
  resolveStaffSignature,
  resolveStaffState
} from "./index.js";

const COUCH: BrawlCrewBackRoom = { couchX: 292, couchZ: 6, bills: 8, staffOut: 1, staffEveryTicks: 360 };

const room = (sleeper: Partial<BrawlCrewBackRoomFrame["sleeper"]> = {}, staff: BrawlCrewStaff[] = []): BrawlCrewBackRoomFrame => ({
  sleeper: { x: 292, z: 6, carrier: null, liftSinceTick: null, lifter: null, movedTick: null, isDragged: false, ...sleeper },
  staff,
  staffSent: staff.length,
  nextStaffTick: 0,
  billsLeft: 8,
  draggedBack: 0,
  tallies: []
});

const goose = (overrides: Partial<BrawlCrewStaff> = {}): BrawlCrewStaff => ({
  id: 0,
  kind: "staff",
  x: 200,
  z: 6,
  facing: 1,
  hasHim: false,
  grip: 1,
  grabSinceTick: null,
  koTick: null,
  ...overrides
});

const carrier: HenPaint = {
  x: 400,
  groundY: resolveGroundY(12),
  z: 12,
  facing: -1,
  pose: "walk",
  opacity: 1,
  state: "up",
  revive: 0,
  tagX: 404,
  tag: "Alex"
};

test("does lay him on the couch where the frame has him when nobody has moved him", () => {
  const paint = resolveSleeperPaint(room(), null, 100);

  assert.equal(paint.state, "couch");
  assert.equal(paint.x, 292);
  assert.equal(paint.groundY, resolveGroundY(6));
  assert.equal(paint.lift, 0);
  assert.equal(paint.ring, 0);
  assert.ok(paint.tagRise > 0, "his name sits over the heads of the dancers who are on him");
  assert.equal(resolveSleeperPaint({ ...room({ movedTick: 50 }), staffSent: 2 }, null, 100).tagRise, 0, "and back over him once they are up");
});

test("does close the ring round him as a hen stands over him, the way a revive's closes", () => {
  const half = resolveSleeperPaint(room({ liftSinceTick: 100, lifter: 0 }), null, 100 + BRAWL_CREW_WORLD.reviveTicks / 2);
  const over = resolveSleeperPaint(room({ liftSinceTick: 100, lifter: 0 }), null, 100 + BRAWL_CREW_WORLD.reviveTicks * 3);

  assert.equal(half.ring, 0.5);
  assert.equal(over.ring, 1);
});

test("does say whether he is on the floor or being dragged once the crew has moved him", () => {
  assert.equal(resolveSleeperPaint(room({ movedTick: 50 }), null, 100).state, "floor");
  assert.equal(resolveSleeperPaint(room({ movedTick: 50, isDragged: true }), null, 100).state, "dragged");
});

test("does draw him from his carrier's own paint, across her back and in front of her, when he is on it", () => {
  const paint = resolveSleeperPaint(room({ carrier: 0, movedTick: 50 }), carrier, 100);

  assert.equal(paint.state, "carried");
  assert.equal(paint.x, carrier.x);
  assert.equal(paint.groundY, carrier.groundY);
  assert.equal(paint.facing, -1);
  assert.ok(paint.lift > 0);
  assert.ok(paint.z > carrier.z, "drawn over her, not behind her");
  assert.equal(paint.tagX, carrier.tagX);
  assert.ok(paint.tagRise > 0, "his name sits over hers");

  // An ending that lifts her off the street takes him with her.
  assert.equal(resolveSleeperPaint(room({ carrier: 0 }), { ...carrier, lift: 20 }, 100).lift, paint.lift + 20);
});

test("does draw one of them walking while it runs, lunging while it has hold, and on its back once put down", () => {
  assert.equal(resolveStaffState(goose()), "approach");
  assert.equal(resolveStaffState(goose({ hasHim: true })), "attack");
  assert.equal(resolveStaffState(goose({ grabSinceTick: 40 })), "attack");
  assert.equal(resolveStaffState(goose({ hasHim: true, koTick: 60 })), "ko");
});

test("does draw both dancers on the couch, either side of him and just over him, until they have got up", () => {
  const waiting = resolveRoomFigures(room(), COUCH);

  assert.deepEqual(
    waiting.map((figure) => [figure.id, figure.kind, figure.state, figure.x]),
    [
      [0, "dancer", "couch", 292 - BRAWL_CREW_BACK_ROOM.dancerSpread],
      [1, "dancer", "couch", 292 + BRAWL_CREW_BACK_ROOM.dancerSpread]
    ]
  );
  assert.deepEqual(waiting.map((figure) => figure.facing), [1, -1], "each turned in to face him");
  assert.ok(waiting.every((figure) => resolveRoomFigureDepth(figure) > 6), "drawn over him: they are dancing on him");
  assert.deepEqual(resolveRoomFigures(room(), null), [], "a scene with no room to read draws nobody waiting");
});

test("does hand each dancer's slot on to her when she gets up, and draw the staff who come after as staff", () => {
  const up = [goose({ id: 0, kind: "dancer", x: 280 }), goose({ id: 1, kind: "dancer", x: 300, hasHim: true })];
  const out = resolveRoomFigures({ ...room({ movedTick: 1 }, up), staffSent: 2 }, COUCH);

  assert.deepEqual(
    out.map((figure) => [figure.id, figure.kind, figure.state]),
    [
      [0, "dancer", "approach"],
      [1, "dancer", "attack"]
    ]
  );
  assert.equal(resolveRoomFigureDepth(out[0] ?? { z: 0, state: "ko" }), 6, "on her own line once she is up");

  const later = resolveRoomFigures({ ...room({ movedTick: 1 }, [goose({ id: 2 })]), staffSent: 3 }, COUCH);

  assert.deepEqual(later.map((figure) => [figure.id, figure.kind]), [[2, "staff"]]);
});

test("does turn a running goose's walk frame over every eight ticks, and never redraw one that is pulling or a dancer", () => {
  assert.equal(resolveStaffDrawTick({ kind: "staff", state: "approach" }, 17), 16);
  assert.equal(resolveStaffDrawTick({ kind: "staff", state: "approach" }, 24), 24);
  assert.equal(resolveStaffDrawTick({ kind: "staff", state: "attack" }, 999), 0);
  assert.equal(resolveStaffDrawTick({ kind: "dancer", state: "approach" }, 999), 0);
});

test("does change the room's signature when a dancer gets up or one of them arrives, takes hold or turns a frame over, and not between", () => {
  const sent = (frame: BrawlCrewBackRoomFrame): BrawlCrewBackRoomFrame => ({ ...frame, staffSent: 2 + frame.staff.length });
  const running = sent(room({ movedTick: 1 }, [goose({ id: 2 })]));

  assert.equal(resolveStaffSignature(null, COUCH, 100), "");
  assert.notEqual(resolveStaffSignature(room(), COUCH, 100), "", "the dancers on the couch are drawn");
  assert.equal(resolveStaffSignature(room(), COUCH, 100), resolveStaffSignature(room(), COUCH, 500), "and are not redrawn while they dance");
  assert.notEqual(resolveStaffSignature(room(), COUCH, 100), resolveStaffSignature({ ...room(), staffSent: 2 }, COUCH, 100));
  assert.equal(resolveStaffSignature(running, COUCH, 16), resolveStaffSignature(running, COUCH, 23));
  assert.notEqual(resolveStaffSignature(running, COUCH, 16), resolveStaffSignature(running, COUCH, 24));
  assert.notEqual(resolveStaffSignature(running, COUCH, 16), resolveStaffSignature(sent(room({ movedTick: 1 }, [goose({ id: 2, hasHim: true })])), COUCH, 16));
  assert.notEqual(resolveStaffSignature(running, COUCH, 16), resolveStaffSignature(sent(room({ movedTick: 1 }, [goose({ id: 2 }), goose({ id: 3 })])), COUCH, 16));
});

test("does slide him off his carrier's back into the cab's seat, shut the door on him and take his name away with the cab", () => {
  const carried = resolveSleeperPaint(room({ carrier: 0, movedTick: 10 }), { x: 700, groundY: 80, z: 10, facing: 1, tagX: 700 } as HenPaint, 100);
  const seat = { x: 730, groundY: 66 };
  const before = resolveSleeperInCab(carried, { load: 0, away: 0 }, seat);
  const inside = resolveSleeperInCab(carried, { load: 1, away: 0 }, seat);
  const gone = resolveSleeperInCab(carried, { load: 1, away: 120 }, seat);

  assert.equal(before.x, 700);
  assert.equal(before.opacity, 1);
  assert.equal(inside.x, 730);
  assert.equal(inside.groundY, 66);
  assert.equal(inside.opacity, 0);
  assert.equal(gone.x, 850);
  assert.equal(gone.tagX, 850);
  assert.ok(gone.tagRise > carried.tagRise);
});

test("does hoist him between the staff from wherever he was and carry him back the way he came", () => {
  const floor = resolveSleeperPaint(room({ x: 500, movedTick: 10 }), null, 100);
  const hoisted = resolveSleeperTucked(floor, { dx: 0, hoist: 1 });
  const carriedBack = resolveSleeperTucked(floor, { dx: -90, hoist: 1 });

  assert.equal(resolveSleeperTucked(floor, { dx: 0, hoist: 0 }).lift, 0);
  assert.ok(hoisted.lift > 6);
  assert.equal(carriedBack.x, 410);
  assert.equal(carriedBack.tagX, 410);
});
