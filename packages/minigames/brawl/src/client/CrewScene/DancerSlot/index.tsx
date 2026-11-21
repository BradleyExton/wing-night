import { memo, useCallback, useRef } from "react";
import type { CharacterPose } from "@wingnight/cast";

import { resolveGroundY } from "../Backdrop/layout/index.js";
import { HOUSE_DANCER_COUCH, HouseDancer } from "../HouseDancer/index.js";
import { resolveHenBodyTransform } from "../henPose/index.js";
import { brawlNight } from "../palette.js";
import type { RoomFigure, RoomFigureState } from "../roomPaint/index.js";
import type { StaffRefs } from "../StaffSlot/index.js";

/** How high on the couch's seat a dancer stands while she is still on it with him. */
const COUCH_LIFT = 3;

// What she is doing, as the cast draws it: the jig while she is on him, the walk once she is up
// and after whoever has him, the peck while she has hold, and out cold once she is put down.
const POSES: Record<RoomFigureState, CharacterPose> = { couch: "dance", approach: "walk", attack: "peck", ko: "ko" };

const round2 = (value: number): number => Math.round(value * 100) / 100;

/** One dancer, stood on her line and turned to her facing: a hen's two transforms, foot on the floor. */
export const placeDancer = (refs: StaffRefs, dancer: Pick<RoomFigure, "x" | "z" | "facing" | "state">): void => {
  refs.slot.setAttribute("transform", `translate(${round2(dancer.x)} ${round2(resolveGroundY(dancer.z))})`);
  refs.body?.setAttribute("transform", resolveHenBodyTransform({ facing: dancer.facing, lift: dancer.state === "couch" ? COUCH_LIFT : 0 }));
  refs.slot.setAttribute("data-brawl-staff-x", `${Math.round(dancer.x * 10) / 10}`);
};

type DancerSlotProps = {
  id: number;
  state: RoomFigureState;
  register: (id: number, refs: StaffRefs | null) => void;
};

/**
 * One of the two house hens who are on the couch with the sleeper (docs/minigames/brawl-crew-spec.md
 * §5): she dances on him until the crew lifts him, and then she is the first out for him — the
 * same slot the whole time, so she gets up from exactly where she was dancing. Where she is is
 * written by the paint; what she is doing is drawn by React, only when that changes. No ring and
 * no name: she is nobody's player.
 */
export const DancerSlot = memo(({ id, state, register }: DancerSlotProps): JSX.Element => {
  const body = useRef<SVGGElement | null>(null);
  const attach = useCallback(
    (element: SVGGElement | null): void => {
      register(id, element === null ? null : { slot: element, body: body.current });
    },
    [register, id]
  );

  return (
    <g ref={attach} data-brawl-staff={id} data-brawl-staff-kind="dancer" data-brawl-staff-state={state}>
      {state !== "couch" && <ellipse cx={0} cy={0.4} rx={6.5} ry={1.5} fill={brawlNight.shadow} opacity={0.45} />}
      <g ref={body}>
        <HouseDancer index={HOUSE_DANCER_COUCH + id} pose={POSES[state]} />
      </g>
    </g>
  );
});

DancerSlot.displayName = "DancerSlot";
