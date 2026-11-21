import { brawlNight } from "../../../palette.js";
import { resolveStops } from "../../layout/index.js";
import { backRoomCopy } from "../copy.js";
import { ROOM_LINES } from "../plan/index.js";
import * as styles from "../styles.js";

const KEGS = [
  { x: 12, y: 0 },
  { x: 24, y: 0 },
  { x: 18, y: -14 }
];
const SHELVES = [38, 46, 54];
/** The cases on the shelves, by colour: whatever the bar is selling. */
const CASES = [brawlNight.fascia, brawlNight.slate, brawlNight.pine, brawlNight.felt, brawlNight.velvetDark];
const DOOR_WIDTH = 20;
const DOOR_TOP = 35;
const SHEETS = [
  { x: 1.4, y: 1.4, width: 5.4, height: 7 },
  { x: 8, y: 1, width: 6, height: 4.6 },
  { x: 8.4, y: 6.4, width: 5, height: 5.4 },
  { x: 15.2, y: 1.6, width: 5, height: 8.4 }
];

/**
 * The rear of the building: the last room, from the doorway at `from` to the steel door in the
 * back wall at `to`. Back of house under a strip light — painted block, kegs, the cases on their
 * shelving, the rota pinned to a board, a mop bucket — and the door with the lit EXIT over it,
 * which is where the bouncer stands and the only way the sleeper is getting out.
 */
