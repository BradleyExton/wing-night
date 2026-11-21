import assert from "node:assert/strict";
import test from "node:test";

import {
  brawlCrewBrawler,
  brawlCrewMasher,
  brawlCrewRescuer,
  resolveBrawlCrewBotInputs,
  type BrawlCrewBot
} from "../bots/index.js";
import { advanceBrawlCrew, createBrawlCrewStart, stepBrawlCrew } from "../simulate/index.js";
import type {
  BrawlCrewBackRoomFrame,
  BrawlCrewBlock,
  BrawlCrewEventKind,
  BrawlCrewFinaleKind,
  BrawlCrewFrame,
  BrawlCrewGoon,
  BrawlCrewHen,
  BrawlCrewInput,
  BrawlCrewStaff
} from "../types.js";
import { BRAWL_CREW_BACK_ROOM, BRAWL_CREW_WORLD, resolveBrawlCrewBlock, resolveBrawlCrewCourseTotal } from "../world/index.js";
import { resolveBrawlCrewBillShare, resolveBrawlCrewBills, resolveBrawlCrewDancerSpots, resolveBrawlCrewDancersWaiting } from "./index.js";

const WORLD = BRAWL_CREW_WORLD;
const ROOM = BRAWL_CREW_BACK_ROOM;
const SEED = 20261001;
const COUCH_X = 80;

// A hand-built room with no wave to fight: two windows, him a little way along the first, and a
// way-out line. A test about one rule should not have to win a fight to reach it.
const handRoom = (crew: number, staffOut = 1): BrawlCrewBlock => ({
  index: 0,
  crew,
  length: WORLD.width * 2,
  waves: [{ index: 0, lockX: 0, spawns: [] }],
  exitX: WORLD.width * 2 - WORLD.henMargin * 3,
  spawns: [],
  hazard: null,
  standingCap: WORLD.standingBase + crew,
  bossHp: WORLD.goons.boss.hp,
  clockTicks: ROOM.clockTicks,
  backRoom: { couchX: COUCH_X, couchZ: 16, bills: ROOM.bills, staffOut, staffEveryTicks: ROOM.staffEveryTicks },
  total: WORLD.cleanWaveBonus * crew + WORLD.heartsMax * WORLD.heartWorth * crew + ROOM.bills * ROOM.billWorth * crew
});

const roomOf = (frame: BrawlCrewFrame): BrawlCrewBackRoomFrame => {
  assert.ok(frame.backRoom !== null, "the frame has no back room");

  return frame.backRoom;
};

const henOf = (frame: BrawlCrewFrame, slot = 0): BrawlCrewHen => {
  const hen = frame.hens[slot];

  assert.ok(hen !== undefined, `no hen in slot ${slot}`);

  return hen;
};

const withHen = (frame: BrawlCrewFrame, slot: number, patch: Partial<BrawlCrewHen>): BrawlCrewFrame => ({
  ...frame,
  hens: frame.hens.map((hen) => (hen.slot === slot ? { ...hen, ...patch } : hen))
});

const withRoom = (frame: BrawlCrewFrame, patch: Partial<BrawlCrewBackRoomFrame>): BrawlCrewFrame => ({
  ...frame,
  backRoom: { ...roomOf(frame), ...patch }
});

const run = (frame: BrawlCrewFrame, block: BrawlCrewBlock, inputs: BrawlCrewInput[], ticks: number): BrawlCrewFrame => {
  return advanceBrawlCrew(frame, block, inputs, frame.tick + ticks);
};

const hasEvent = (frame: BrawlCrewFrame, kind: BrawlCrewEventKind): boolean => frame.events.some((event) => event.kind === kind);

/** The room with slot 0 standing beside the couch, thumbs off, and nobody sent for him yet. */
const besideHim = (block: BrawlCrewBlock): BrawlCrewFrame => {
  return withHen(createBrawlCrewStart(block), 0, { x: COUCH_X - 4, z: 16 });
};

/** The room with him already on slot 0's back, and the staff's clock pushed out of the test's way. */
const carrying = (block: BrawlCrewBlock): BrawlCrewFrame => {
  const lifted = run(besideHim(block), block, [], WORLD.reviveTicks + 1);

  assert.equal(roomOf(lifted).sleeper.carrier, 0);

  return withRoom(lifted, { nextStaffTick: 100_000 });
};

