import { Crossovers } from "@wingnight/scenery";

import { NIGHT_CROSSOVERS, brawlNight } from "../../../palette.js";
import { resolveStops } from "../../layout/index.js";
import { backRoomCopy } from "../copy.js";
import { ROOM_LINES } from "../plan/index.js";
import * as styles from "../styles.js";

/** The roofline, and the fascias and the doors under them, down the wall. */
const ROOF = 27;
const FASCIA_TOP = 35;
const FASCIA_HEIGHT = 5.2;
const DOOR_TOP = 43;
const SIDEWALK = 3.5;
const COURSE = 2.3;
/** The pole sign stands in front of the wall at a size that keeps its banner inside the wall's crop. */
const SIGN_SCALE = 1.1;

/** A clipped cedar against the wall, its foot at (`x`, `base`): the listing's front has one between every pair of doors. */
const Cedar = ({ x, base, width, height }: { x: number; base: number; width: number; height: number }): JSX.Element => (
  <g>
    <rect x={x - 0.5} y={base - 3} width={1} height={3} fill={brawlNight.brickDark} />
    <path
      d={`M ${x - width / 2} ${base - 2} Q ${x - width * 0.62} ${base - height * 0.55} ${x} ${base - height} Q ${x + width * 0.62} ${base - height * 0.55} ${x + width / 2} ${base - 2} Z`}
      fill={brawlNight.cedar}
    />
    <path
      d={`M ${x - width * 0.3} ${base - 3} Q ${x - width * 0.42} ${base - height * 0.55} ${x - 0.4} ${base - height + 1.4} Q ${x - width * 0.1} ${base - height * 0.5} ${x - width * 0.08} ${base - 3} Z`}
      fill={brawlNight.cedarLit}
      opacity={0.55}
    />
  </g>
);

/** One orange fascia with its words in yellow, as the real ones are, `width` long from `x`. */
const Fascia = ({ x, width, words }: { x: number; width: number; words: string }): JSX.Element => (
  <g>
    <rect x={x - 0.5} y={FASCIA_TOP - 0.5} width={width + 1} height={FASCIA_HEIGHT + 1} fill={brawlNight.roomDark} />
    <rect x={x} y={FASCIA_TOP} width={width} height={FASCIA_HEIGHT} fill={brawlNight.fascia} />
    <rect x={x} y={FASCIA_TOP} width={width} height={0.5} fill={brawlNight.glint} />
    <path d={`M ${x} ${FASCIA_TOP + FASCIA_HEIGHT} v -${FASCIA_HEIGHT} h 4.4 a 4.4 ${FASCIA_HEIGHT} 0 0 1 -4.4 ${FASCIA_HEIGHT} Z`} fill={brawlNight.roomDark} />
    <path d={`M ${x + 0.2} ${FASCIA_TOP + 2.4} a 2.2 2.6 0 0 0 2 -2.2`} fill="none" stroke={brawlNight.sign} strokeWidth={0.45} strokeDasharray="0.9 0.5" />
    <text className={styles.fascia} x={x + 5.4 + (width - 6.6) / 2} y={FASCIA_TOP + 3.95} textAnchor="middle" textLength={width - 9} lengthAdjust="spacingAndGlyphs" fill={brawlNight.sign}>
      {words}
    </text>
  </g>
);

/** A pair of steel doors in a dark recess, shut: every door on the front but the one the crew goes in by. */
const SteelDoors = ({ x, base }: { x: number; base: number }): JSX.Element => (
  <g>
    <rect x={x - 1.2} y={DOOR_TOP - 1.2} width={26.4} height={base - DOOR_TOP + 1.2} fill={brawlNight.brickDark} />
    {[0, 12.4].map((offset) => (
      <g key={offset}>
        <rect x={x + offset} y={DOOR_TOP} width={11.6} height={base - DOOR_TOP} fill={brawlNight.steelDark} />
        <rect x={x + offset} y={DOOR_TOP} width={11.6} height={0.5} fill={brawlNight.steel} opacity={0.6} />
        <rect x={x + offset + 1.2} y={DOOR_TOP + 2} width={9.2} height={6.4} fill={brawlNight.roomDark} opacity={0.35} />
        <rect x={x + offset} y={base - 3} width={11.6} height={3} fill={brawlNight.roomDark} opacity={0.3} />
      </g>
    ))}
    <rect x={x + 10.2} y={DOOR_TOP + 9.4} width={0.8} height={3} rx={0.3} fill={brawlNight.steel} />
    <rect x={x + 13} y={DOOR_TOP + 9.4} width={0.8} height={3} rx={0.3} fill={brawlNight.steel} />
  </g>
);

/**
 * The front of the building, from the listing's first picture: a long, low, flat-roofed box of
 * dark red brick under a pale coping, an orange fascia with yellow words over each pair of steel
 * doors, clipped cedars between them and a little white sign about the parking. It is the back
 * of the picture along the front lot, from `from` to the doors at `doorX`, where the crew goes
 * in: that one doorway stands open, with the floor's violet light in it. The pole sign
 * (`@wingnight/scenery`, as Dunlop Dash has it) stands in front of the wall.
 */
