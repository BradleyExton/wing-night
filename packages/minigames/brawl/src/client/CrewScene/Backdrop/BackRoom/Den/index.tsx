import { brawlNight } from "../../../palette.js";
import { STREET_BANDS } from "../../layout/index.js";
import { ROOM_LINES } from "../plan/index.js";
import { backRoomCopy } from "../copy.js";
import * as styles from "../styles.js";

const BEADS = [1.4, 3.6, 5.8, 8, 10.2, 12.4, 14.6];
/** The couch: how long it is, and how far its seat comes down over the back of the band. */
const COUCH_HALF = 27;
const COUCH_BACK_TOP = 47;
const COUCH_SEAT_TOP = 60;
const TUFTS = [-18, -6, 6, 18];
const FRONDS = ["q -7 -9 -12 -4", "q -3 -13 -7 -14", "q 0 -14 1 -17", "q 4 -12 8 -13", "q 8 -8 12 -3"];

/**
 * The back room: through the bead curtain and the velvet rope at `from`, a blush-lit den with a
 * neon that says what it is and, against the far wall at `couchX`, the couch the sleeper is found
 * on with the house's hens (the hens are figures, `../../../DancerSlot`). None of the references
 * shows this room; it is invented from one sentence — a curtain, a couch, somebody asleep on it —
 * and dressed the way the rest of the building is. The couch's seat comes down to the back of the
 * band, so a body lying at the back of the street is lying on it.
 */
