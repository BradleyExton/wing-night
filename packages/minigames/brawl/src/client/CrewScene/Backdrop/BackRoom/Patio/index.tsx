import { brawlNight } from "../../../palette.js";
import { STREET_BANDS, resolveStops } from "../../layout/index.js";
import { backRoomCopy } from "../copy.js";
import { ROOM_LINES } from "../plan/index.js";
import * as styles from "../styles.js";

const BEAM_TOP = 29;
const BEAM_DEPTH = 3.2;
const SLAT = 3.2;
const COURSE = 4;
const BLOCK = 8;
const DOOR = { lead: 7, width: 13, top: 40 } as const;
const LEDGES = [30, 62];
const LEDGE_Y = 50.6;
const BENCHES = [33, 65];
const BOARD = 3;

/** A slatted pine bench against the wall, its feet at (`x`, `base`): the listing has a row of them. */
const Bench = ({ x, base }: { x: number; base: number }): JSX.Element => (
  <g>
    {[0, 1.9].map((rise) => (
      <rect key={rise} x={x} y={base - 10.4 + rise} width={17} height={1.3} fill={brawlNight.pine} />
    ))}
    <rect x={x + 1} y={base - 10.6} width={1.3} height={10.6} fill={brawlNight.pineDark} />
    <rect x={x + 14.7} y={base - 10.6} width={1.3} height={10.6} fill={brawlNight.pineDark} />
    <rect x={x - 1} y={base - 6} width={19} height={1.6} fill={brawlNight.pine} />
    <rect x={x - 1} y={base - 4.4} width={19} height={0.5} fill={brawlNight.pineDark} />
    <rect x={x - 1.4} y={base - 8.4} width={1.3} height={8.4} fill={brawlNight.pine} />
    <rect x={x + 17.1} y={base - 8.4} width={1.3} height={8.4} fill={brawlNight.pine} />
  </g>
);

/**
 * Out the back, from the listing's two pictures of it: the covered patio from the steel door at
 * `from` to `to`, and the fence and the bins along the rear lot to `fenceTo`. A cream block wall
 * with the numbered door in it and the black drink ledges on it, dark timber posts holding up a
 * slatted roof, pine benches, a planter at the open end and a concrete slab the roof's slats
 * stripe with light. The benches and the bins stand against the back of the picture; the way to
 * the cab is clear.
 */
