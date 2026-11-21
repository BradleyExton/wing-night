import { brawlNight } from "../../../palette.js";
import { backRoomCopy } from "../copy.js";
import * as styles from "../styles.js";

const CHECKS = [3, 5.4, 7.8, 10.2, 12.6, 15, 17.4, 19.8, 22.2, 24.6, 27];

/**
 * The cab, parked at the back of the lot with its foot at (`x`, `baseY`): the same cab that
 * brought the crew out from the waterfront, and the way-out line is its open door. Yellow, a
 * chequered band down its side, a lit roof sign, its lamps on and throwing light back down the
 * lot toward whoever is carrying him. It stands behind the band like every other piece of the street.
 */
export const Cab = ({ x, baseY }: { x: number; baseY: number }): JSX.Element => (
  <g data-brawl-cab={x} transform={`translate(${x} ${baseY})`} aria-hidden="true">
    <path d="M 0.6 -7.6 L -30 -1 V 7 L 0.6 -5.4 Z" fill={brawlNight.lampGlow} />
    <ellipse cx={-12} cy={3} rx={15} ry={3.6} fill={brawlNight.lampGlow} />
    <ellipse cx={16} cy={0.6} rx={19} ry={1.8} fill={brawlNight.shadow} />
    <path d="M 5.4 -10.6 L 9.4 -17.4 H 22.6 L 26.6 -10.6 Z" fill={brawlNight.cab} />
    <path d="M 8 -10.9 L 10.6 -16 H 15.2 V -10.9 Z M 16.6 -16 H 21.4 L 24 -10.9 H 16.6 Z" fill={brawlNight.cabInk} opacity={0.85} />
    <path d="M 8.6 -11.4 L 10.4 -15 h 1 l -1.8 3.6 Z" fill={brawlNight.glint} />
    <path d="M 0.6 -4.4 Q 0 -10.6 3.4 -11 H 29 Q 32 -10.6 32 -6.4 V -3.4 Q 32 -2 30.6 -2 H 2 Q 0.6 -2 0.6 -4.4 Z" fill={brawlNight.cab} />
    <rect x={2} y={-7.4} width={28} height={1.5} fill={brawlNight.cabInk} />
    {CHECKS.map((offset, index) => (
      <rect key={offset} x={offset} y={-7.4 + (index % 2) * 0.75} width={1.2} height={0.75} fill={brawlNight.cab} />
    ))}
    <path d="M 15.9 -10.6 V -2.4" fill="none" stroke={brawlNight.cabInk} strokeWidth={0.3} opacity={0.6} />
    <rect x={18} y={-9.4} width={1.8} height={0.6} rx={0.3} fill={brawlNight.cabInk} opacity={0.7} />
    <rect x={0.2} y={-3.4} width={32.2} height={1.2} rx={0.6} fill={brawlNight.steelDark} />
    <ellipse cx={16} cy={-20.4} rx={7} ry={3.4} fill={brawlNight.lampGlow} />
    <rect x={12.4} y={-20.6} width={7.2} height={3.4} rx={0.6} fill={brawlNight.cabInk} stroke={brawlNight.cab} strokeWidth={0.3} />
    <text className={styles.cabSign} x={16} y={-17.9} textAnchor="middle" fill={brawlNight.cab}>
      {backRoomCopy.cabSign}
    </text>
    <ellipse cx={1.2} cy={-7.8} rx={0.9} ry={1.2} fill={brawlNight.lamp} />
    <rect x={31.2} y={-8.6} width={0.9} height={1.8} rx={0.4} fill={brawlNight.rope} />
    {[7.4, 24.6].map((wheel) => (
      <g key={wheel}>
        <circle cx={wheel} cy={-2.4} r={3.3} fill={brawlNight.cab} />
        <circle cx={wheel} cy={-2.2} r={2.7} fill={brawlNight.cabInk} />
        <circle cx={wheel} cy={-2.2} r={1.1} fill={brawlNight.steel} />
      </g>
    ))}
  </g>
);
