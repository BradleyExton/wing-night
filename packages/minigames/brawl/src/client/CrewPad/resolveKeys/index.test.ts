import assert from "node:assert/strict";
import test from "node:test";

import { resolveKeysDir, resolvePadKey, type PadKey } from "./index.js";

const held = (...keys: PadKey[]): Set<PadKey> => new Set(keys);

test("does read W A S D and the arrows as the stick, and Space, Enter and X as the peck", () => {
  assert.equal(resolvePadKey("KeyA"), "left");
  assert.equal(resolvePadKey("ArrowRight"), "right");
  assert.equal(resolvePadKey("KeyW"), "up");
  assert.equal(resolvePadKey("ArrowDown"), "down");
  assert.equal(resolvePadKey("Space"), "peck");
  assert.equal(resolvePadKey("Enter"), "peck");
  assert.equal(resolvePadKey("KeyX"), "peck");
  assert.equal(resolvePadKey("KeyQ"), null);
});

test("does point the stick one of eight ways when keys are held, and stand when none or opposite ones are", () => {
  assert.equal(resolveKeysDir(held()), 0);
  assert.equal(resolveKeysDir(held("right")), 1);
  assert.equal(resolveKeysDir(held("right", "down")), 2);
  assert.equal(resolveKeysDir(held("down")), 3);
  assert.equal(resolveKeysDir(held("left", "down")), 4);
  assert.equal(resolveKeysDir(held("left")), 5);
  assert.equal(resolveKeysDir(held("left", "up")), 6);
  assert.equal(resolveKeysDir(held("up")), 7);
  assert.equal(resolveKeysDir(held("right", "up")), 8);
  assert.equal(resolveKeysDir(held("left", "right")), 0);
  assert.equal(resolveKeysDir(held("peck")), 0, "the peck is not the stick");
});
