import { brawlNight } from "../../../palette.js";
import { Lamps } from "../../Lamps/index.js";
import { STREET_BANDS, resolveStops } from "../../layout/index.js";

const BAY = 22;
/** Cracks in the tarmac, as offsets from a stop: the listing's lot is mostly cracks. */
const CRACKS = [
  "l 6 2.4 l 3 -1 l 7 3.4",
  "l -5 3 l 2 4 l -6 2.6",
  "l 9 1.2 l 4 3.2"
];

/**
 * A stretch of the lot, front or rear: old tarmac from `from` to `to` with its top edge at `top`,
 * faded bays painted along the back of it, cracks and oil, and the lot's own lamps at `lamps`.
 * The listing's two lots are the same lot: a great deal of empty asphalt.
 */
export const Lot = ({ from, to, top, lamps }: { from: number; to: number; top: number; lamps: readonly number[] }): JSX.Element => {
  const extent = { left: from, right: to };

  return (
    <g data-brawl-lot aria-hidden="true">
      <rect x={from} y={top} width={to - from} height={STREET_BANDS.bottom - top} fill={brawlNight.road} />
      <rect x={from} y={top} width={to - from} height={0.5} fill={brawlNight.kerb} opacity={0.5} />
      {resolveStops(extent, BAY, 6).map((x) => (
        <path key={x} d={`M ${x} ${top + 1.2} l -3.4 7`} fill="none" stroke={brawlNight.chalk} strokeWidth={0.5} opacity={0.3} />
      ))}
      {resolveStops(extent, 58, 21).map((x, index) => (
        <path
          key={x}
          d={`M ${x} ${index % 2 === 0 ? 78 : 92} ${CRACKS[index % CRACKS.length] ?? ""}`}
          fill="none"
          stroke={brawlNight.roomDark}
          strokeWidth={0.35}
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity={0.8}
        />
      ))}
      {resolveStops(extent, BAY * 2, 17).map((x, index) => (
        <ellipse key={x} cx={x} cy={index % 2 === 0 ? 84 : 99} rx={5} ry={1.4} fill={brawlNight.joint} opacity={0.6} />
      ))}
      <Lamps xs={lamps} baseY={top} poolY={top + 9} />
    </g>
  );
};