export const Den = ({ from, to, couchX }: { from: number; to: number; couchX: number | null }): JSX.Element => {
  const { wallBase, ceilingTop } = ROOM_LINES;
  const seatBottom = STREET_BANDS.bandBackY + 3;
  const signX = from + 50;

  return (
    <g data-brawl-room="den" aria-hidden="true">
      <rect x={from} y={ceilingTop} width={to - from} height={wallBase - ceilingTop} fill={brawlNight.blush} />
      <rect x={from} y={54} width={to - from} height={wallBase - 54} fill={brawlNight.velvetDark} opacity={0.35} />
      <rect x={from} y={53.4} width={to - from} height={0.8} fill={brawlNight.brass} opacity={0.5} />
      {[from + 24, from + 150, from + 176].map((x) => (
        <rect key={x} x={x} y={30} width={0.4} height={23.4} fill={brawlNight.roomDark} opacity={0.5} />
      ))}

      <rect x={from - 1} y={17} width={18} height={4.6} fill={brawlNight.velvetDark} />
      {BEADS.map((offset, index) => (
        <path
          key={offset}
          d={`M ${from + offset} 21.6 V ${wallBase + 1.6}`}
          fill="none"
          stroke={index % 2 === 0 ? brawlNight.bead : brawlNight.lamp}
          strokeWidth={0.8}
          strokeLinecap="round"
          strokeDasharray="0.2 1.4"
          opacity={index % 2 === 0 ? 1 : 0.7}
        />
      ))}
      {[from + 22, from + 38].map((x) => (
        <g key={x}>
          <rect x={x - 0.5} y={56.5} width={1} height={12.5} fill={brawlNight.brass} />
          <circle cx={x} cy={56} r={1.1} fill={brawlNight.brass} />
          <ellipse cx={x} cy={69} rx={2.2} ry={0.7} fill={brawlNight.brass} />
        </g>
      ))}
      <path d={`M ${from + 22} 57.4 Q ${from + 30} 63.5 ${from + 38} 57.4`} fill="none" stroke={brawlNight.velvet} strokeWidth={1.1} strokeLinecap="round" />

      <ellipse cx={signX} cy={36} rx={26} ry={9} fill={brawlNight.blush} />
      <ellipse cx={signX} cy={36} rx={17} ry={5.6} fill={brawlNight.blush} />
      <text className={styles.privateSign} x={signX} y={37.6} textAnchor="middle" fill={brawlNight.bead}>
        {backRoomCopy.privateSign}
      </text>
      <path d={`M ${signX - 15} 40.6 q 15 2.6 30 0`} fill="none" stroke={brawlNight.bead} strokeWidth={0.5} strokeLinecap="round" />

      {couchX !== null && (
        <g data-brawl-couch={couchX}>
          <ellipse cx={couchX} cy={seatBottom + 1} rx={COUCH_HALF + 8} ry={3.2} fill={brawlNight.shadow} />

          <rect x={couchX - COUCH_HALF - 24} y={60.6} width={14} height={1.3} rx={0.5} fill={brawlNight.pineDark} />
          <rect x={couchX - COUCH_HALF - 22.6} y={61.9} width={0.9} height={7} fill={brawlNight.pineDark} />
          <rect x={couchX - COUCH_HALF - 12.3} y={61.9} width={0.9} height={7} fill={brawlNight.pineDark} />
          <rect x={couchX - COUCH_HALF - 21} y={55.6} width={1.5} height={5} rx={0.5} fill={brawlNight.cedarLit} />
          <rect x={couchX - COUCH_HALF - 18} y={56.6} width={1.5} height={4} rx={0.5} fill={brawlNight.pine} />
          <rect x={couchX - COUCH_HALF - 15} y={57.8} width={2.2} height={2.8} fill={brawlNight.glint} />

          <rect x={couchX + COUCH_HALF + 6} y={33} width={0.8} height={wallBase + 2 - 33} fill={brawlNight.post} />
          <ellipse cx={couchX + COUCH_HALF + 6.4} cy={wallBase + 2} rx={2.6} ry={0.7} fill={brawlNight.post} />
          <path d={`M ${couchX + COUCH_HALF + 2.2} 34 h 8.4 l -1.8 -6.4 h -4.8 Z`} fill={brawlNight.lamp} opacity={0.9} />
          <ellipse cx={couchX + COUCH_HALF + 6.4} cy={45} rx={14} ry={15} fill={brawlNight.lampGlow} />
          <ellipse cx={couchX + COUCH_HALF + 6.4} cy={39} rx={7} ry={7} fill={brawlNight.lampGlow} />

          <rect x={couchX - COUCH_HALF} y={COUCH_BACK_TOP} width={COUCH_HALF * 2} height={COUCH_SEAT_TOP - COUCH_BACK_TOP + 4} rx={4} fill={brawlNight.velvet} />
          <rect x={couchX - COUCH_HALF + 1.2} y={COUCH_BACK_TOP + 0.6} width={COUCH_HALF * 2 - 2.4} height={0.6} rx={0.3} fill={brawlNight.glint} opacity={0.6} />
          {TUFTS.map((offset) => (
            <g key={offset}>
              <circle cx={couchX + offset} cy={COUCH_BACK_TOP + 5} r={0.55} fill={brawlNight.roomDark} opacity={0.55} />
              <circle cx={couchX + offset + 6} cy={COUCH_BACK_TOP + 9.4} r={0.55} fill={brawlNight.roomDark} opacity={0.55} />
            </g>
          ))}
          <rect x={couchX - COUCH_HALF - 4} y={COUCH_SEAT_TOP - 5} width={7} height={seatBottom - COUCH_SEAT_TOP + 5} rx={3} fill={brawlNight.velvet} />
          <rect x={couchX + COUCH_HALF - 3} y={COUCH_SEAT_TOP - 5} width={7} height={seatBottom - COUCH_SEAT_TOP + 5} rx={3} fill={brawlNight.velvet} />
          <rect x={couchX - COUCH_HALF + 3} y={COUCH_SEAT_TOP} width={COUCH_HALF * 2 - 6} height={seatBottom - COUCH_SEAT_TOP} rx={1.6} fill={brawlNight.velvetDark} />
          <rect x={couchX - COUCH_HALF + 3} y={COUCH_SEAT_TOP} width={COUCH_HALF * 2 - 6} height={0.5} fill={brawlNight.glint} opacity={0.5} />
          <rect x={couchX - 0.2} y={COUCH_SEAT_TOP} width={0.4} height={seatBottom - COUCH_SEAT_TOP} fill={brawlNight.roomDark} opacity={0.5} />
          <rect x={couchX - COUCH_HALF + 1} y={seatBottom} width={1.4} height={1.8} fill={brawlNight.brass} />
          <rect x={couchX + COUCH_HALF - 2.4} y={seatBottom} width={1.4} height={1.8} fill={brawlNight.brass} />

          <rect x={couchX + COUCH_HALF + 24} y={34} width={14} height={11} fill={brawlNight.brass} />
          <rect x={couchX + COUCH_HALF + 25.2} y={35.2} width={11.6} height={8.6} fill={brawlNight.roomLit} />
          <path d={`M ${couchX + COUCH_HALF + 27} 43.8 l 4 -8.6 h 2 l -4 8.6 Z`} fill={brawlNight.chalk} opacity={0.14} />

          <path d={`M ${couchX + COUCH_HALF + 48} ${wallBase + 2} h 7 l -1 -7 h -5 Z`} fill={brawlNight.pineDark} />
          {FRONDS.map((frond) => (
            <path key={frond} d={`M ${couchX + COUCH_HALF + 51.5} ${wallBase - 5} ${frond}`} fill="none" stroke={brawlNight.cedarLit} strokeWidth={1.1} strokeLinecap="round" />
          ))}
        </g>
      )}
    </g>
  );
};
