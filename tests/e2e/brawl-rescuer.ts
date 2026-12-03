import type { Page } from "@playwright/test";

// A scripted player for the back room at Crossover's (docs/minigames/brawl-crew-spec.md §5), for the
// one spec that plays an extraction end to end. She plays the tablet's own hen the way a person at
// a keyboard would: she reads the street off the tablet's scene — the sim's numbers every figure
// carries for a harness — and holds W A S D and Space.
//
// The page's clock is the test's (`page.clock`), stepped a twentieth of a second at a time between
// her decisions. The fight is stepped off `Date.now()` and drawn off `performance.now()` and
// `requestAnimationFrame`, so a clock the test owns makes the same fight every run however busy
// the machine is; on the wall clock a loaded machine starves the script and she goes down.

/** Where her thumbs are: a step along the room, a step across it, and the peck. */
type Thumbs = { x: -1 | 0 | 1; z: -1 | 0 | 1; peck: boolean };

type Reading = Thumbs & {
  outcome: string;
  sleeper: string | null;
  isMarked: boolean;
  dancersUp: number;
  staffOut: number;
  bills: number;
};

/** What the run saw on its way, for the spec to assert on. */
export type RescueRun = {
  outcome: string;
  bills: number;
  playedMs: number;
  /** Every state the sleeper was drawn in, in the order first seen. */
  sleeperStates: string[];
  /** The carrier's chip in the sign was marked while he was on her back. */
  sawCarrierMarked: boolean;
  sawDancersUp: boolean;
  sawStaff: boolean;
};

/** The clock between two decisions, and how many of them she waits once he is on her back. */
const STEP_MS = 50;
const SETTLE_STEPS = 6;
/** How many decisions she plays on after the screen first draws an ending: three tenths of a second. */
const ENDED_STEPS = 6;

