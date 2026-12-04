// His wallet sits in the sign's clock slot (DESIGN.md §2.2.4): the back room's clock, with a face on
// it (docs/minigames/brawl-crew-spec.md §5). No plate and no blur — it is one more thing lit on the
// sign, sized in `vw` like the sign's own type.
export const plate = "group flex items-center gap-[clamp(0.5rem,0.9vw,1.1rem)]";

export const label = "whitespace-nowrap text-[clamp(0.8rem,1.05vw,1.15rem)] font-extrabold uppercase tracking-[0.24em] text-mutedWarm";

export const bills = "flex items-center gap-[clamp(0.2rem,0.35vw,0.45rem)]";

// A bill still in the wallet is a green note; one that has gone to the stage is its dashed
// outline. The last one left is hot and throbs: under it the clock is the loudest thing on the wall.
export const bill =
  "relative block h-[clamp(1.6rem,2.6vw,3.1rem)] w-[clamp(1rem,1.55vw,1.85rem)] rounded-[3px] border-2 border-dashed border-text/40 transition-[background-color,border-color] duration-300 data-[state=left]:border-solid data-[state=left]:border-success data-[state=left]:bg-success/35 group-data-[brawl-wallet-last=true]:data-[state=left]:border-heat group-data-[brawl-wallet-last=true]:data-[state=left]:bg-heat/45 motion-safe:group-data-[brawl-wallet-last=true]:data-[state=left]:animate-pulse";

// The part of the next note that has burnt away, from its top edge down, with the ember along the
// line it has reached. Only its height ever changes.
export const burnt =
  "absolute inset-x-0 top-0 block rounded-t-[1px] border-b-2 border-heat bg-bg/85 shadow-[0_2px_8px_theme(colors.heat)] transition-[height] duration-500 ease-linear";

// The burnt share of the note: a height no class can carry.
export const applyBurnt =
  (left: number) =>
  (element: HTMLSpanElement | null): void => {
    if (element !== null) {
      element.style.height = `${Math.round((1 - Math.min(1, Math.max(0, left))) * 100)}%`;
    }
  };

// The note that has just gone, leaving the sign for the stage below it (`bill-fly`, index.css).
// It ends invisible and holds there; with motion reduced it is simply not drawn.
export const flown =
  "pointer-events-none absolute inset-[-2px] z-30 block rounded-[3px] border-2 border-success bg-success/60 opacity-0 motion-safe:animate-[bill-fly_1100ms_ease-in_both]";

export const dollars =
  "whitespace-nowrap font-score text-[clamp(1.5rem,2.4vw,2.9rem)] font-extrabold leading-none text-gold origin-right transition-transform duration-300 [text-shadow:0_0_8px_theme(colors.gold/60%)] group-data-[brawl-wallet-last=true]:scale-125 group-data-[brawl-wallet-last=true]:text-heat";

// The lit length in the sign's track: the house clock line's own look, so the room reads it as the
// clock it is. Gold at the live end to `heat` at the spent one; all `heat` and pulsing under the
// last bill.
const lineBase = "absolute inset-y-[2px] left-[2px] max-w-[calc(100%-4px)] rounded-full transition-[width] duration-1000 ease-linear";

export const line = `${lineBase} bg-gradient-to-r from-heat via-primary via-30% to-gold shadow-[0_0_8px_theme(colors.primary),0_0_22px_theme(colors.primary),0_0_44px_theme(colors.primary/50%)]`;

export const lineLast = `${lineBase} bg-heat shadow-[0_0_10px_theme(colors.heat),0_0_30px_theme(colors.heat)] motion-safe:animate-[heatpulse_0.65s_ease-in-out_infinite]`;

export const lineTip =
  "absolute -bottom-[4px] -right-[4px] -top-[4px] w-[8px] rounded-[4px] bg-text shadow-[0_0_10px_theme(colors.text),0_0_26px_theme(colors.text),0_0_40px_theme(colors.primary)]";

// The share of the clock still lit: a width no class can carry.
export const applyLineWidth =
  (left: number) =>
  (element: HTMLDivElement | null): void => {
    if (element !== null) {
      element.style.width = `${Math.round(Math.min(1, Math.max(0, left)) * 1000) / 10}%`;
    }
  };