const placeStaff = (patch: Partial<BrawlCrewStaff> & { x: number; z: number }): BrawlCrewStaff => ({
  id: 0,
  kind: "staff",
  facing: 1,
  hasHim: false,
  grip: ROOM.staffGrip,
  grabSinceTick: null,
  koTick: null,
  ...patch
});

/** One press and release of PECK from slot 0, then long enough for the beak to have been and gone. */
const peckOnce = (frame: BrawlCrewFrame, block: BrawlCrewBlock): BrawlCrewFrame => {
  return run(
    frame,
    block,
    [
      { tick: frame.tick, hen: 0, kind: "peck", held: true },
      { tick: frame.tick + 1, hen: 0, kind: "peck", held: false }
    ],
    24
  );
};

test("does furnish only the course's last block as the back room when the course asks for it", () => {
  const course = { seed: SEED, blocks: 3, crew: 3 };
  const beach = resolveBrawlCrewBlock({ ...course, block: 2 });
  const room = resolveBrawlCrewBlock({ ...course, block: 2, finale: "backRoom" });

  assert.equal(beach.backRoom, null);
  assert.equal(beach.clockTicks, WORLD.blockTicks);
  assert.deepEqual(resolveBrawlCrewBlock({ ...course, block: 2, finale: "beach" }), beach);
  assert.deepEqual(resolveBrawlCrewBlock({ ...course, block: 1, finale: "backRoom" }), resolveBrawlCrewBlock({ ...course, block: 1 }));

  assert.equal(room.clockTicks, 120 * 60);
  assert.deepEqual(room.waves, beach.waves, "the same three waves, the bouncer last");
  assert.deepEqual(room.hazard, { kind: "pool", x: 150, width: WORLD.hazardWidth }, "the pool tables stand where the floor has them");
  assert.equal(beach.hazard?.kind, "plinth");
  assert.deepEqual(room.backRoom, { couchX: WORLD.width + 100, couchZ: 6, bills: 8, staffOut: 2, staffEveryTicks: 180 });
  assert.equal(room.total, beach.total + 8 * 3, "the wallet is in the block's total, a bill a hen");
  assert.equal(
    resolveBrawlCrewCourseTotal({ ...course, finale: "backRoom" }),
    resolveBrawlCrewCourseTotal(course) + 8 * 3
  );
});

test("does give the back room the boss block's three waves when the course is a single block", () => {
  const room = resolveBrawlCrewBlock({ seed: SEED, blocks: 1, block: 0, crew: 2, finale: "backRoom" });

  assert.equal(room.waves.length, 3);
  assert.equal(room.spawns.filter((spawn) => spawn.kind === "boss").length, 1);
  assert.ok(room.backRoom !== null && room.backRoom.couchX > WORLD.width && room.backRoom.couchX < WORLD.width * 2);
});

test("does send one of the staff out at once for every two hens and share the gap between them", () => {
  const out = [1, 2, 3, 4, 5].map((crew) => resolveBrawlCrewBlock({ seed: SEED, blocks: 3, block: 2, crew, finale: "backRoom" }).backRoom);

  assert.deepEqual(out.map((room) => room?.staffOut), [1, 1, 2, 2, 3]);
  assert.deepEqual(out.map((room) => room?.staffEveryTicks), [360, 360, 180, 180, 120]);
});

test("does keep the whole wallet through the first song and lose a bill at the end of each after it", () => {
  const room = handRoom(1).backRoom;

  assert.ok(room !== null);
  assert.equal(resolveBrawlCrewBills(room, 120 * 60, 0), 8);
  assert.equal(resolveBrawlCrewBills(room, 120 * 60, 50 * 60 - 1), 8);
  assert.equal(resolveBrawlCrewBills(room, 120 * 60, 50 * 60), 7);
  assert.equal(resolveBrawlCrewBills(room, 120 * 60, 119 * 60), 1);
  assert.equal(resolveBrawlCrewBills(room, 120 * 60, 120 * 60), 0);
});

