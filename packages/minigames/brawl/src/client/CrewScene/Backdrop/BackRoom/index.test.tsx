import assert from "node:assert/strict";
import test from "node:test";
import { renderToStaticMarkup } from "react-dom/server";
import { BRAWL_CREW_WORLD, resolveBrawlCrewBlock } from "@wingnight/shared";

import { Street } from "../index.js";
import { resolveBackRoomPlan, resolveCabSeat } from "./plan/index.js";

const room = resolveBrawlCrewBlock({ seed: 20261001, blocks: 3, block: 2, crew: 3, finale: "backRoom" });
const beach = resolveBrawlCrewBlock({ seed: 20261001, blocks: 3, block: 2, crew: 3 });

const render = (block: typeof room): string =>
  renderToStaticMarkup(
    <svg viewBox="0 0 192 108">
      <Street block={block} />
    </svg>
  );

test("does stand the rooms on the block's own windows: doors, curtain, rear door, the patio and the cab past the line", () => {
  const plan = resolveBackRoomPlan(room);

  assert.equal(plan.curtainX, room.waves[1]?.lockX);
  assert.equal(plan.rearX, room.waves[2]?.lockX);
  assert.equal(plan.backDoorX, room.length - BRAWL_CREW_WORLD.width);
  assert.equal(plan.couchX, room.backRoom?.couchX);
  assert.ok(plan.doorX > 0 && plan.doorX < plan.curtainX, "the crew starts outside the doors");
  assert.ok(plan.couchX !== null && plan.couchX > plan.curtainX && plan.couchX < plan.rearX, "the couch is in the back room");
  assert.ok(plan.patioEndX > plan.backDoorX && plan.patioEndX < room.exitX, "the patio ends before the way out");
  assert.ok(plan.cabX < room.exitX && resolveCabSeat(room).x > room.exitX, "the cab stands across the line, its back seat past it");
  assert.ok(plan.cabX + 33 < room.length, "the whole cab is inside the last window");
});

test("does draw Crossover's end to end for the back room: the front, four rooms, the couch, the pool tables and the cab", () => {
  const markup = render(room);

  assert.match(markup, /data-brawl-street="backRoom"/);
  assert.match(markup, /data-brawl-front="/);
  assert.equal(markup.match(/data-brawl-room="/g)?.length, 4);
  assert.match(markup, /data-brawl-pool-room="/);
  assert.match(markup, new RegExp(`data-brawl-couch="${room.backRoom?.couchX}"`));
  assert.match(markup, /data-brawl-hazard="pool"/);
  assert.match(markup, /data-brawl-cab="/);
  assert.equal(markup.match(/data-brawl-dancer=""/g)?.length, 2, "the two on the stage: the two on the couch are figures");
  assert.match(markup, /data-brawl-exit="/);
  assert.match(markup, />private</);
  assert.match(markup, />EXIT</);
});

test("does put the listing's own front on the building: both fascias' words, the parking sign and the pole sign without its little box", () => {
  const markup = render(room);

  assert.equal(markup.match(/>CROSSOVER&#x27;S</g)?.length, 3, "two fascias and the pole sign");
  assert.match(markup, />HENS HENS HENS</);
  assert.match(markup, />ADDITIONAL</);
  assert.match(markup, /data-scenery-crossovers="/);
  assert.doesNotMatch(markup, /data-scenery-crossovers-box/);
});

test("does stand the pool room's lamps over the block's own tables", () => {
  const markup = render(room);

  assert.ok(room.hazard !== null && room.hazard.kind === "pool");
  assert.match(markup, new RegExp(`<ellipse cx="${(room.hazard?.x ?? 0) + 6}" `));
  assert.match(markup, />BIRD</);
});

test("does paint the room in the night palette's tokens, with no number it could not work out", () => {
  // The cast's own drawings carry their own paint; everything the room adds is a `var(--bn-…)`.
  const markup = render(room).replace(/<g class="text-teamH[^"]*"[^>]*data-brawl-dancer=""[\s\S]*?<\/g><\/g><\/g>/g, "");

  assert.doesNotMatch(markup, /NaN|Infinity|undefined/);
  assert.doesNotMatch(markup, /fill="#[0-9a-fA-F]{3,6}"|stroke="#[0-9a-fA-F]{3,6}"/);
});

test("does leave the beach the beach when the turn was not dealt the room", () => {
  const markup = render(beach);

  assert.match(markup, /data-brawl-street="beach"/);
  assert.doesNotMatch(markup, /data-brawl-room=|data-brawl-couch=|data-brawl-cab=/);
});
