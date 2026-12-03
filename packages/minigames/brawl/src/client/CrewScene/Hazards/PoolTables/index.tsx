import { STREET_BANDS } from "../../Backdrop/layout/index.js";
import type { BrawlNightPalette } from "../nightPalette/index.js";

/** How deep each table is down the band, and how thick its rail and its skirt are. */
const TABLE_DEPTH = 13;
const RAIL = 1.6;
const SKIRT = 3;
const POCKET = 0.9;

/**
 * Crossover's hazard: the pool tables, two of them end to end down the WHOLE depth of the band
 * from `x` across `width`, so a shove into them is decided left to right only — the rule every
 * hazard keeps. Slate-blue felt inside acid-green rails on a black cabinet, lit from the lamps hung over them, the way the room's own tables are, a pocket
 * at each corner and a rack of balls left on one. A goon shoved into them goes over in a clatter
 * of balls. Flat on the floor like the plinth: a figure walks across them, never behind them.
 */
export const PoolTables = ({ x, width, palette }: { x: number; width: number; palette: BrawlNightPalette }): JSX.Element => {
  const left = Number.isFinite(x) ? x : 0;
  const span = Number.isFinite(width) && width > 0 ? width : 12;
  const { bandBackY, bandFrontY } = STREET_BANDS;
  const tops = [bandBackY + 0.5, bandFrontY - TABLE_DEPTH - 1];

  return (
    <g data-brawl-hazard="pool" aria-hidden="true">
      {tops.map((top, table) => (
        <g key={top}>
          <rect x={left - 1.2} y={top + 1.4} width={span + 2.4} height={TABLE_DEPTH + SKIRT + 1} rx={1.4} fill={palette.shadow} />
          <rect x={left + 0.6} y={top + TABLE_DEPTH - 1} width={span - 1.2} height={SKIRT + 1} rx={0.8} fill={palette.roomDark} />
          <rect x={left + 0.6} y={top + TABLE_DEPTH + SKIRT - 0.7} width={span - 1.2} height={0.5} fill={palette.felt} opacity={0.8} />
          <rect x={left + span / 2 - 2} y={top + TABLE_DEPTH + 0.5} width={4} height={1.2} rx={0.3} fill={palette.steelDark} />
          <rect x={left} y={top} width={span} height={TABLE_DEPTH} rx={1.6} fill={palette.felt} />
          <rect x={left + RAIL} y={top + RAIL} width={span - RAIL * 2} height={TABLE_DEPTH - RAIL * 2} rx={0.6} fill={palette.slate} />
          <ellipse cx={left + span / 2} cy={top + TABLE_DEPTH / 2} rx={span / 2 - RAIL - 1} ry={TABLE_DEPTH / 2 - RAIL - 0.6} fill={palette.glint} opacity={0.22} />
          {[left + RAIL, left + span / 2, left + span - RAIL].flatMap((cx) =>
            [top + RAIL, top + TABLE_DEPTH - RAIL].map((cy) => <circle key={`${cx}:${cy}`} cx={cx} cy={cy} r={POCKET} fill={palette.roomDark} />)
          )}
          {table === 0 ? (
            <g>
              {[0, 1, 2].flatMap((row) =>
                Array.from({ length: row + 1 }, (_unused, index) => (
                  <circle
                    key={`${row}:${index}`}
                    cx={left + span * 0.62 + row * 1.5}
                    cy={top + TABLE_DEPTH / 2 + (index - row / 2) * 1.6}
                    r={0.7}
                    fill={(row + index) % 2 === 0 ? palette.sign : palette.rope}
                  />
                ))
              )}
              <circle cx={left + span * 0.28} cy={top + TABLE_DEPTH / 2} r={0.7} fill={palette.chalk} />
            </g>
          ) : (
            <path d={`M ${left + 4} ${top + TABLE_DEPTH - 3.4} L ${left + span - 5} ${top + 3.6}`} fill="none" stroke={palette.buff} strokeWidth={0.5} strokeLinecap="round" />
          )}
        </g>
      ))}
    </g>
  );
};