test("does burn the next bill down through its own song, the first through the whole of the long one", () => {
  const room = handRoom(1).backRoom;

  assert.ok(room !== null);
  assert.equal(resolveBrawlCrewBillShare(room, 120 * 60, 0), 1);
  assert.equal(resolveBrawlCrewBillShare(room, 120 * 60, 25 * 60), 0.5);
  assert.equal(resolveBrawlCrewBillShare(room, 120 * 60, 50 * 60), 1);
  assert.equal(resolveBrawlCrewBillShare(room, 120 * 60, 55 * 60), 0.5);
  assert.equal(resolveBrawlCrewBillShare(room, 120 * 60, 120 * 60), 0);
});

test("does say a bill has gone on the tick the song ends", () => {
  const block = handRoom(1);
  const before = run({ ...createBrawlCrewStart(block), tick: 50 * 60 - 2 }, block, [], 1);
  const after = stepBrawlCrew(before, block, []);

  assert.equal(roomOf(before).billsLeft, 8);
  assert.equal(roomOf(after).billsLeft, 7);
  assert.deepEqual(after.events.filter((event) => event.kind === "bill"), [{ tick: 50 * 60, kind: "bill" }]);
});

test("does put him on her back when a hen has stood over him for a second and a half", () => {
  const block = handRoom(1);
  const almost = run(besideHim(block), block, [], WORLD.reviveTicks);

  assert.equal(roomOf(almost).sleeper.carrier, null);
  assert.equal(roomOf(almost).sleeper.lifter, 0, "the ring is closing round him, and it is hers");

  const lifted = stepBrawlCrew(almost, block, []);

  assert.equal(roomOf(lifted).sleeper.carrier, 0);
  assert.equal(roomOf(lifted).sleeper.movedTick, lifted.tick);
  assert.equal(roomOf(lifted).tallies[0]?.lifts, 1);
  assert.ok(hasEvent(lifted, "lift"));
});

test("does start the count again when the hen standing over him walks off and comes back", () => {
  const block = handRoom(1);
  const half = run(besideHim(block), block, [], 60);
  const left = run(half, block, [{ tick: half.tick, hen: 0, kind: "walk", dir: 5 }], 20);

  assert.equal(roomOf(left).sleeper.liftSinceTick, null);

  const back = run(withHen(left, 0, { x: COUCH_X - 4, walk: 0 }), block, [], 60);

  assert.equal(roomOf(back).sleeper.carrier, null, "sixty and sixty are not ninety");
});

test("does not lift him when the hen beside him is pecking, walking or too far across the band", () => {
  const block = handRoom(1);
  const start = besideHim(block);
  const pecking = run(start, block, [{ tick: 0, hen: 0, kind: "peck", held: true }], WORLD.reviveTicks + 10);
  const far = run(withHen(start, 0, { z: 16 + WORLD.peckDepthBand + 1 }), block, [], WORLD.reviveTicks + 10);

  assert.equal(roomOf(pecking).sleeper.carrier, null);
  assert.equal(roomOf(far).sleeper.carrier, null);
});

test("does walk a hen carrying him at 60% of her speed and take him where she goes", () => {
  const block = handRoom(1);
  const lifted = carrying(block);
  const from = henOf(lifted).x;
  const walked = run(lifted, block, [{ tick: lifted.tick, hen: 0, kind: "walk", dir: 1 }], 20);

  assert.ok(Math.abs(henOf(walked).x - from - 20 * WORLD.henWalkSpeed * ROOM.carryShare) < 1e-9);
  assert.equal(roomOf(walked).sleeper.x, henOf(walked).x);
  assert.equal(roomOf(walked).sleeper.z, henOf(walked).z);
  assert.ok(Math.abs((roomOf(walked).tallies[0]?.carried ?? 0) - (henOf(walked).x - from)) < 1e-9);
});

test("does put him down and peck when the hen carrying him presses peck", () => {
  const block = handRoom(1);
  const lifted = carrying(block);
  const pressed = stepBrawlCrew(lifted, block, [{ tick: lifted.tick, hen: 0, kind: "peck", held: true }]);

  assert.equal(roomOf(pressed).sleeper.carrier, null);
  assert.equal(roomOf(pressed).tallies[0]?.drops, 1);
  assert.ok(hasEvent(pressed, "putDown"));
  assert.ok(henOf(pressed).peckUntilTick > pressed.tick, "and the press still pecks");
});

