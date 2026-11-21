import { memo, useCallback, useRef } from "react";

import { Goon, brawlGoonPalette, type BrawlGoonPalette } from "../Goons/index.js";
import type { RoomFigure } from "../roomPaint/index.js";

export type StaffRefs = { slot: SVGGElement; body: SVGGElement | null };

// The house's uniform: the street's own goose in a black waistcoat with a red back, so a goose
// that is on staff is told from a goose that is in the wave at a glance, by colour alone.
const STAFF_PALETTE: BrawlGoonPalette = { ...brawlGoonPalette, feather: "fill-surface", featherDark: "fill-danger", rim: "stroke-muted" };

const round2 = (value: number): number => Math.round(value * 100) / 100;

/** One of the staff, stood on its line and turned to its facing: the goon slot's own two transforms. */
export const placeStaff = (refs: StaffRefs, staff: Pick<RoomFigure, "x" | "z" | "facing">): void => {
  refs.slot.setAttribute("transform", `translate(${round2(staff.x)} ${round2(staff.z)})`);
  refs.body?.setAttribute("transform", `scale(${staff.facing} 1)`);
  refs.slot.setAttribute("data-brawl-staff-x", `${Math.round(staff.x * 10) / 10}`);
};

type StaffSlotProps = {
  id: number;
  state: Exclude<RoomFigure["state"], "couch">;
  drawTick: number;
  register: (id: number, refs: StaffRefs | null) => void;
};

/**
 * One of the staff, out of the back room to put the sleeper back (docs/minigames/brawl-crew-spec.md
 * §5): the Barrie goose in the house's waistcoat. Where it is is written by the paint; what it
 * looks like — running, pulling, on its back — is drawn by React, only when that changes.
 */
export const StaffSlot = memo(({ id, state, drawTick, register }: StaffSlotProps): JSX.Element => {
  const body = useRef<SVGGElement | null>(null);
  const attach = useCallback(
    (element: SVGGElement | null): void => {
      register(id, element === null ? null : { slot: element, body: body.current });
    },
    [register, id]
  );

  return (
    <g ref={attach} data-brawl-staff={id} data-brawl-staff-kind="staff" data-brawl-staff-state={state}>
      <g ref={body}>
        <Goon kind="goose" x={0} y={0} facing={1} state={state} tick={drawTick} palette={STAFF_PALETTE} />
      </g>
    </g>
  );
});

StaffSlot.displayName = "StaffSlot";
