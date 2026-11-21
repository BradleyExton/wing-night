import type { BrawlCrewOutcome } from "@wingnight/shared";

import type { BrawlSetting } from "../../CrewScene/Backdrop/index.js";

export const beatCalloutCopy = {
  setting: {
    dunlop: "Dunlop Street",
    waterfront: "The waterfront",
    beach: "Centennial Beach",
    backRoom: "Crossover's"
  } satisfies Record<BrawlSetting, string>,
  // The same three, as they read in the middle of a sentence.
  settingNext: {
    dunlop: "Dunlop Street",
    waterfront: "the waterfront",
    beach: "Centennial Beach",
    backRoom: "Crossover's, by cab"
  } satisfies Record<BrawlSetting, string>,
  lead: {
    cleared: (setting: string): string => setting,
    wipe: (): string => "Everybody down",
    timeout: (setting: string): string => setting
  } satisfies Record<BrawlCrewOutcome, (setting: string) => string>,
  line: {
    cleared: "Block clear!",
    wipe: "Into the bay!",
    timeout: "Time!"
  } satisfies Record<BrawlCrewOutcome, string>,
  // The back room's own three endings: the cab, the couch, the bins (brawl-crew-spec.md §5).
  roomLine: {
    cleared: "He's in the cab!",
    wipe: "Out with the bins!",
    timeout: "Wallet's empty!"
  } satisfies Record<BrawlCrewOutcome, string>,
  lastLead: "Last block",
  lastLine: "Street clear!",
  next: (setting: string, onTablet: boolean): string =>
    onTablet ? `Next: ${setting} — start it on the tablet` : `Next: ${setting} — first thumb starts it`
} as const;
