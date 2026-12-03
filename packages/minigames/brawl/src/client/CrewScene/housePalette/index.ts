import { brawlGoonPalette, type BrawlGoonPalette } from "../Goons/index.js";

// What Crossover's own geese wear (docs/minigames/brawl-crew-spec.md §5). Both are the street's
// goose with the palette swapped, so who works here is told from who merely walked in by colour
// alone, and no drawing is copied.

// The staff: a black waistcoat with a red back.
export const STAFF_PALETTE: BrawlGoonPalette = { ...brawlGoonPalette, feather: "fill-surface", featherDark: "fill-danger", rim: "stroke-muted" };

// The bouncer, who is the boss indoors: a black T-shirt, back and front, under the same red eye
// and gold chain. Outlined in the warm dim rim, because black on a dark room has no edge.
export const BOUNCER_PALETTE: BrawlGoonPalette = {
  ...brawlGoonPalette,
  feather: "fill-surface",
  featherDark: "fill-bg",
  stroke: "stroke-mutedWarmDim",
  rim: "stroke-muted"
};
