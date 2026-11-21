// His wallet hangs in the arena's top right corner, the wave meter's twin on the other side of
// the sky: the back room's clock, with a face on it (docs/minigames/brawl-crew-spec.md §5). The
// same dark, unfrosted plate as the meter, for the same reason — a blur over a picture that moves
// every frame is blurred again every frame.
export const plate =
  "group pointer-events-none absolute right-[clamp(0.6rem,1.2vw,1.4rem)] top-[clamp(0.6rem,1.4vh,1.4rem)] z-10 flex items-center gap-[clamp(0.6rem,1vw,1.2rem)] rounded-full bg-bg/80 px-[clamp(1rem,1.6vw,1.8rem)] py-[clamp(0.4rem,0.8vh,0.8rem)]";

export const label = "whitespace-nowrap text-[clamp(0.9rem,1.1vw,1.3rem)] font-extrabold uppercase tracking-[0.24em] text-mutedWarm";

export const bills = "flex items-center gap-[clamp(0.2rem,0.35vw,0.45rem)]";

// A bill still in the wallet is a green note; one that has gone to the stage is its dashed
// outline. The last one left throbs: under it the clock is the loudest thing on the wall.
export const bill =
  "block h-[clamp(1.3rem,2vw,2.4rem)] w-[clamp(0.8rem,1.2vw,1.45rem)] rounded-[3px] border-2 border-dashed border-text/40 transition-[background-color,border-color] duration-300 data-[state=left]:border-solid data-[state=left]:border-success data-[state=left]:bg-success/30 group-data-[brawl-wallet-last=true]:data-[state=left]:border-heat group-data-[brawl-wallet-last=true]:data-[state=left]:bg-heat/40 motion-safe:group-data-[brawl-wallet-last=true]:data-[state=left]:animate-pulse";

export const dollars =
  "whitespace-nowrap font-score text-[clamp(1.3rem,2vw,2.4rem)] font-extrabold leading-none text-gold group-data-[brawl-wallet-last=true]:text-heat";
