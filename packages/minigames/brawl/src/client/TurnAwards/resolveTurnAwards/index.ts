import type { BrawlCrewBackRoomTally, BrawlCrewHenStats, BrawlPlayerFigure } from "@wingnight/shared";

/**
 * What the turn names people for (principles §11, 24): the crew's own numbers. The last two are
 * the back room's — who carried the sleeper furthest toward the door, and who dropped him most —
 * and are nobody's on a turn that ended on the beach.
 */
export type TurnAwardKind = "geese" | "revives" | "carried" | "hauled" | "fumbled";

/** One player's numbers over a turn: the street's, and the back room's when the turn had one. */
type TurnStats = BrawlCrewHenStats & Partial<BrawlCrewBackRoomTally>;

export type TurnAward = {
  kind: TurnAwardKind;
  /** Whoever holds it, in roster order: more than one on a tie. */
  winners: BrawlPlayerFigure[];
  value: number;
};

const VALUE_OF: Record<TurnAwardKind, (stats: TurnStats) => number> = {
  geese: (stats) => stats.goons,
  revives: (stats) => stats.revives,
  carried: (stats) => stats.downs,
  hauled: (stats) => stats.carried ?? 0,
  fumbled: (stats) => stats.drops ?? 0
};

const KINDS: readonly TurnAwardKind[] = ["geese", "revives", "carried", "hauled", "fumbled"];

/**
 * The turn's results card, as who to name: most geese put down, most teammates got back up, and
 * most often carried (went down the most) — and after the back room, who carried him furthest and
 * who dropped him most. An award nobody scored on is not given — a crew that
 * never went down has nobody to tease — and a tie names everyone in it, unless it is the whole
 * crew, which is nobody's award (a wipe carries all of them once). Only players who were on the
 * street are counted; the house hen is on no card. Pure.
 */
export const resolveTurnAwards = (
  turnStats: Readonly<Record<string, TurnStats>> | null,
  roster: readonly BrawlPlayerFigure[]
): TurnAward[] => {
  if (turnStats === null) {
    return [];
  }

  const played = roster.filter((figure) => turnStats[figure.playerId] !== undefined);

  return KINDS.flatMap((kind): TurnAward[] => {
    const valueOf = (figure: BrawlPlayerFigure): number => {
      const stats = turnStats[figure.playerId];

      return stats === undefined ? 0 : VALUE_OF[kind](stats);
    };
    const value = Math.max(0, ...played.map(valueOf));
    const winners = played.filter((figure) => valueOf(figure) === value);

    // Nobody scored, or the whole crew tied: there is nobody to single out.
    return value === 0 || (played.length > 1 && winners.length === played.length) ? [] : [{ kind, winners, value }];
  });
};
