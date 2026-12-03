import { CharacterFigure, resolveCharacterGrooveClassName, resolvePlayerAppearance, type CharacterPose } from "@wingnight/cast";

import { HEN_FIGURE_TRANSFORM } from "../henPose/index.js";
import * as styles from "./styles.js";

// Crossover's own hens. The pole sign has said HENS HENS HENS since Dunlop Dash: two of them work
// the stage and two are on the couch with the sleeper. Each is a cast bird hashed off her stage
// name, so she has her own shape and her own footwork, and nobody's head.
const HOUSE = ["Stage Left", "Stage Right", "Couch Left", "Couch Right"].map((name) => ({
  appearance: resolvePlayerAppearance({ name }),
  groove: resolveCharacterGrooveClassName(name)
}));

/** Which of the house's hens is which: the stage has the first two, the couch the two after. */
export const HOUSE_DANCER_STAGE = 0;
export const HOUSE_DANCER_COUCH = 2;

/**
 * One of the house's hens in the cast's own figure units, her foot on the origin: the caller
 * stands her somewhere and sizes her (`../henPose`'s `resolveHenBodyTransform`). `dance` is the
 * cast's free-running jig, on her own clock.
 */
export const HouseDancer = ({ index, pose }: { index: number; pose: CharacterPose }): JSX.Element => {
  const hen = HOUSE[index % HOUSE.length] ?? HOUSE[0];

  return (
    <g className={`${styles.dancer} ${hen?.groove ?? ""}`} transform={HEN_FIGURE_TRANSFORM} data-brawl-dancer="">
      {hen !== undefined && <CharacterFigure appearance={hen.appearance} pose={pose} />}
    </g>
  );
};
