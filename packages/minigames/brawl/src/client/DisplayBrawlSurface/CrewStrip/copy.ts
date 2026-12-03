const NAME = (playerName: string | null, slot: number): string => playerName ?? `P${slot + 1}`;

export const crewStripCopy = {
  name: NAME,
  down: "Down!",
  away: "zzz",
  carrying: "Has him",
  // The one line under a hen's head: what a teammate most needs to know about her right now.
  line: (playerName: string | null, slot: number, state: "up" | "down" | "away", carrying: boolean): string => {
    if (state === "down") {
      return "Down!";
    }

    if (state === "away") {
      return "zzz";
    }

    return carrying ? "Has him" : NAME(playerName, slot);
  },
  heart: "♥",
  star: "★",
  heartsLabel: (hearts: number): string => `${hearts} ${hearts === 1 ? "heart" : "hearts"}`
} as const;
