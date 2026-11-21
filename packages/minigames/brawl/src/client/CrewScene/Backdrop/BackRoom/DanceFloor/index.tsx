import { HOUSE_DANCER_STAGE, HouseDancer } from "../../../HouseDancer/index.js";
import { resolveHenBodyTransform } from "../../../henPose/index.js";
import { brawlNight } from "../../../palette.js";
import { resolveStops } from "../../layout/index.js";
import { ROOM_LINES } from "../plan/index.js";

/** The stage along the far wall: where it starts past the doors, how long it is and how high it stands. */
export const STAGE = { lead: 22, length: 64, top: 56 } as const;
const CHECK = 2;
/** The canopy over the stage: its soffit, the bulbs along its edge and the chequered flags under them. */
const CANOPY_TOP = 27;
const CANOPY_BOTTOM = 30.2;
const BULB_STEP = 2.6;
const FLAG_STEP = 6.4;
const BULBS = [brawlNight.rope, brawlNight.sign, brawlNight.lamp] as const;
/** The lit chequered-flag panel on the wall by the doors, ringed in fairy lights. */
const PANEL = { lead: 4, width: 14, top: 36, height: 12 } as const;

/** A table with the chairs put up on it, the way the listing found the floor: its foot at (`x`, `base`). */
const TableWithChairsUp = ({ x, base }: { x: number; base: number }): JSX.Element => (
  <g fill="none" stroke={brawlNight.steel} strokeWidth={0.45} strokeLinecap="round">
    <path d={`M ${x} ${base} V ${base - 7}`} stroke={brawlNight.steelDark} strokeWidth={0.9} />
    <path d={`M ${x - 2.6} ${base} H ${x + 2.6}`} stroke={brawlNight.steelDark} strokeWidth={0.9} />
    <rect x={x - 5.5} y={base - 8} width={11} height={1.1} rx={0.5} fill={brawlNight.roomLit} stroke="none" />
    {[-3, 3].map((offset) => (
      <path
        key={offset}
        d={`M ${x + offset - 1.6} ${base - 8.4} h 3.2 M ${x + offset - 1.4} ${base - 8.4} l -0.5 -5.6 M ${x + offset + 1.4} ${base - 8.4} l 0.5 -5.6 M ${x + offset + (offset < 0 ? -1.8 : 1.8)} ${base - 8.2} v 4.6`}
      />
    ))}
  </g>
);

/**
 * The floor: the first room, from the front doors to the pool room. Out of the listing's picture
 * of it and the phone's: violet tube lights with a blue halo across a black ceiling; the stage
 * along the far wall under a canopy edged in red and amber bulbs, with a chequered valance
 * hanging from it and two brass poles; mirrors behind, red rope light along its lip; a lit
 * chequered-flag panel by the doors; and the chairs put up on the tables. The house's hens are
 * on the stage. All of it stands behind the band: nothing here is drawn over a figure.
 */
