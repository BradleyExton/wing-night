import { resolveBrawlCrewBillShare, type BrawlCrewBlock, type BrawlCrewFrame } from "@wingnight/shared";

import { useStreetValue, type CrewStreet } from "../../../useCrewFrame/index.js";

/** How finely the wall redraws the wallet: the burning note in twentieths, the lit line by the second. */
const BURN_STEPS = 20;
const TICKS_PER_SECOND = 60;

export type WalletReading = {
  bills: number;
  billsMax: number;
  /** How much of the next bill to go is left, one down to nought. */
  burn: number;
  /** How much of the room's clock is left, one down to nought. */
  left: number;
};

/** The burning note's share at a frame, in the steps the wall redraws it at. Pure. */
export const resolveWalletBurn = (layout: Pick<BrawlCrewBlock, "backRoom" | "clockTicks"> | null, frame: Pick<BrawlCrewFrame, "tick"> | null): number => {
  if (layout === null || layout.backRoom === null || frame === null) {
    return 1;
  }

  return Math.ceil(resolveBrawlCrewBillShare(layout.backRoom, layout.clockTicks, frame.tick) * BURN_STEPS) / BURN_STEPS;
};

/** The share of the room's clock left at a frame, to the whole second. Pure. */
export const resolveWalletLeft = (layout: Pick<BrawlCrewBlock, "backRoom" | "clockTicks"> | null, frame: Pick<BrawlCrewFrame, "tick"> | null): number => {
  if (layout === null || layout.backRoom === null || frame === null || layout.clockTicks <= 0) {
    return 1;
  }

  const secondsLeft = Math.ceil(Math.max(0, layout.clockTicks - frame.tick) / TICKS_PER_SECOND);

  return secondsLeft / (layout.clockTicks / TICKS_PER_SECOND);
};

/**
 * His wallet as the wall shows it, off the street this screen is drawing — or null on a block
 * that is not the back room. A block still on the line has no frame: the wallet is shown full, so
 * the room has seen the clock before it starts. Each value is read by itself and only re-renders
 * when it changes: a bill a song, the burn every half second, the line once a second.
 */
export const useWallet = (street: CrewStreet, layout: BrawlCrewBlock | null): WalletReading | null => {
  const billsLeft = useStreetValue(street, (frame) => frame?.backRoom?.billsLeft ?? null);
  const burn = useStreetValue(street, (frame) => resolveWalletBurn(layout, frame));
  const left = useStreetValue(street, (frame) => resolveWalletLeft(layout, frame));
  const room = layout?.backRoom ?? null;

  return room === null ? null : { bills: billsLeft ?? room.bills, billsMax: room.bills, burn, left };
};
