import { brawlNight } from "../../../palette.js";
import { backRoomCopy } from "../copy.js";
import { ROOM_LINES } from "../plan/index.js";
import * as styles from "../styles.js";

/** The lamps hung over the tables: big pale discs, as the phone's pictures have them. */
const LAMP_Y = 30.5;
/** The TVs, as offsets from the room's left end: two rows, with the beer neon in the top one. */
const SCREENS = [
  { x: 1, y: 35.6 },
  { x: 26.4, y: 35.6 },
  { x: 4, y: 45.2 },
  { x: 17, y: 45.2 }
];
const SCREEN = { width: 10.6, height: 6.6 } as const;
const NEON = { x: 19.2, y: 38.9, rx: 6.4, ry: 3.9 } as const;
const CUES = [0, 1.6, 3.2, 4.8];

/**
 * The pool room: the far end of the floor, which opens straight onto it. The wall over the pool
 * tables (the tables are the block's hazard, `../../../Hazards/PoolTables`) from the phone's own
 * pictures of it — a wall of TVs with a blue beer neon among them, pale disc lamps hung low over
 * the felt, and the cues racked on the wall. `from` is where the stage ends and `to` the curtain.
 */
export const PoolRoom = ({ from, to, tablesX }: { from: number; to: number; tablesX: number }): JSX.Element => {
  const { wallBase } = ROOM_LINES;
  const rackX = to - 7.4;
  const [neonTop, neonBottom] = [backRoomCopy.neonTop, backRoomCopy.neonBottom];

  return (
    <g data-brawl-pool-room aria-hidden="true">
      <rect x={from} y={56} width={to - from} height={wallBase - 56} fill={brawlNight.roomLit} />
      <rect x={from} y={55.4} width={to - from} height={0.8} fill={brawlNight.steelDark} />
      {SCREENS.map(({ x, y }, index) => (
        <g key={`${x}:${y}`}>
          <rect x={from + x - 1.4} y={y - 1.4} width={SCREEN.width + 2.8} height={SCREEN.height + 2.8} rx={1} fill={brawlNight.tubeGlow} />
          <rect x={from + x - 0.4} y={y - 0.4} width={SCREEN.width + 0.8} height={SCREEN.height + 0.8} rx={0.5} fill={brawlNight.roomDark} />
          <rect x={from + x} y={y} width={SCREEN.width} height={SCREEN.height} fill={brawlNight.screen} opacity={0.85} />
          <rect x={from + x + (index % 2 === 0 ? 0.8 : 5.4)} y={y + 0.8} width={4.4} height={3.4} fill={brawlNight.slate} opacity={0.8} />
          <rect x={from + x} y={y + SCREEN.height - 1.5} width={SCREEN.width} height={1.5} fill={index % 2 === 0 ? brawlNight.velvet : brawlNight.slate} opacity={0.85} />
          <rect x={from + x + 1} y={y + SCREEN.height - 1} width={SCREEN.width - 4} height={0.4} fill={brawlNight.chalk} opacity={0.8} />
        </g>
      ))}
      <ellipse cx={from + NEON.x} cy={NEON.y} rx={NEON.rx + 3} ry={NEON.ry + 3} fill={brawlNight.neonGlow} />
      <ellipse cx={from + NEON.x} cy={NEON.y} rx={NEON.rx} ry={NEON.ry} fill={brawlNight.roomDark} stroke={brawlNight.neon} strokeWidth={0.7} />
      <g className={styles.neonSign} fill={brawlNight.chalk} textAnchor="middle">
        <text x={from + NEON.x} y={NEON.y - 0.3}>
          {neonTop}
        </text>
        <text x={from + NEON.x} y={NEON.y + 2.5}>
          {neonBottom}
        </text>
      </g>

      <rect x={rackX - 1} y={45} width={7} height={1.2} fill={brawlNight.pineDark} />
      <rect x={rackX - 1} y={61} width={7} height={1.2} fill={brawlNight.pineDark} />
      {CUES.map((offset) => (
        <path key={offset} d={`M ${rackX + offset} 41 V 62`} fill="none" stroke={brawlNight.pine} strokeWidth={0.5} strokeLinecap="round" />
      ))}

      {[tablesX + 6, tablesX + 18].map((x) => (
        <g key={x}>
          <path d={`M ${x} 14 V ${LAMP_Y}`} fill="none" stroke={brawlNight.post} strokeWidth={0.3} />
          <path d={`M ${x - 5.6} ${LAMP_Y + 0.6} L ${x - 14} ${wallBase + 3} H ${x + 14} L ${x + 5.6} ${LAMP_Y + 0.6} Z`} fill={brawlNight.lampGlow} opacity={0.5} />
          <ellipse cx={x} cy={LAMP_Y + 5} rx={9} ry={6} fill={brawlNight.lampGlow} />
          <ellipse cx={x} cy={LAMP_Y - 0.5} rx={5.2} ry={1.5} fill={brawlNight.roomDark} />
          <ellipse cx={x} cy={LAMP_Y + 0.5} rx={5.6} ry={1.4} fill={brawlNight.lamp} />
        </g>
      ))}
    </g>
  );
};
