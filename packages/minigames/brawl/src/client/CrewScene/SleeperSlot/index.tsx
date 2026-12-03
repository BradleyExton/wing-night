import { memo, useCallback, useRef } from "react";
import { CharacterFigure } from "@wingnight/cast";
import { BRAWL_CREW_WORLD } from "@wingnight/shared";

import type { HenFigure } from "../../resolveHenFigure/index.js";
import { HEN_FIGURE_TRANSFORM, resolveHenBodyTransform } from "../henPose/index.js";
import { brawlNight } from "../palette.js";
import type { SleeperPaint } from "../roomPaint/index.js";
import { sleeperSlotCopy } from "./copy.js";
import * as styles from "./styles.js";

export type SleeperRefs = {
  root: SVGGElement | null;
  body: SVGGElement | null;
  shadow: SVGEllipseElement | null;
  ring: SVGCircleElement | null;
  tag: SVGTextElement | null;
};

const round2 = (value: number): string => `${Math.round(value * 100) / 100}`;

const setIfChanged = (element: Element | null, name: string, value: string): void => {
  if (element !== null && element.getAttribute(name) !== value) {
    element.setAttribute(name, value);
  }
};

/** The lift's ring is the revive's: the same radius, the same place over the body it closes round. */
const RING_RADIUS = 10;
const RING_LIFT = 6;
const RING_LENGTH = 2 * Math.PI * RING_RADIUS;
const TAG_LIFT = BRAWL_CREW_WORLD.henHeight + 3;

/**
 * One frame of the sleeper, written straight onto the DOM, the way a hen's is (`../HenSlot`). He
 * also carries the sim's numbers for a harness: where he is, and whether he is on the couch, on
 * the floor, being dragged or on somebody's back.
 */
export const paintSleeper = (refs: SleeperRefs | null | undefined, paint: SleeperPaint): void => {
  if (refs === null || refs === undefined) {
    return;
  }

  refs.root?.setAttribute("transform", `translate(${round2(paint.x)} ${round2(paint.groundY)})`);
  setIfChanged(refs.root, "data-brawl-x", round2(paint.x));
  setIfChanged(refs.root, "data-brawl-sleeper", paint.state);
  setIfChanged(refs.body, "transform", resolveHenBodyTransform({ facing: paint.facing, lift: paint.lift }));
  setIfChanged(refs.body, "opacity", `${paint.opacity}`);
  setIfChanged(refs.shadow, "opacity", paint.lift > 0 ? "0" : "0.45");
  setIfChanged(refs.ring, "display", paint.ring > 0 ? "inline" : "none");

  if (paint.ring > 0) {
    setIfChanged(refs.ring, "stroke-dasharray", `${round2(paint.ring * RING_LENGTH)} ${round2(RING_LENGTH)}`);
  }

  setIfChanged(refs.tag, "x", round2(paint.tagX - paint.x));
  setIfChanged(refs.tag, "y", round2(-TAG_LIFT - paint.lift - paint.tagRise));
};

type SleeperSlotProps = {
  figure: HenFigure;
  register: (refs: SleeperRefs | null) => void;
};

/**
 * The body the back room is about (docs/minigames/brawl-crew-spec.md §5): his own cast hen, in
 * his own team's colour when he has one, out cold in the cast's `ko` pose wherever he is — on the
 * couch, on the floor, or across the back of whoever has him. The ring that closes round a downed
 * hen closes round him while somebody stands over him: lifting him is the revive. Mounted once a
 * block and placed every frame through its refs by `paintSleeper`.
 */
export const SleeperSlot = memo(({ figure, register }: SleeperSlotProps): JSX.Element => {
  const refs = useRef<SleeperRefs>({ root: null, body: null, shadow: null, ring: null, tag: null });
  const attach = useCallback(
    (element: SVGGElement | null): void => {
      refs.current.root = element;
      register(element === null ? null : refs.current);
    },
    [register]
  );

  return (
    <g ref={attach} data-brawl-sleeper="couch" data-brawl-x="0">
      <ellipse
        ref={(element): void => {
          refs.current.shadow = element;
        }}
        cx={0}
        cy={0.4}
        rx={7.5}
        ry={1.6}
        fill={brawlNight.shadow}
        opacity={0.45}
      />
      <g
        ref={(element): void => {
          refs.current.body = element;
        }}
        className={figure.fillClassName}
        transform={resolveHenBodyTransform({ facing: 1 })}
      >
        <g transform={HEN_FIGURE_TRANSFORM}>
          <CharacterFigure appearance={figure.appearance} apparel={figure.apparel} silhouette={figure.silhouette} pose="ko" />
        </g>
      </g>
      <circle
        ref={(element): void => {
          refs.current.ring = element;
        }}
        cx={0}
        cy={-RING_LIFT}
        r={RING_RADIUS}
        fill="none"
        stroke={brawlNight.chalk}
        strokeWidth={1.4}
        strokeLinecap="round"
        transform={`rotate(-90 0 ${-RING_LIFT})`}
        display="none"
        data-brawl-lift=""
      />
      <text
        ref={(element): void => {
          refs.current.tag = element;
        }}
        className={styles.tag}
        x={0}
        y={-TAG_LIFT}
        textAnchor="middle"
        data-brawl-sleeper-tag=""
      >
        {sleeperSlotCopy.tag(figure.playerName ?? "")}
      </text>
    </g>
  );
});

SleeperSlot.displayName = "SleeperSlot";