test("does drop him where he was when the hen carrying him is hit", () => {
  const block = handRoom(2);
  const lifted = carrying(block);
  const hen = henOf(lifted);
  const lunge: BrawlCrewGoon = {
    spawnIndex: 0,
    kind: "goose",
    x: hen.x - 2,
    z: hen.z,
    y: 0,
    vx: 0,
    vy: 0,
    facing: 1,
    hp: 1,
    state: "attack",
    stateUntilTick: lifted.tick + 10,
    koTick: null,
    target: 0
  };
  const hit = stepBrawlCrew({ ...lifted, goons: [lunge] }, block, []);

  assert.ok(hasEvent(hit, "hit"));
  assert.equal(roomOf(hit).sleeper.carrier, null);
  assert.equal(roomOf(hit).sleeper.x, hen.x, "he stays where she stood, not where she was knocked to");
  assert.notEqual(henOf(hit).x, hen.x);
  assert.equal(roomOf(hit).tallies[0]?.drops, 1);
});

test("does drop him when the hen carrying him sits out", () => {
  const block = handRoom(1);
  const lifted = carrying(block);
  const sat = run(lifted, block, [], WORLD.awayTicks + 1);

  assert.equal(henOf(sat).state, "away");
  assert.equal(roomOf(sat).sleeper.carrier, null);
});

test("does leave the dancers on the couch until the crew has lifted him, and for the first two seconds after", () => {
  const block = handRoom(1);
  const waited = run(createBrawlCrewStart(block), block, [], 20 * 60);

  assert.equal(roomOf(waited).staffSent, 0);
  assert.equal(resolveBrawlCrewDancersWaiting(roomOf(waited)), ROOM.dancers);

  const lifted = run(besideHim(block), block, [], WORLD.reviveTicks + 1);
  const before = run(lifted, block, [], ROOM.staffFirstTicks - 1);
  const after = stepBrawlCrew(before, block, []);

  assert.equal(roomOf(before).staffSent, 0);
  assert.equal(roomOf(after).staffSent, ROOM.dancers);
  assert.equal(resolveBrawlCrewDancersWaiting(roomOf(after)), 0);
});

test("does get both dancers up off the couch together, from either side of where he lay, whatever the room allows out", () => {
  const block = handRoom(1);
  const lifted = run(besideHim(block), block, [], WORLD.reviveTicks + 1);
  const up = run(lifted, block, [], ROOM.staffFirstTicks);
  const dancers = roomOf(up).staff;
  const spots = resolveBrawlCrewDancerSpots(block.backRoom ?? { couchX: 0, couchZ: 0, bills: 0, staffOut: 0, staffEveryTicks: 0 });

  assert.equal(block.backRoom?.staffOut, 1, "a room that lets one of the staff out at a time");
  assert.equal(dancers.length, 2);
  assert.deepEqual(dancers.map((one) => one.kind), ["dancer", "dancer"]);
  assert.deepEqual(spots.map((spot) => spot.x), [COUCH_X - ROOM.dancerSpread, COUCH_X + ROOM.dancerSpread]);
  assert.ok(spots.every((spot) => spot.z === 16), "on his line");
  // They got up this tick and have taken one step each toward the hen who has him.
  dancers.forEach((one, index) => assert.ok(Math.abs(one.x - (spots[index]?.x ?? 0)) <= ROOM.staffSpeed, `dancer ${index} got up where she was dancing`));
});

test("does send the staff in from behind once the dancers have got up, and never more at once than the room allows", () => {
  const block = handRoom(1, 2);
  // The dancers have been and gone: what is left is the staff's own rule.
  let frame = withRoom(carrying(block), { nextStaffTick: 0, staffSent: ROOM.dancers });
  let most = 0;

  // He is put down at once and nobody answers them: they keep coming, two at a time and no more.
  frame = stepBrawlCrew(frame, block, [{ tick: frame.tick, hen: 0, kind: "peck", held: true }]);

  const first = roomOf(frame).staff[0];

  assert.equal(first?.kind, "staff");
  assert.ok((first?.x ?? 0) < frame.cameraX, "in from behind, at the window's left edge");

  for (let step = 0; step < 30 * 60; step += 1) {
    frame = stepBrawlCrew(frame, block, []);
    most = Math.max(most, roomOf(frame).staff.filter((one) => one.koTick === null).length);
  }

  assert.equal(most, 2);
  assert.equal(roomOf(frame).staffSent, ROOM.dancers + 2, "and with both still standing nobody else is sent");
});