export const Front = ({ from, doorX }: { from: number; doorX: number }): JSX.Element => {
  const { lotTop } = ROOM_LINES;
  const width = doorX - from;
  const courses = Array.from({ length: Math.floor((lotTop - ROOF - 4) / COURSE) }, (_unused, index) => ROOF + 4 + index * COURSE);
  const [parkingTop, parkingMiddle, parkingBottom] = backRoomCopy.parkingSign;

  return (
    <g data-brawl-front aria-hidden="true">
      <rect x={from} y={ROOF} width={width} height={lotTop - ROOF} fill={brawlNight.brick} />
      {courses.map((y) => (
        <rect key={y} x={from} y={y} width={width} height={0.25} fill={brawlNight.brickDark} opacity={0.7} />
      ))}
      <rect x={from} y={ROOF + 1.6} width={width} height={1.5} fill={brawlNight.brickDark} opacity={0.8} />
      <rect x={from} y={lotTop - 2.6} width={width} height={2.6} fill={brawlNight.brickDark} opacity={0.6} />
      <rect x={from} y={ROOF - 1.1} width={width + 2.4} height={1.3} fill={brawlNight.kerb} />
      {resolveStops({ left: from, right: doorX - 150 }, 96, doorX - 150).map((x) => (
        <g key={x}>
          <ellipse cx={x} cy={48} rx={11} ry={13} fill={brawlNight.lampGlow} />
          <rect x={x - 1} y={39.4} width={2} height={1.4} fill={brawlNight.post} />
          <ellipse cx={x} cy={41.2} rx={1} ry={0.5} fill={brawlNight.lamp} />
        </g>
      ))}

      <Fascia x={doorX - 202} width={34} words={backRoomCopy.fasciaName} />
      <SteelDoors x={doorX - 197} base={lotTop} />
      <Cedar x={doorX - 160} base={lotTop} width={9} height={17} />
      <Fascia x={doorX - 132} width={42} words={backRoomCopy.fasciaBanner} />
      <SteelDoors x={doorX - 124} base={lotTop} />
      <Cedar x={doorX - 138} base={lotTop} width={8} height={12} />
      <Cedar x={doorX - 88} base={lotTop} width={11} height={24} />

      <rect x={doorX - 79} y={43.6} width={9.4} height={7.4} fill={brawlNight.chalk} />
      <g className={styles.parkingSign} fill={brawlNight.velvet} textAnchor="middle">
        <text x={doorX - 74.3} y={45.9}>
          {parkingTop}
        </text>
        <text x={doorX - 74.3} y={47.9}>
          {parkingMiddle}
        </text>
        <text x={doorX - 74.3} y={49.9}>
          {parkingBottom}
        </text>
      </g>

      <Fascia x={doorX - 35} width={32} words={backRoomCopy.fasciaName} />
      <rect x={doorX - 29.2} y={DOOR_TOP - 1.2} width={20.4} height={lotTop - DOOR_TOP + 1.2} fill={brawlNight.brickDark} />
      <rect x={doorX - 28} y={DOOR_TOP} width={18} height={lotTop - DOOR_TOP} fill={brawlNight.roomDark} />
      <rect x={doorX - 28} y={DOOR_TOP} width={18} height={lotTop - DOOR_TOP} fill={brawlNight.tubeGlow} />
      <rect x={doorX - 24} y={DOOR_TOP + 3} width={10} height={0.8} rx={0.4} fill={brawlNight.tube} />
      <ellipse cx={doorX - 19} cy={lotTop - 1} rx={8} ry={2.6} fill={brawlNight.ropeGlow} />
      <path d={`M ${doorX - 28} ${DOOR_TOP} l -3.4 1.6 V ${lotTop + 1.2} l 3.4 -1.2 Z`} fill={brawlNight.steelDark} />
      <path d={`M ${doorX - 10} ${DOOR_TOP} l 3.4 1.6 V ${lotTop + 1.2} l -3.4 -1.2 Z`} fill={brawlNight.steelDark} />
      <Cedar x={doorX - 39} base={lotTop} width={7} height={15} />

      <rect x={from} y={lotTop} width={width} height={SIDEWALK} fill={brawlNight.concrete} />
      {resolveStops({ left: from, right: doorX }, 12).map((x) => (
        <rect key={x} x={x} y={lotTop} width={0.25} height={SIDEWALK} fill={brawlNight.roomDark} opacity={0.5} />
      ))}
      <rect x={from} y={lotTop + SIDEWALK - 0.7} width={width} height={0.7} fill={brawlNight.lane} />
      <path d={`M ${doorX - 26} ${lotTop + 0.6} h 14 l 1.6 ${SIDEWALK - 1.6} h -17.2 Z`} fill={brawlNight.roomDark} opacity={0.7} />
      <ellipse cx={doorX - 19} cy={lotTop + SIDEWALK + 3} rx={13} ry={3.4} fill={brawlNight.tubeGlow} />

      <Crossovers x={doorX - 66} baseY={lotTop + 1} palette={NIGHT_CROSSOVERS} scale={SIGN_SCALE} signOnly />
    </g>
  );
};

export const FRONT_SIDEWALK = SIDEWALK;
