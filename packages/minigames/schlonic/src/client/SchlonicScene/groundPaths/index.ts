import type { SchlonicZone } from "@wingnight/shared";
import { SCHLONIC_WORLD } from "@wingnight/shared";

/**
 * The zone's ground as drawable paths. The sim reads the ground as a heightfield with holes in
 * it; this is the same ground as an outline, cut into one run per stretch of solid floor so a
 * pit is a real gap with two lips rather than a hole painted onto a continuous shape.
 *
 * Geometry only, in world units, and built once per zone: the scene scrolls it with a transform
 * and never rebuilds it.
 */
export type GroundSegment = {
  /** The riding surface, for the sidewalk's sunlit lip along the top. */
  topPath: string;
  /** The same run closed down to the bottom of the box, for the subgrade underneath. */
  fillPath: string;
  /** A band following the surface down, for the sidewalk's concrete slabs. */
  sidewalkPath: string;
  /** The band under the sidewalk, for the checkerboard of brick pavers (Green Hill's, DESIGN.md §10.9). */
  checkerPath: string;
  fromX: number;
  toX: number;
};

/** How deep the sidewalk's concrete runs before the pavers under it show. */
export const SIDEWALK_DEPTH = 6;
/** How deep the checkered band of pavers runs under the sidewalk before the plain subgrade. */
export const CHECKER_DEPTH = 10;

const round = (value: number): number => Math.round(value * 100) / 100;

/** The heightfield read straight, with no regard for holes — the pits are cut in afterwards. */
const solidGroundY = (heights: readonly number[], x: number): number => {
  const position = x / SCHLONIC_WORLD.sampleStep;
  const sample = Math.floor(position);
  const last = heights.length - 1;

  if (sample < 0) {
    return heights[0] ?? SCHLONIC_WORLD.groundBaseY;
  }

  if (sample >= last) {
    return heights[last] ?? SCHLONIC_WORLD.groundBaseY;
  }

  const from = heights[sample] ?? SCHLONIC_WORLD.groundBaseY;
  const to = heights[sample + 1] ?? from;

  return from + (to - from) * (position - sample);
};

const toSegment = (points: readonly { x: number; y: number }[], bottomY: number): GroundSegment | null => {
  const first = points[0];
  const last = points[points.length - 1];

  if (first === undefined || last === undefined || points.length < 2) {
    return null;
  }

  const topPath = `M ${points.map((point) => `${round(point.x)} ${round(point.y)}`).join(" L ")}`;

  // The surface followed down by `depth`, as a line to draw on to from the other edge of a band.
  const edge = (depth: number, direction: "along" | "back", move: "M" | "L"): string => {
    const run = direction === "along" ? points : [...points].reverse();

    return run.map((point, index) => `${index === 0 ? move : "L"} ${round(point.x)} ${round(point.y + depth)}`).join(" ");
  };

  return {
    topPath,
    fillPath: `${topPath} L ${round(last.x)} ${bottomY} L ${round(first.x)} ${bottomY} Z`,
    sidewalkPath: `${topPath} ${edge(SIDEWALK_DEPTH, "back", "L")} Z`,
    checkerPath: `${edge(SIDEWALK_DEPTH, "along", "M")} ${edge(SIDEWALK_DEPTH + CHECKER_DEPTH, "back", "L")} Z`,
    fromX: first.x,
    toX: last.x
  };
};

/**
 * @param runOut How far past the last sample to keep drawing, in world units. The sim's ground
 * runs level forever past its last sample, but the drawing used to stop there — one chunk past
 * the post, with most of a screen still showing — so a cleared run ended on a cliff edge into
 * the road. The scene asks for a screen's worth; the geometry itself defaults to none.
 */
export const resolveGroundSegments = (
  zone: SchlonicZone,
  bottomY: number = SCHLONIC_WORLD.height,
  runOut = 0
): GroundSegment[] => {
  const step = SCHLONIC_WORLD.sampleStep;
  const lips = new Set(zone.pits.map((pit) => pit.fromX));
  const resumes = new Set(zone.pits.map((pit) => pit.toX));
  const lastSampleX = (zone.heights.length - 1) * step;
  const runOutXs = Array.from({ length: Math.ceil(runOut / step) }, (_unused, index) => {
    return lastSampleX + (index + 1) * step;
  });
  const xs = [
    ...new Set([
      ...zone.heights.map((_unused, sample) => sample * step),
      ...runOutXs,
      ...zone.pits.flatMap((pit) => [pit.fromX, pit.toX])
    ])
  ].sort((left, right) => left - right);
  const isInsideAPit = (x: number): boolean => {
    return zone.pits.some((pit) => x > pit.fromX && x < pit.toX);
  };
  const segments: GroundSegment[] = [];
  let points: { x: number; y: number }[] = [];

  const close = (): void => {
    const segment = toSegment(points, bottomY);

    if (segment !== null) {
      segments.push(segment);
    }

    points = [];
  };

  for (const x of xs) {
    if (isInsideAPit(x)) {
      continue;
    }

    if (resumes.has(x) && points.length > 0) {
      close();
    }

    points.push({ x, y: solidGroundY(zone.heights, x) });

    if (lips.has(x)) {
      close();
    }
  }

  close();

  return segments;
};