test("does tug him off her back when one of the staff reaches her and nobody pecks it, then drag him back", () => {
  const block = handRoom(1);
  const walked = run(carrying(block), block, [{ tick: WORLD.reviveTicks + 1, hen: 0, kind: "walk", dir: 1 }], 100);
  let frame = withRoom(stepBrawlCrew(walked, block, [{ tick: walked.tick, hen: 0, kind: "walk", dir: 0 }]), { nextStaffTick: 0 });

  while (roomOf(frame).sleeper.carrier !== null && frame.tick < 30 * 60) {
    frame = stepBrawlCrew(frame, block, []);
  }

  assert.equal(roomOf(frame).sleeper.carrier, null, "he came off her back");
  assert.ok(hasEvent(frame, "tug"));
  assert.equal(roomOf(frame).tallies[0]?.drops, 1);

  const from = roomOf(frame).sleeper.x;
  const dragged = run(frame, block, [], 10 * 60);
  const room = roomOf(dragged);

  assert.ok(room.sleeper.isDragged);
  assert.ok(room.sleeper.x < from - 20, `dragged back ${from - room.sleeper.x}`);
  assert.ok(Math.abs(room.draggedBack - (from - room.sleeper.x)) < 1e-9);
  assert.ok(room.sleeper.x >= dragged.cameraX + WORLD.henMargin, "no further than the window's edge");
  assert.ok((room.staff[0]?.x ?? 0) >= dragged.cameraX, "and the one pulling him is still on the screen to peck");
});

test("does put one of the staff down with one peck on its way and two once it has him", () => {
  const block = handRoom(1);
  const base = withHen(createBrawlCrewStart(block), 0, { x: 100, z: 16, facing: -1 });
  const stand = (hasHim: boolean): BrawlCrewFrame => {
    // One that has him stands an arm's length behind him. One on its way is passing her, with him well up the room.
    const x = hasHim ? 90 + ROOM.staffHalfWidth + ROOM.staffArm : 150;
    const sleeper = { ...roomOf(base).sleeper, x, z: 16, movedTick: 0 };

    return withRoom(base, { sleeper, staff: [placeStaff({ x: 90, z: 16, hasHim })], staffSent: 1, nextStaffTick: 100_000 });
  };

  const onItsWay = peckOnce(stand(false), block);

  assert.notEqual(roomOf(onItsWay).staff[0]?.koTick ?? null, null);
  assert.ok(hasEvent(onItsWay, "shoo"));
  assert.equal(roomOf(onItsWay).tallies[0]?.staff, 1);

  const once = peckOnce(stand(true), block);

  assert.equal(roomOf(once).staff[0]?.koTick, null, "one that has him shrugs the first off");
  assert.equal(roomOf(once).staff[0]?.grip, 0);
  assert.ok(hasEvent(once, "shrug"));
  assert.equal(roomOf(once).tallies[0]?.staff, 0);

  // It has been pulling him away all the while: she steps after it before she pecks again.
  const twice = peckOnce(withHen(once, 0, { x: (roomOf(once).staff[0]?.x ?? 0) + 10 }), block);

  assert.notEqual(roomOf(twice).staff[0]?.koTick ?? null, null, "and goes down to the second");
  assert.equal(roomOf(twice).sleeper.isDragged, false);
});

test("does not reach the one pulling him when a hen stood over him pecks the way she is facing", () => {
  const block = handRoom(1);
  const start = withHen(createBrawlCrewStart(block), 0, { x: 100, z: 16, facing: 1 });
  const held = withRoom(start, {
    sleeper: { ...roomOf(start).sleeper, x: 100, z: 16, movedTick: 0 },
    staff: [placeStaff({ x: 100 - ROOM.staffHalfWidth - ROOM.staffArm, z: 16, hasHim: true })],
    staffSent: 1,
    nextStaffTick: 100_000
  });
  const pecked = peckOnce(held, block);

  assert.equal(roomOf(pecked).staff[0]?.grip, ROOM.staffGrip, "she has to turn round");
  assert.ok(roomOf(pecked).sleeper.x < 100);
});