export const RearDoor = ({ from, to }: { from: number; to: number }): JSX.Element => {
  const { wallBase, ceilingTop } = ROOM_LINES;
  const doorX = to - DOOR_WIDTH - 16;
  const shelfX = from + 52;
  const boardX = from + 110;
  const lightX = from + 96;

  return (
    <g data-brawl-room="rear" aria-hidden="true">
      <rect x={from} y={ceilingTop} width={to - from} height={wallBase - ceilingTop} fill={brawlNight.roomDark} opacity={0.4} />
      {[28, 36, 44, 52, 60].map((y) => (
        <rect key={y} x={from} y={y} width={to - from} height={0.25} fill={brawlNight.roomDark} opacity={0.7} />
      ))}
      {resolveStops({ left: from, right: to }, 16, 8).map((x) => (
        <rect key={x} x={x} y={28} width={0.25} height={wallBase - 28} fill={brawlNight.roomDark} opacity={0.4} />
      ))}
      <rect x={from} y={58} width={to - from} height={wallBase - 58} fill={brawlNight.steelDark} opacity={0.18} />

      <path d={`M ${lightX - 16} 25.4 L ${lightX - 44} ${wallBase} H ${lightX + 44} L ${lightX + 16} 25.4 Z`} fill={brawlNight.lampGlow} opacity={0.45} />
      <ellipse cx={lightX} cy={34} rx={34} ry={12} fill={brawlNight.lampGlow} />
      <rect x={lightX - 17} y={23} width={34} height={1.4} fill={brawlNight.steelDark} />
      <rect x={lightX - 16} y={24.4} width={32} height={1} rx={0.5} fill={brawlNight.lamp} />

      {KEGS.map((keg) => (
        <g key={`${keg.x}:${keg.y}`}>
          <rect x={from + keg.x} y={wallBase - 14 + keg.y} width={10} height={16} rx={2} fill={brawlNight.steelDark} />
          <rect x={from + keg.x} y={wallBase - 10 + keg.y} width={10} height={0.7} fill={brawlNight.steel} />
          <rect x={from + keg.x} y={wallBase - 3 + keg.y} width={10} height={0.7} fill={brawlNight.steel} />
          <rect x={from + keg.x + 1.4} y={wallBase - 13 + keg.y} width={1} height={14} rx={0.5} fill={brawlNight.glint} opacity={0.5} />
        </g>
      ))}

      <rect x={shelfX} y={(SHELVES[0] ?? 0) - 7} width={0.9} height={wallBase + 2 - (SHELVES[0] ?? 0) + 7} fill={brawlNight.post} />
      <rect x={shelfX + 44} y={(SHELVES[0] ?? 0) - 7} width={0.9} height={wallBase + 2 - (SHELVES[0] ?? 0) + 7} fill={brawlNight.post} />
      {SHELVES.map((y, row) => (
        <g key={y}>
          <rect x={shelfX} y={y} width={45} height={0.8} fill={brawlNight.steelDark} />
          {[3, 12, 23, 33].map((offset, index) => (
            <g key={offset}>
              <rect x={shelfX + offset + row * 2} y={y - 5.4 + ((index + row) % 2)} width={7.6} height={5.4 - ((index + row) % 2)} fill={CASES[(index + row * 2) % CASES.length]} />
              <rect x={shelfX + offset + row * 2 + 1.6} y={y - 3.6 + ((index + row) % 2)} width={4.4} height={1.6} fill={brawlNight.chalk} opacity={0.5} />
            </g>
          ))}
        </g>
      ))}

      <rect x={boardX} y={36} width={22} height={14} fill={brawlNight.pineDark} />
      <rect x={boardX + 0.8} y={36.8} width={20.4} height={12.4} fill={brawlNight.pine} opacity={0.55} />
      {SHEETS.map((sheet) => (
        <g key={`${sheet.x}:${sheet.y}`}>
          <rect x={boardX + sheet.x} y={36 + sheet.y} width={sheet.width} height={sheet.height} fill={brawlNight.chalk} />
          <rect x={boardX + sheet.x + 0.8} y={36 + sheet.y + 1.2} width={sheet.width - 1.6} height={0.3} fill={brawlNight.roomDark} opacity={0.5} />
          <rect x={boardX + sheet.x + 0.8} y={36 + sheet.y + 2.4} width={sheet.width - 2.4} height={0.3} fill={brawlNight.roomDark} opacity={0.5} />
          <circle cx={boardX + sheet.x + sheet.width / 2} cy={36 + sheet.y + 0.5} r={0.35} fill={brawlNight.velvet} />
        </g>
      ))}

      <path d={`M ${from + 143} 40 L ${from + 139.6} ${wallBase + 1}`} fill="none" stroke={brawlNight.pine} strokeWidth={0.6} strokeLinecap="round" />
      <path d={`M ${from + 134} ${wallBase - 4.4} h 9 l -1 6.8 h -7 Z`} fill={brawlNight.sign} />
      <rect x={from + 134} y={wallBase - 4.4} width={9} height={0.9} fill={brawlNight.roomDark} opacity={0.4} />

      <rect x={doorX - 1.6} y={DOOR_TOP - 1.6} width={DOOR_WIDTH + 3.2} height={wallBase - DOOR_TOP + 1.6} fill={brawlNight.roomDark} />
      <rect x={doorX} y={DOOR_TOP} width={DOOR_WIDTH} height={wallBase - DOOR_TOP} fill={brawlNight.steelDark} />
      <rect x={doorX} y={DOOR_TOP} width={0.5} height={wallBase - DOOR_TOP} fill={brawlNight.glint} opacity={0.5} />
      <rect x={doorX + 1.6} y={DOOR_TOP + 14.4} width={DOOR_WIDTH - 3.2} height={1.8} rx={0.6} fill={brawlNight.steel} />
      <rect x={doorX + 1.6} y={DOOR_TOP + 14.4} width={DOOR_WIDTH - 3.2} height={0.5} rx={0.25} fill={brawlNight.glint} />
      <rect x={doorX} y={wallBase - 4} width={DOOR_WIDTH} height={4} fill={brawlNight.steel} opacity={0.35} />
      <ellipse cx={doorX + DOOR_WIDTH / 2} cy={DOOR_TOP - 3} rx={16} ry={9} fill={brawlNight.ropeGlow} />
      <ellipse cx={doorX + DOOR_WIDTH / 2} cy={DOOR_TOP + 6} rx={11} ry={9} fill={brawlNight.ropeGlow} />
      <rect x={doorX + 3} y={DOOR_TOP - 8.4} width={DOOR_WIDTH - 6} height={5.4} rx={0.6} fill={brawlNight.rope} />
      <text className={styles.exitSign} x={doorX + DOOR_WIDTH / 2} y={DOOR_TOP - 4.5} textAnchor="middle" fill={brawlNight.chalk}>
        {backRoomCopy.exitSign}
      </text>
      {resolveStops({ left: doorX - 3, right: doorX + DOOR_WIDTH }, 3.2, doorX - 3).map((x) => (
        <path key={x} d={`M ${x} ${wallBase + 3.4} l 1.6 -3.4 h 1.6 l -1.6 3.4 Z`} fill={brawlNight.sign} opacity={0.75} />
      ))}
    </g>
  );
};
