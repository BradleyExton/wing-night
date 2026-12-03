import type { BrawlPlayerFigure } from "@wingnight/shared";

import { resolveCrewSlotColour } from "../../CrewScene/palette.js";
import { readyBeatCopy } from "./copy.js";
import * as styles from "./styles.js";

type ReadyBeatProps = {
  /** The team's players, in roster order. */
  roster: readonly BrawlPlayerFigure[];
  /** The slot of each player who has stepped out, by player id. */
  slotByPlayerId: Readonly<Record<string, number>>;
  /** Whether this turn is on phones at all: a tablet's turn has nobody to wait for. */
  onPhones: boolean;
  /** Whose block it is on the tablet: the next player in roster order. */
  tabletPlayerName: string | null;
  /** The first block is the host's to start; a later one is the first thumb's. */
  isFirstBlock: boolean;
  /** Who is asleep in the back room, when the block on the line is the back room: the plate says what it is for. */
  sleeperName?: string | null;
};

/**
 * The ready beat (docs/minigames/brawl-crew-spec.md §0.3, §0.7): the room watches the team
 * assemble. Each hen that steps out walks onto the street below; this plate over the sky says
 * who is out — in her slot's colour, the colour her ring and her phone already are — and names
 * the players who are not — and, at the back room's door, who is asleep in there and what the
 * block is for, so the first team to play it has read the rule before the clock starts
 * (principles §16) — and nothing else moves until Start. Stepping out is the commit, in
 * public, one player at a time (principles §2).
 */
export const ReadyBeat = ({ roster, slotByPlayerId, onPhones, tabletPlayerName, isFirstBlock, sleeperName = null }: ReadyBeatProps): JSX.Element => {
  const out = roster.filter((figure) => slotByPlayerId[figure.playerId] !== undefined).length;
  const rescue = sleeperName === null ? null : (
    <p className={styles.rescue} data-brawl-ready-sleeper="">
      {readyBeatCopy.rescue(sleeperName)}
    </p>
  );

  if (!onPhones) {
    return (
      <div className={styles.plate} data-brawl-ready="tablet">
        <span className={styles.lead}>{readyBeatCopy.tabletLead}</span>
        <p className={styles.line}>{readyBeatCopy.tabletLine(tabletPlayerName)}</p>
        {rescue}
      </div>
    );
  }

  return (
    <div className={styles.plate} data-brawl-ready="phones" data-brawl-ready-out={out}>
      <span className={styles.lead}>{readyBeatCopy.lead(out, roster.length)}</span>
      <ul className={styles.names}>
        {roster.map((figure) => {
          const slot = slotByPlayerId[figure.playerId];

          return (
            <li key={figure.playerId} className={styles.name} data-brawl-ready-player={figure.playerId} data-out={slot === undefined ? "false" : "true"}>
              <svg className={styles.dot} viewBox="0 0 10 10" aria-hidden="true">
                <circle cx={5} cy={5} r={3.6} fill={slot === undefined ? "none" : resolveCrewSlotColour(slot)} stroke={resolveCrewSlotColour(slot ?? null)} strokeWidth={1.4} />
              </svg>
              {figure.name}
            </li>
          );
        })}
      </ul>
      {rescue}
      <span className={styles.hint}>{readyBeatCopy.hint(out, roster.length, isFirstBlock)}</span>
    </div>
  );
};