export const Patio = ({ from, to, fenceTo }: { from: number; to: number; fenceTo: number }): JSX.Element => {
  const { wallBase, lotTop } = ROOM_LINES;
  const length = to - from;
  const doorX = from + DOOR.lead;
  const posts = [from + 26, from + 58, to - 3];
  const [first, second] = [from + 42, from + 78];

  return (
    <g data-brawl-room="patio" aria-hidden="true">
      {resolveStops({ left: to + 2, right: fenceTo }, BOARD, to + 2).map((x, index) => (
        <rect key={x} x={x} y={lotTop - 15 + (index % 3 === 0 ? 0.6 : 0)} width={BOARD - 0.5} height={15} fill={brawlNight.wallDark} />
      ))}
      <rect x={to + 2} y={lotTop - 12} width={fenceTo - to - 2} height={0.8} fill={brawlNight.roomDark} opacity={0.6} />
      <rect x={to + 2} y={lotTop - 4} width={fenceTo - to - 2} height={0.8} fill={brawlNight.roomDark} opacity={0.6} />
      <rect x={to + 53} y={lotTop - 12.4} width={6} height={4.4} fill={brawlNight.velvet} />
      <rect x={to + 53.8} y={lotTop - 11} width={4.4} height={0.5} fill={brawlNight.chalk} />
      <rect x={to + 53.8} y={lotTop - 9.8} width={3.2} height={0.5} fill={brawlNight.chalk} />
      {[12, 34].map((offset, index) => (
        <g key={offset} data-brawl-bin="">
          <rect x={to + offset} y={lotTop - 12 + index * 1.6} width={18 - index * 3} height={13 - index * 1.6} rx={0.8} fill={index === 0 ? brawlNight.cedar : brawlNight.slate} />
          <path d={`M ${to + offset - 0.8} ${lotTop - 12 + index * 1.6} h ${19.6 - index * 3} l -1.4 -2.4 h ${-16.8 + index * 3} Z`} fill={brawlNight.roomDark} />
          <rect x={to + offset + 2} y={lotTop - 7} width={14 - index * 3} height={0.6} fill={brawlNight.roomDark} opacity={0.5} />
          <rect x={to + offset + 1.4} y={lotTop} width={1.4} height={1.2} fill={brawlNight.roomDark} />
          <rect x={to + offset + 14 - index * 3} y={lotTop} width={1.4} height={1.2} fill={brawlNight.roomDark} />
        </g>
      ))}

      <rect x={from} y={BEAM_TOP} width={length} height={wallBase - BEAM_TOP} fill={brawlNight.block} />
      {Array.from({ length: Math.ceil((wallBase - BEAM_TOP) / COURSE) }, (_unused, row) => (
        <g key={row}>
          <rect x={from} y={BEAM_TOP + row * COURSE} width={length} height={0.3} fill={brawlNight.blockDark} opacity={0.75} />
          {resolveStops({ left: from, right: to }, BLOCK, from + (row % 2) * (BLOCK / 2)).map((x) => (
            <rect key={x} x={x} y={BEAM_TOP + row * COURSE} width={0.3} height={COURSE} fill={brawlNight.blockDark} opacity={0.55} />
          ))}
        </g>
      ))}
      <rect x={from} y={BEAM_TOP} width={length} height={12} fill={brawlNight.shadow} />
      {[first, second].map((x) => (
        <g key={x}>
          <path d={`M ${x - 3} 41 L ${x - 16} ${wallBase} H ${x + 16} L ${x + 3} 41 Z`} fill={brawlNight.lampGlow} />
          <ellipse cx={x} cy={48} rx={12} ry={9} fill={brawlNight.lampGlow} />
          <rect x={x - 1.6} y={38.6} width={3.2} height={2.2} rx={0.4} fill={brawlNight.post} />
          <ellipse cx={x} cy={41} rx={1.5} ry={0.6} fill={brawlNight.lamp} />
        </g>
      ))}

      <rect x={doorX - 1} y={DOOR.top - 1} width={DOOR.width + 2} height={wallBase - DOOR.top + 1} fill={brawlNight.blockDark} />
      <rect x={doorX} y={DOOR.top} width={DOOR.width} height={wallBase - DOOR.top} fill={brawlNight.steelDark} />
      <rect x={doorX} y={DOOR.top} width={0.5} height={wallBase - DOOR.top} fill={brawlNight.glint} opacity={0.5} />
      <rect x={doorX + DOOR.width - 2.4} y={DOOR.top + 12} width={1} height={3.4} rx={0.4} fill={brawlNight.steel} />
      <rect x={doorX + 4} y={DOOR.top + 3.4} width={5} height={4.4} fill={brawlNight.chalk} />
      <text className={styles.doorNumber} x={doorX + 6.5} y={DOOR.top + 6.9} textAnchor="middle" fill={brawlNight.roomDark}>
        {backRoomCopy.doorNumber}
      </text>
      <circle cx={doorX + DOOR.width + 4} cy={DOOR.top + 6} r={1.7} fill={brawlNight.chalk} stroke={brawlNight.velvet} strokeWidth={0.6} />
      <path d={`M ${doorX + DOOR.width + 2.9} ${DOOR.top + 7.1} l 2.2 -2.2`} fill="none" stroke={brawlNight.velvet} strokeWidth={0.6} />
      <rect x={from + 46} y={42.6} width={8} height={4.2} fill={brawlNight.roomDark} />
      <rect x={from + 47} y={43.6} width={6} height={2.2} fill={brawlNight.blockDark} />

      {LEDGES.map((offset) => (
        <g key={offset}>
          <rect x={from + offset} y={LEDGE_Y} width={24} height={1.7} fill={brawlNight.roomDark} />
          <rect x={from + offset} y={LEDGE_Y} width={24} height={0.4} fill={brawlNight.steel} opacity={0.5} />
          <path d={`M ${from + offset + 3} ${LEDGE_Y + 1.7} v 2.6 l 2.6 -2.6 Z M ${from + offset + 21} ${LEDGE_Y + 1.7} v 2.6 l -2.6 -2.6 Z`} fill={brawlNight.roomDark} />
        </g>
      ))}
      {BENCHES.map((offset) => (
        <Bench key={offset} x={from + offset} base={wallBase + 1.6} />
      ))}

      <rect x={to - 17} y={wallBase - 9} width={11} height={10.6} fill={brawlNight.wallDark} />
      <rect x={to - 17.6} y={wallBase - 9.6} width={12.2} height={1.4} fill={brawlNight.steelDark} />
      <path d={`M ${to - 15} ${wallBase - 9.6} q -2 -12 3.4 -19 q 5.6 7 3.6 19 Z`} fill={brawlNight.cedar} />
      <path d={`M ${to - 13.6} ${wallBase - 10} q -1.4 -9 1.8 -15.6 q 0.6 8 0.2 15.6 Z`} fill={brawlNight.cedarLit} opacity={0.55} />

      {Array.from({ length: Math.floor((length + 10) / SLAT) }, (_unused, index) => from - 5 + index * SLAT).map((x) => (
        <rect key={x} x={x} y={BEAM_TOP - 5.4} width={SLAT - 1.3} height={5.4} fill={brawlNight.wallDark} />
      ))}
      <rect x={from - 6} y={BEAM_TOP - 6.2} width={length + 12} height={1.2} fill={brawlNight.roomDark} />
      <rect x={from - 6} y={BEAM_TOP} width={length + 12} height={BEAM_DEPTH} fill={brawlNight.wallDark} />
      <rect x={from - 6} y={BEAM_TOP} width={length + 12} height={0.4} fill={brawlNight.steelDark} opacity={0.7} />
      {posts.map((x) => (
        <g key={x}>
          <rect x={x - 1.2} y={BEAM_TOP + BEAM_DEPTH} width={2.4} height={wallBase + 3 - BEAM_TOP - BEAM_DEPTH} fill={brawlNight.wallDark} />
          <rect x={x - 1.2} y={BEAM_TOP + BEAM_DEPTH} width={0.5} height={wallBase + 3 - BEAM_TOP - BEAM_DEPTH} fill={brawlNight.steelDark} opacity={0.6} />
          <path d={`M ${x - 1.2} ${BEAM_TOP + BEAM_DEPTH + 5} l -4 -5 h 4 Z M ${x + 1.2} ${BEAM_TOP + BEAM_DEPTH + 5} l 4 -5 h -4 Z`} fill={brawlNight.wallDark} />
        </g>
      ))}

      <rect x={from} y={wallBase} width={length} height={STREET_BANDS.bottom - wallBase} fill={brawlNight.concrete} />
      <rect x={from} y={wallBase} width={length} height={0.6} fill={brawlNight.roomDark} opacity={0.5} />
      {resolveStops({ left: from + 4, right: to - 4 }, 7, from + 4).map((x) => (
        <path key={x} d={`M ${x} ${wallBase + 5} h 2.6 l -9 ${STREET_BANDS.bottom - wallBase - 5} h -2.6 Z`} fill={brawlNight.glint} opacity={0.16} />
      ))}
      {[86, 104].map((y) => (
        <rect key={y} x={from} y={y} width={length} height={0.3} fill={brawlNight.roomDark} opacity={0.45} />
      ))}
      <rect x={from + 52} y={wallBase} width={0.3} height={STREET_BANDS.bottom - wallBase} fill={brawlNight.roomDark} opacity={0.45} />
      <path d={`M ${doorX - 2} ${wallBase + 1} h ${DOOR.width + 4} l 2 5 h ${-DOOR.width - 8} Z`} fill={brawlNight.roomDark} opacity={0.6} />
    </g>
  );
};
