import { createDevManifest } from "@wingnight/minigames-core";

// No content file: the street is seeded from the rules, on the same seed the sample rules use, so
// the sandbox street is the night's street. Three blocks, and a sleeper: Dunlop Street, the
// waterfront, then the back room at Crossover's (docs/minigames/brawl-crew-spec.md §5), so the
// finale can be played here — Skip block walks to it. He is named and on nobody's team, so every
// sandbox team rescues him; the committed sample pack names nobody and ends on the beach.
export const brawlDevManifest = createDevManifest({
  rules: { blocksPerTurn: 3, courseSeed: 20261001, sleeper: { name: "The Regular" } },
  content: null
});