test("does give the peck to a goose rather than the staff when the goose is the nearer", () => {
  const block = handRoom(1);
  const start = withHen(createBrawlCrewStart(block), 0, { x: 100, z: 16, facing: 1 });
  const goose: BrawlCrewGoon = {
    spawnIndex: 0,
    kind: "goose",
    x: 108,
    z: 16,
    y: 0,
    vx: 0,
    vy: 0,
    facing: -1,
    hp: 1,
    state: "stunned",
    stateUntilTick: 100_000,
    koTick: null,
    target: 0
  };
  const crowded = withRoom({ ...start, goons: [goose] }, { staff: [placeStaff({ x: 114, z: 16 })], staffSent: 1 });
  const pecked = peckOnce(crowded, block);

  assert.ok(hasEvent(pecked, "ko"));
  assert.equal(roomOf(pecked).staff[0]?.koTick, null);
});

test("does hold the camera short of him and open no wave he has not been brought to when the crew walks on without him", () => {
  const block = resolveBrawlCrewBlock({ seed: SEED, blocks: 3, block: 2, crew: 2, finale: "backRoom" });
  const bots: BrawlCrewBot[] = [brawlCrewBrawler, brawlCrewBrawler];
  let frame = createBrawlCrewStart(block);

  while (frame.outcome === null) {
    frame = stepBrawlCrew(frame, block, resolveBrawlCrewBotInputs(frame, block, bots));
  }

  const room = roomOf(frame);

  // Brawlers fight every wave they are shown and never stand over him.
  assert.equal(frame.outcome, "timeout");
  assert.equal(frame.tick, 120 * 60);
  assert.equal(room.sleeper.x, block.backRoom?.couchX);
  assert.ok(frame.cameraX <= room.sleeper.x - ROOM.cameraLead);
  assert.equal(frame.waveIndex, 2, "the bouncer's wave never opened");
  assert.equal(frame.cameraLocked, false);
  assert.equal(room.billsLeft, 0);
  assert.equal(room.staffSent, 0);
});

test("does not clear the room when a hen crosses the way-out line without him, and does when he is on her back", () => {
  const block = handRoom(1);
  const opened = run(createBrawlCrewStart(block), block, [], 2);

  assert.equal(opened.waveIndex, 1, "the room's one empty wave is down");

  const alone = stepBrawlCrew(withHen({ ...opened, cameraX: WORLD.width }, 0, { x: block.exitX + 2 }), block, []);

  assert.equal(alone.outcome, null);

  const sleeper = { ...roomOf(opened).sleeper, x: block.exitX + 2, z: 16, carrier: 0, movedTick: 1 };
  const withHim = stepBrawlCrew(
    withRoom(withHen({ ...opened, cameraX: WORLD.width }, 0, { x: block.exitX + 2, z: 16 }), { sleeper, nextStaffTick: 100_000 }),
    block,
    []
  );

  assert.equal(withHim.outcome, "cleared");
  assert.equal(
    withHim.banked,
    WORLD.cleanWaveBonus + WORLD.heartsMax * WORLD.heartWorth + ROOM.bills * ROOM.billWorth,
    "the clean wave, her hearts and the whole wallet"
  );
  assert.equal(withHim.banked, block.total);
});

test("does bank no bills when his wallet is empty, which is the bell", () => {
  const block = handRoom(1);
  const late = run({ ...createBrawlCrewStart(block), tick: 120 * 60 - 2 }, block, [], 5);

  assert.equal(late.outcome, "timeout");
  assert.equal(late.tick, 120 * 60);
  assert.equal(roomOf(late).billsLeft, 0);
});

const SEEDS = 30;

type Tally = { cleared: number; share: number; seconds: number; bills: number; draggedBack: number };