// Runs in the page. `carriedSteps` is how many decisions in a row he has been on her back: the
// screen draws a tick or two ahead of the reducer, and a thumb that moves the instant the lift's
// ring closes restarts the count, so she takes a beat first, as a person does.
const readStreet = ({ carriedSteps, settleSteps }: { carriedSteps: number; settleSteps: number }): Reading | null => {
  const scene = document.querySelector<HTMLElement>("[data-brawl-street-mode] [data-brawl-scene]");
  const hen = scene?.querySelector<SVGGElement>('[data-brawl-hen="0"]') ?? null;

  if (scene === null || scene === undefined || hen === null) {
    return null;
  }

  type Figure = { x: number; z: number; state: string; kind: string };

  const BAND_BACK = 70;
  const sign = (value: number): -1 | 0 | 1 => (value > 0 ? 1 : value < 0 ? -1 : 0);
  const placeOf = (group: Element): { x: number; y: number } | null => {
    const match = /translate\(([-\d.]+)[ ,]+([-\d.]+)\)/.exec(group.getAttribute("transform") ?? "");

    return match === null ? null : { x: Number(match[1]), y: Number(match[2]) };
  };

  const henX = Number(hen.dataset.brawlX);
  const henZ = Number(hen.dataset.brawlZ);
  const body = Array.from(hen.children).find((child) => child.tagName === "g");
  const facing = /scale\(-/.test(body?.getAttribute("transform") ?? "") ? -1 : 1;
  const isUp = hen.dataset.brawlHenState === "up";

  const goons: Figure[] = Array.from(scene.querySelectorAll("[data-brawl-goon]")).flatMap((group) => {
    const place = placeOf(group);
    const drawn = group.querySelector("[data-brawl-goon-state]");
    const state = drawn?.getAttribute("data-brawl-goon-state") ?? "gone";

    return place === null || ["ko", "gone", "entering"].includes(state)
      ? []
      : [{ x: place.x, z: place.y, state, kind: drawn?.getAttribute("data-brawl-goon-kind") ?? "goose" }];
  });
  // The staff and the dancers who have got up. A dancer is a hen, drawn from her foot, so her
  // depth is her height on the page less the band's back edge.
  const house: Figure[] = Array.from(scene.querySelectorAll("[data-brawl-staff]")).flatMap((group) => {
    const place = placeOf(group);
    const state = group.getAttribute("data-brawl-staff-state") ?? "ko";
    const kind = group.getAttribute("data-brawl-staff-kind") ?? "staff";

    return place === null || state === "ko" || state === "couch"
      ? []
      : [{ x: place.x, z: kind === "dancer" ? place.y - BAND_BACK : place.y, state, kind }];
  });

  const sleeperGroup = scene.querySelector("[data-brawl-sleeper]");
  const sleeperPlace = sleeperGroup === null ? null : placeOf(sleeperGroup);
  const sleeper = sleeperGroup?.getAttribute("data-brawl-sleeper") ?? null;
  const isCarried = sleeper === "carried";
  const isCarrying = isCarried && carriedSteps > settleSteps;
  const isLocked = scene.dataset.brawlLocked === "true";

  const nearest = (figures: Figure[]): Figure | undefined => {
    const far = (figure: Figure): number => Math.abs(figure.x - henX) + 2 * Math.abs(figure.z - henZ);

    return figures.slice().sort((left, right) => far(left) - far(right))[0];
  };
  // Onto its line, turned to face it, into reach, then the beak: a helmet's cage is only up in
  // its honk.
  const fight = (target: Figure): Thumbs => {
    const dx = target.x - henX;
    const dz = target.z - henZ;
    const side = dx >= 0 ? 1 : -1;
    const isInReach = Math.abs(dx) <= 16;

    if (!isInReach || Math.abs(dz) > 5) {
      return { x: isInReach ? 0 : side, z: Math.abs(dz) > 2 ? sign(dz) : 0, peck: false };
    }

    if (facing !== side) {
      return { x: side, z: 0, peck: false };
    }

    return { x: 0, z: 0, peck: !(target.kind === "helmet" && (target.state === "approach" || target.state === "stunned")) };
  };
  const STAND: Thumbs = { x: 0, z: 0, peck: false };
  // Her peck with him on her back is how she puts him down.
  const PUT_DOWN: Thumbs = { x: 0, z: 0, peck: true };
  const CARRY: Thumbs = { x: 1, z: 0, peck: false };

  const decide = (): Thumbs => {
    if (!isUp || (isCarried && !isCarrying)) {
      return STAND;
    }

    const threat = nearest(house);

    if (threat !== undefined) {
      if (!isCarrying) {
        return fight(threat);
      }

      return Math.abs(threat.x - henX) < 40 ? PUT_DOWN : CARRY;
    }

    const goon = isLocked ? nearest(goons) : undefined;

    if (goon !== undefined) {
      return isCarrying ? PUT_DOWN : fight(goon);
    }

    if (isCarrying) {
      return CARRY;
    }

    if (sleeperPlace === null) {
      return CARRY;
    }

    // Over him and standing still is the lift.
    const dx = sleeperPlace.x - henX;
    const dz = sleeperPlace.y - BAND_BACK - henZ;

    return Math.abs(dx) <= 9 && Math.abs(dz) <= 4 ? STAND : { x: Math.abs(dx) > 7 ? sign(dx) : 0, z: Math.abs(dz) > 2 ? sign(dz) : 0, peck: false };
  };

  return {
    ...decide(),
    outcome: scene.dataset.brawlOutcome ?? "",
    sleeper,
    isMarked: document.querySelector("[data-brawl-crew-chip='0']")?.getAttribute("data-carrying") === "true",
    dancersUp: house.filter((figure) => figure.kind === "dancer").length,
    staffOut: house.filter((figure) => figure.kind === "staff").length,
    bills: Number(document.querySelector("[data-neon-marquee] [data-brawl-wallet]")?.getAttribute("data-brawl-wallet") ?? "NaN")
  };
};

/**
 * Plays the block in hand from the keyboard until it ends, on the page's installed clock
 * (`page.clock.install()` before the page loads, paused before the block starts). Every key is let
 * go before it returns, three tenths of a second into the ending's beat. `maxMs` is the block's
 * own time, not the wall's.
 */
export const playRescue = async (page: Page, maxMs: number): Promise<RescueRun> => {
  const down = new Set<string>();
  const hold = async (code: string, on: boolean): Promise<void> => {
    if (down.has(code) === on) {
      return;
    }

    if (on) {
      down.add(code);
      await page.keyboard.down(code);
    } else {
      down.delete(code);
      await page.keyboard.up(code);
    }
  };
  const press = async (thumbs: Thumbs): Promise<void> => {
    await hold("KeyD", thumbs.x > 0);
    await hold("KeyA", thumbs.x < 0);
    await hold("KeyS", thumbs.z > 0);
    await hold("KeyW", thumbs.z < 0);
    await hold("Space", thumbs.peck);
  };
  const run: RescueRun = { outcome: "", bills: Number.NaN, playedMs: 0, sleeperStates: [], sawCarrierMarked: false, sawDancersUp: false, sawStaff: false };
  let carriedSteps = 0;
  let endedSteps = 0;

  // The screen draws the ending a tick or two before the reducer has it, and thumbs lifted in
  // between would stop her short of the line in the fight that counts. So she plays on through
  // the ending for a few steps, as a person does, and only then lets go.
  while (endedSteps < ENDED_STEPS && run.playedMs < maxMs) {
    const reading = await page.evaluate(readStreet, { carriedSteps, settleSteps: SETTLE_STEPS });

    if (reading !== null) {
      carriedSteps = reading.sleeper === "carried" ? carriedSteps + 1 : 0;
      endedSteps = reading.outcome === "" ? 0 : endedSteps + 1;
      run.outcome = reading.outcome;
      run.bills = reading.bills;
      run.sawCarrierMarked = run.sawCarrierMarked || (reading.isMarked && reading.sleeper === "carried");
      run.sawDancersUp = run.sawDancersUp || reading.dancersUp > 0;
      run.sawStaff = run.sawStaff || reading.staffOut > 0;

      if (reading.sleeper !== null && !run.sleeperStates.includes(reading.sleeper)) {
        run.sleeperStates.push(reading.sleeper);
      }

      if (reading.outcome === "") {
        await press(reading);
      }
    }

    await page.clock.runFor(STEP_MS);
    run.playedMs += STEP_MS;
  }

  await press({ x: 0, z: 0, peck: false });

  return run;
};