export const DanceFloor = ({ from, to }: { from: number; to: number }): JSX.Element => {
  const { wallBase } = ROOM_LINES;
  const stageX = from + STAGE.lead;
  const stageEnd = stageX + STAGE.length;
  const checks = Array.from({ length: Math.floor(STAGE.length / CHECK) }, (_unused, index) => index);
  const bulbs = Array.from({ length: Math.floor((STAGE.length + 8) / BULB_STEP) + 1 }, (_unused, index) => stageX - 4 + index * BULB_STEP);
  const flags = Array.from({ length: Math.floor((STAGE.length + 4) / FLAG_STEP) + 1 }, (_unused, index) => stageX - 2.6 + index * FLAG_STEP);
  const panelX = from + PANEL.lead;
  const fairy = [
    ...Array.from({ length: 8 }, (_unused, index) => [panelX - 1 + index * 2.28, PANEL.top - 1] as const),
    ...Array.from({ length: 8 }, (_unused, index) => [panelX - 1 + index * 2.28, PANEL.top + PANEL.height + 1] as const),
    ...Array.from({ length: 5 }, (_unused, index) => [panelX - 1, PANEL.top + 1.4 + index * 2.3] as const),
    ...Array.from({ length: 5 }, (_unused, index) => [panelX + PANEL.width + 1, PANEL.top + 1.4 + index * 2.3] as const)
  ];

  return (
    <g data-brawl-room="floor" aria-hidden="true">
      {resolveStops({ left: from + 6, right: to - 14 }, 21, from + 6).map((x) => (
        <g key={x}>
          <rect x={x - 3} y={21.4} width={18} height={4.4} rx={2.2} fill={brawlNight.tubeGlow} />
          <rect x={x} y={23.2} width={12} height={0.8} rx={0.4} fill={brawlNight.tube} />
        </g>
      ))}
      {resolveStops({ left: from + 14, right: to - 22 }, 30, from + 14).map((x) => (
        <g key={x}>
          <rect x={x - 4} y={24.2} width={28} height={5.6} rx={2.8} fill={brawlNight.tubeGlow} />
          <rect x={x - 1.5} y={25.4} width={23} height={3.2} rx={1.6} fill={brawlNight.tubeGlow} />
          <rect x={x} y={26.5} width={20} height={1} rx={0.5} fill={brawlNight.tube} />
        </g>
      ))}

      <rect x={panelX - 2.2} y={PANEL.top - 2.2} width={PANEL.width + 4.4} height={PANEL.height + 4.4} fill={brawlNight.lampGlow} />
      <rect x={panelX} y={PANEL.top} width={PANEL.width} height={PANEL.height} fill={brawlNight.chalk} />
      {Array.from({ length: 6 }, (_unused, row) =>
        Array.from({ length: 7 }, (_also, column) =>
          (row + column) % 2 === 0 ? <rect key={`${row}:${column}`} x={panelX + column * 2} y={PANEL.top + row * 2} width={2} height={2} fill={brawlNight.roomDark} /> : null
        )
      )}
      {fairy.map(([x, y]) => (
        <circle key={`${x}:${y}`} cx={x} cy={y} r={0.4} fill={brawlNight.lamp} />
      ))}
      <TableWithChairsUp x={from + 11} base={wallBase + 2.6} />

      <rect x={stageX + 1} y={34} width={STAGE.length - 2} height={STAGE.top - 34} fill={brawlNight.roomLit} />
      {resolveStops({ left: stageX + 1, right: stageEnd - 2 }, 15.5, stageX + 1).map((x) => (
        <g key={x}>
          <rect x={x} y={34} width={0.4} height={STAGE.top - 34} fill={brawlNight.roomDark} />
          <path d={`M ${x + 3} ${STAGE.top} l 5 -22 h 2.4 l -5 22 Z`} fill={brawlNight.chalk} opacity={0.05} />
        </g>
      ))}
      <ellipse cx={stageX + STAGE.length / 2} cy={STAGE.top - 4} rx={STAGE.length / 2 + 4} ry={14} fill={brawlNight.ropeGlow} />
      <ellipse cx={stageX + STAGE.length / 2} cy={STAGE.top - 12} rx={STAGE.length / 2 - 6} ry={12} fill={brawlNight.blush} />

      <rect x={stageX - 5} y={CANOPY_TOP} width={STAGE.length + 10} height={CANOPY_BOTTOM - CANOPY_TOP} fill={brawlNight.roomDark} />
      <rect x={stageX - 5} y={CANOPY_BOTTOM - 0.4} width={STAGE.length + 10} height={0.4} fill={brawlNight.steelDark} />
      {flags.map((x) => (
        <g key={x}>
          <rect x={x} y={CANOPY_BOTTOM + 1.2} width={4} height={3.2} fill={brawlNight.chalk} />
          <rect x={x} y={CANOPY_BOTTOM + 1.2} width={2} height={1.6} fill={brawlNight.roomDark} />
          <rect x={x + 2} y={CANOPY_BOTTOM + 2.8} width={2} height={1.6} fill={brawlNight.roomDark} />
        </g>
      ))}
      {bulbs.map((x, index) => (
        <circle key={x} cx={x} cy={CANOPY_BOTTOM + 0.5} r={0.55} fill={BULBS[index % BULBS.length]} />
      ))}
      {[stageX + 11, stageEnd - 11].map((x) => (
        <g key={x}>
          <rect x={x - 0.6} y={CANOPY_BOTTOM} width={1.2} height={STAGE.top - CANOPY_BOTTOM} fill={brawlNight.brass} />
          <rect x={x - 0.6} y={CANOPY_BOTTOM} width={0.35} height={STAGE.top - CANOPY_BOTTOM} fill={brawlNight.lamp} opacity={0.7} />
        </g>
      ))}
      {[
        { offset: 21, facing: 1 as const },
        { offset: 43, facing: -1 as const }
      ].map(({ offset, facing }, index) => (
        <g key={offset} transform={`translate(${stageX + offset} ${STAGE.top}) ${resolveHenBodyTransform({ facing })}`}>
          <HouseDancer index={HOUSE_DANCER_STAGE + index} pose="dance" />
        </g>
      ))}

      <rect x={stageX} y={STAGE.top} width={STAGE.length} height={wallBase - STAGE.top + 2.4} fill={brawlNight.roomDark} />
      <rect x={stageX - 0.6} y={STAGE.top} width={STAGE.length + 1.2} height={1.2} fill={brawlNight.roomLit} />
      <rect x={stageX - 0.6} y={STAGE.top} width={STAGE.length + 1.2} height={0.4} fill={brawlNight.glint} />
      {checks.map((index) => (
        <g key={index}>
          <rect x={stageX + index * CHECK} y={STAGE.top + 1.2} width={CHECK} height={CHECK} fill={index % 2 === 0 ? brawlNight.chalk : brawlNight.roomDark} />
          <rect x={stageX + index * CHECK} y={STAGE.top + 1.2 + CHECK} width={CHECK} height={CHECK} fill={index % 2 === 0 ? brawlNight.roomDark : brawlNight.chalk} />
        </g>
      ))}
      <rect x={stageX - 1} y={STAGE.top + 5.8} width={STAGE.length + 2} height={3} fill={brawlNight.ropeGlow} />
      <path
        d={`M ${stageX} ${STAGE.top + 7.2} H ${stageEnd}`}
        fill="none"
        stroke={brawlNight.rope}
        strokeWidth={0.8}
        strokeLinecap="round"
        strokeDasharray="0.2 1.5"
      />
      <ellipse cx={stageX + STAGE.length / 2} cy={wallBase + 6} rx={STAGE.length / 2 + 6} ry={5} fill={brawlNight.ropeGlow} />
    </g>
  );
};