/** A crew of one bot through block 2 of a three-block course, over the seeds: how it ended and what it banked. */
const sweep = (crew: number, finale: BrawlCrewFinaleKind, bot: BrawlCrewBot): Tally => {
  const tally: Tally = { cleared: 0, share: 0, seconds: 0, bills: 0, draggedBack: 0 };
  const bots = Array.from({ length: crew }, () => bot);

  for (let seed = 0; seed < SEEDS; seed += 1) {
    const block = resolveBrawlCrewBlock({ seed: SEED + seed * 7919, blocks: 3, block: 2, crew, finale });
    let frame = createBrawlCrewStart(block);

    while (frame.outcome === null) {
      frame = stepBrawlCrew(frame, block, resolveBrawlCrewBotInputs(frame, block, bots));
    }

    tally.share += frame.banked / block.total / SEEDS;
    tally.draggedBack += (frame.backRoom?.draggedBack ?? 0) / SEEDS;

    if (frame.outcome === "cleared") {
      tally.cleared += 1;
      tally.seconds += frame.tick / WORLD.tickHz;
      tally.bills += frame.backRoom?.billsLeft ?? 0;
    }
  }

  return { ...tally, seconds: tally.seconds / Math.max(1, tally.cleared), bills: tally.bills / Math.max(1, tally.cleared) };
};

const CREWS = [1, 2, 3, 4, 5];

test("does let a crew that plays it properly get him out at every crew size, inside the first song, with the wallet all but whole", () => {
  for (const crew of CREWS) {
    const { cleared, seconds, bills } = sweep(crew, "backRoom", brawlCrewRescuer);

    assert.ok(cleared >= SEEDS - 2, `a crew of ${crew} got him out ${cleared} times in ${SEEDS}`);
    assert.ok(seconds < 60, `a crew of ${crew} took ${seconds} s`);
    assert.ok(bills >= 7.5, `a crew of ${crew} kept ${bills} bills`);
  }
});

test("does bank a crew that plays properly much the same share of the back room as of the beach, at every crew size", () => {
  for (const crew of CREWS) {
    const room = sweep(crew, "backRoom", brawlCrewRescuer).share;
    const beach = sweep(crew, "beach", brawlCrewBrawler).share;

    assert.ok(Math.abs(room - beach) <= 0.06, `a crew of ${crew}: ${room} of the back room, ${beach} of the beach`);
  }
});

test("does never let a crew of mashers get him out", () => {
  for (const crew of CREWS) {
    assert.equal(sweep(crew, "backRoom", brawlCrewMasher).cleared, 0, `a crew of ${crew}`);
  }
});

test("does never let him out when the crew carries him and nobody answers the staff", () => {
  // The rescuer with the staff hidden from her: she lifts and carries, and never turns round.
  const blind: BrawlCrewBot = (frame, block, slot) => {
    return brawlCrewRescuer(frame.backRoom === null ? frame : { ...frame, backRoom: { ...frame.backRoom, staff: [] } }, block, slot);
  };

  for (const crew of [1, 3, 5]) {
    const { cleared, draggedBack } = sweep(crew, "backRoom", blind);

    assert.equal(cleared, 0, `a crew of ${crew}`);
    assert.ok(draggedBack > 400, `a crew of ${crew} had him dragged back ${draggedBack}`);
  }
});

test("does land on the same frame when the same thumbs are replayed, and when a screen picks the room up part-way", () => {
  const block = resolveBrawlCrewBlock({ seed: SEED, blocks: 3, block: 2, crew: 3, finale: "backRoom" });
  const bots = Array.from({ length: 3 }, () => brawlCrewRescuer);
  const inputs: BrawlCrewInput[] = [];
  let frame = createBrawlCrewStart(block);
  let midway: BrawlCrewFrame | null = null;

  while (frame.outcome === null) {
    const now = resolveBrawlCrewBotInputs(frame, block, bots);

    inputs.push(...now);
    frame = stepBrawlCrew(frame, block, now);

    if (midway === null && roomOf(frame).staffSent >= 2) {
      midway = frame;
    }
  }

  assert.equal(frame.outcome, "cleared");
  assert.ok(midway !== null, "the staff came out");
  assert.deepEqual(advanceBrawlCrew(createBrawlCrewStart(block), block, inputs, frame.tick), frame);
  // Through JSON, as a screen is sent it.
  assert.deepEqual(advanceBrawlCrew(JSON.parse(JSON.stringify(midway)) as BrawlCrewFrame, block, inputs, frame.tick), frame);
});
