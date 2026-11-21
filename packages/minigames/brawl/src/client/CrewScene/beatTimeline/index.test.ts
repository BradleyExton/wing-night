import assert from "node:assert/strict";
import test from "node:test";

import { resolveBayBeat, resolveBinsBeat, resolveCabBeat, resolveClearedBeat, resolveTimeoutBeat, resolveTuckBeat, smooth } from "./index.js";

const up = { slot: 0, state: "up", facing: -1 } as const;
const down = { slot: 0, state: "down", facing: -1 } as const;
const away = { slot: 1, state: "away", facing: 1 } as const;

test("does ease a share at both ends and hold it inside nought and one", () => {
  assert.equal(smooth(0), 0);
  assert.equal(smooth(1), 1);
  assert.equal(smooth(0.5), 0.5);
  assert.equal(smooth(-2), 0);
  assert.equal(smooth(3), 1);
});

test("does walk a hen who is up over the line, hop her on the spot and land her at the end", () => {
  assert.deepEqual(resolveClearedBeat(up, 0), { pose: "walk", facing: 1, dx: 0, lift: 0, tilt: 0, opacity: 1 });

  const hopping = resolveClearedBeat(up, 0.55);

  assert.equal(hopping.pose, "idle");
  assert.ok(hopping.dx > 10);
  assert.ok(hopping.lift > 0);
  assert.equal(resolveClearedBeat(up, 1).lift, 0);
});

test("does start each slot's cheer a little after the one before", () => {
  assert.ok(resolveClearedBeat({ ...up, slot: 3 }, 0.2).dx < resolveClearedBeat(up, 0.2).dx);
});

test("does leave a downed hen lying and a sat-out hen sitting through a clear and a bell", () => {
  assert.deepEqual(resolveClearedBeat(down, 0.5), { pose: "ko", facing: -1, dx: 0, lift: 0, tilt: 0, opacity: 1 });
  assert.equal(resolveClearedBeat(away, 0.5).pose, "still");
  assert.equal(resolveClearedBeat(away, 0.5).opacity, 0.4);
  assert.equal(resolveTimeoutBeat(down, 0.5).pose, "ko");
});

test("does bring two geese in on each downed hen, carry her off the top and splash at the end", () => {
  const before = resolveBayBeat(down, 0.1);

  assert.equal(before.geese.length, 2);
  assert.equal(before.hen.lift, 0);
  assert.equal(before.splash, null);
  assert.ok((before.geese[0]?.y ?? 0) > 30, "still swooping in from above");

  const carried = resolveBayBeat(down, 0.5);

  assert.ok(carried.hen.lift > 20);
  assert.ok(Math.abs((carried.geese[0]?.x ?? 0) + 8) < 0.01, "holding on at her side");

  const landed = resolveBayBeat(down, 1);

  assert.ok(landed.hen.lift >= 150);
  assert.equal(landed.splash, 1);
});

test("does take the crew one after another and leave a sat-out hen where she sits", () => {
  assert.ok(resolveBayBeat({ ...down, slot: 4 }, 0.5).hen.lift < resolveBayBeat(down, 0.5).hen.lift);
  assert.deepEqual(resolveBayBeat(away, 0.5).geese, []);
  assert.equal(resolveBayBeat(away, 0.5).hen.pose, "still");
});

test("does slump every hen still up toward the way she faces when the bell rings", () => {
  assert.equal(resolveTimeoutBeat(up, 0).tilt, 0);
  assert.equal(resolveTimeoutBeat(up, 1).tilt, -14);
  assert.equal(resolveTimeoutBeat({ ...up, facing: 1 }, 1).tilt, 14);
  assert.equal(resolveTimeoutBeat(up, 1).pose, "hurt");
});

test("does load him into the cab before it moves, and pull it right off the window by the end", () => {
  assert.deepEqual(resolveCabBeat(0.2), { load: 0, away: 0 });
  assert.equal(resolveCabBeat(0.55).load, 1);
  assert.equal(resolveCabBeat(0.55).away, 0);
  assert.ok(resolveCabBeat(0.8).away > 0);
  assert.ok(resolveCabBeat(1).away > 192);
});

test("does bring two of the staff in from behind him, hoist him and carry him back off the window", () => {
  const coming = resolveTuckBeat(0.1, 120);
  const holding = resolveTuckBeat(0.42, 120);
  const done = resolveTuckBeat(1, 120);

  assert.equal(coming.dx, 0);
  assert.equal(coming.hoist, 0);
  assert.ok(coming.geese.every((goose) => goose.x < -20 && goose.facing === 1));
  assert.equal(holding.hoist, 1);
  assert.deepEqual(holding.geese.map((goose) => goose.x), [-7, 7]);
  assert.equal(done.dx, -120);
  assert.ok(done.geese.every((goose) => goose.facing === -1));
});

test("does carry every downed hen out toward the back door between two of the staff, and never off the top", () => {
  const before = resolveBinsBeat(down, 0.05);
  const carried = resolveBinsBeat(down, 0.7);
  const out = resolveBinsBeat(down, 1);

  assert.equal(before.hen.dx, 0);
  assert.ok(before.geese.every((goose) => goose.x > 50 && goose.facing === -1));
  assert.ok(carried.hen.lift > 0 && carried.hen.lift < 12);
  assert.ok(carried.hen.dx > 0);
  assert.ok(carried.geese.every((goose) => goose.facing === 1 && goose.y === 0));
  assert.ok(out.hen.dx > 192);
  assert.equal(out.splash, null);
  assert.ok(resolveBinsBeat({ ...down, slot: 4 }, 0.5).hen.dx < resolveBinsBeat(down, 0.5).hen.dx);
  assert.deepEqual(resolveBinsBeat(away, 0.5).geese, []);
});
