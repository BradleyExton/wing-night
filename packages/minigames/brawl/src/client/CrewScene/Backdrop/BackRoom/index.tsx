import type { BrawlCrewBlock } from "@wingnight/shared";

import { brawlNight } from "../../palette.js";
import { STREET_BANDS, resolveStops, resolveStreetExtent } from "../layout/index.js";
import { Cab } from "./Cab/index.js";
import { DanceFloor, STAGE } from "./DanceFloor/index.js";
import { Den } from "./Den/index.js";
import { FRONT_SIDEWALK, Front } from "./Front/index.js";
import { Lot } from "./Lot/index.js";
import { Patio } from "./Patio/index.js";
import { PoolRoom } from "./PoolRoom/index.js";
import { CAB_BASE_Y, ROOM_LINES, resolveBackRoomPlan } from "./plan/index.js";
import { RearDoor } from "./RearDoor/index.js";

/** The carpet's pattern and the stock room's tiles: marks on the floor, so the band has a back and a front. */
const CARPET_ROWS = [72, 81, 91, 101];
const TILE = 16;

/**
 * The back room (docs/minigames/brawl-crew-spec.md §5): the finale's block, which is a building.
 * The rooms are the windows the camera already locks to, and the building is walked through front
 * to back the way the real one is laid out — the front lot and the doors, the floor, the back
 * room behind its curtain, the rear door, the covered patio and the rear lot, where the cab is.
 * A wall is backdrop: the far wall of each room, a pier at each doorway and a change of floor at
 * the seam. Nothing collides and nothing is drawn in front of a figure (DESIGN.md §10.11).
 */
export const BackRoom = ({ block }: { block: BrawlCrewBlock }): JSX.Element => {
  const extent = resolveStreetExtent(block);
  const plan = resolveBackRoomPlan(block);
  const { ceilingTop, wallBase, lotTop } = ROOM_LINES;
  const { bottom } = STREET_BANDS;
  const inside = plan.backDoorX - plan.doorX;

  return (
    <g data-brawl-setting="backRoom" aria-hidden="true">
      <Lot from={extent.left} to={plan.doorX} top={lotTop + FRONT_SIDEWALK} lamps={[plan.doorX - 150]} />
      <Front from={extent.left} doorX={plan.doorX} />
      <Lot from={plan.patioEndX} to={extent.right} top={lotTop} lamps={resolveStops({ left: plan.patioEndX, right: extent.right }, 150, plan.patioEndX + 84)} />
      <Patio from={plan.backDoorX} to={plan.patioEndX} fenceTo={extent.right} />
      <Cab x={plan.cabX} baseY={CAB_BASE_Y} />

      <rect x={plan.doorX} y={ceilingTop} width={inside} height={wallBase - ceilingTop} fill={brawlNight.room} />
      <rect x={plan.doorX} y={ceilingTop} width={inside} height={12 - ceilingTop} fill={brawlNight.roomDark} />
      <rect x={plan.doorX} y={wallBase - 1.4} width={inside} height={1.4} fill={brawlNight.roomDark} />

      <rect x={plan.doorX} y={wallBase} width={plan.curtainX - plan.doorX} height={bottom - wallBase} fill={brawlNight.roomLit} />
      <rect x={plan.doorX} y={wallBase} width={plan.curtainX - plan.doorX} height={bottom - wallBase} fill={brawlNight.tubeGlow} />
      <rect x={plan.curtainX} y={wallBase} width={plan.rearX - plan.curtainX} height={bottom - wallBase} fill={brawlNight.room} />
      <rect x={plan.curtainX} y={wallBase} width={plan.rearX - plan.curtainX} height={bottom - wallBase} fill={brawlNight.blush} />
      <rect x={plan.rearX} y={wallBase} width={plan.backDoorX - plan.rearX} height={bottom - wallBase} fill={brawlNight.joint} />
      {CARPET_ROWS.map((y, row) =>
        resolveStops({ left: plan.doorX, right: plan.rearX - 6 }, 14, row * 5).map((x) => (
          <path key={`${y}:${x}`} d={`M ${x} ${y} l 2.4 -1.2 l 2.4 1.2 l -2.4 1.2 Z`} fill={brawlNight.roomDark} opacity={0.5} />
        ))
      )}
      {resolveStops({ left: plan.rearX, right: plan.backDoorX }, TILE).map((x) => (
        <rect key={x} x={x} y={wallBase} width={0.35} height={bottom - wallBase} fill={brawlNight.roomDark} opacity={0.6} />
      ))}
      {[76, 88, 100].map((y) => (
        <rect key={y} x={plan.rearX} y={y} width={plan.backDoorX - plan.rearX} height={0.35} fill={brawlNight.roomDark} opacity={0.6} />
      ))}

      <DanceFloor from={plan.doorX} to={plan.curtainX} />
      <PoolRoom from={plan.doorX + STAGE.lead + STAGE.length + 2} to={plan.curtainX} tablesX={block.hazard?.x ?? plan.curtainX - 42} />
      <Den from={plan.curtainX} to={plan.rearX} couchX={plan.couchX} />
      <RearDoor from={plan.rearX} to={plan.backDoorX} />

      {[plan.doorX, plan.rearX, plan.backDoorX].map((x) => (
        <g key={x}>
          <rect x={x - 2.2} y={ceilingTop} width={4.4} height={wallBase - ceilingTop} fill={brawlNight.wallDark} />
          <rect x={x - 2.2} y={ceilingTop} width={0.5} height={wallBase - ceilingTop} fill={brawlNight.trim} opacity={0.6} />
          <rect x={x - 1.4} y={wallBase} width={2.8} height={bottom - wallBase} fill={brawlNight.roomDark} opacity={0.55} />
        </g>
      ))}
      <rect x={plan.curtainX - 0.6} y={wallBase} width={1.2} height={bottom - wallBase} fill={brawlNight.bead} opacity={0.18} />
    </g>
  );
};
