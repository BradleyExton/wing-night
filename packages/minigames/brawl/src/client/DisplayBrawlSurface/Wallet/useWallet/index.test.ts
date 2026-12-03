import assert from "node:assert/strict";
import test from "node:test";
import type { BrawlCrewBackRoom } from "@wingnight/shared";

import { resolveWalletBurn, resolveWalletLeft } from "./index.js";

const ROOM = { bills: 8 } as BrawlCrewBackRoom;
const LAYOUT = { backRoom: ROOM, clockTicks: 120 * 60 };

test("does show the wallet full and unburnt before the block has a frame, and on a block of street", () => {
  assert.equal(resolveWalletBurn(LAYOUT, null), 1);
  assert.equal(resolveWalletLeft(LAYOUT, null), 1);
  assert.equal(resolveWalletBurn({ backRoom: null, clockTicks: 90 * 60 }, { tick: 600 }), 1);
  assert.equal(resolveWalletLeft({ backRoom: null, clockTicks: 90 * 60 }, { tick: 600 }), 1);
});

test("does burn the next note in twentieths, so the wall redraws it twice a second at most", () => {
  assert.equal(resolveWalletBurn(LAYOUT, { tick: 0 }), 1);
  assert.equal(resolveWalletBurn(LAYOUT, { tick: 55 * 60 }), 0.5);
  assert.equal(resolveWalletBurn(LAYOUT, { tick: 55 * 60 + 1 }), 0.5);
  assert.equal(resolveWalletBurn(LAYOUT, { tick: 55 * 60 + 31 }), 0.45);
});

test("does light the line by the whole second left, down to nothing at the bell", () => {
  assert.equal(resolveWalletLeft(LAYOUT, { tick: 0 }), 1);
  assert.equal(resolveWalletLeft(LAYOUT, { tick: 60 * 60 }), 0.5);
  assert.equal(resolveWalletLeft(LAYOUT, { tick: 60 * 60 + 1 }), 0.5);
  assert.equal(resolveWalletLeft(LAYOUT, { tick: 61 * 60 }), 59 / 120);
  assert.equal(resolveWalletLeft(LAYOUT, { tick: 120 * 60 }), 0);
  assert.equal(resolveWalletLeft(LAYOUT, { tick: 130 * 60 }), 0);
});
