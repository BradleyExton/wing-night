import type {
  CrossoversPalette,
  QueensHotelPalette,
  SouldiersSkateShopPalette,
  SpiritCatcherPalette,
  StorefrontsPalette,
  TownClusterPalette,
  WaterfrontCondosPalette
} from "@wingnight/scenery";

// The street at night (DESIGN.md §2.11's licence for scene art, on the house tokens). Every value
// is a custom property the scene's root sets from the theme (`styles.ts`), because the scenery
// takes its colours as presentation attributes and a class cannot reach one. Drawing content, not
// chrome: the goons have their own class-name palette (`Goons/palette.ts`) and the hen is the
// team's colour.
export const brawlNight = {
  wall: "var(--bn-wall)",
  wallDark: "var(--bn-wall-dark)",
  buff: "var(--bn-buff)",
  buffDark: "var(--bn-buff-dark)",
  trim: "var(--bn-trim)",
  pane: "var(--bn-pane)",
  awning: "var(--bn-awning)",
  sign: "var(--bn-sign)",
  signInk: "var(--bn-sign-ink)",
  signGreen: "var(--bn-sign-green)",
  signGreenLight: "var(--bn-sign-green-light)",
  flag: "var(--bn-flag)",
  town: "var(--bn-town)",
  townDark: "var(--bn-town-dark)",
  townGlass: "var(--bn-town-glass)",
  steel: "var(--bn-steel)",
  steelDark: "var(--bn-steel-dark)",
  mound: "var(--bn-mound)",
  sidewalk: "var(--bn-sidewalk)",
  joint: "var(--bn-joint)",
  kerb: "var(--bn-kerb)",
  road: "var(--bn-road)",
  lane: "var(--bn-lane)",
  plank: "var(--bn-plank)",
  sand: "var(--bn-sand)",
  chalk: "var(--bn-chalk)",
  water: "var(--bn-water)",
  glint: "var(--bn-glint)",
  lamp: "var(--bn-lamp)",
  lampGlow: "var(--bn-lamp-glow)",
  post: "var(--bn-post)",
  moon: "var(--bn-moon)",
  star: "var(--bn-star)",
  shadow: "var(--bn-shadow)",
  room: "var(--bn-room)",
  roomDark: "var(--bn-room-dark)",
  roomLit: "var(--bn-room-lit)",
  tube: "var(--bn-tube)",
  tubeGlow: "var(--bn-tube-glow)",
  rope: "var(--bn-rope)",
  ropeGlow: "var(--bn-rope-glow)",
  felt: "var(--bn-felt)",
  slate: "var(--bn-slate)",
  bead: "var(--bn-bead)",
  blush: "var(--bn-blush)",
  velvet: "var(--bn-velvet)",
  velvetDark: "var(--bn-velvet-dark)",
  cab: "var(--bn-cab)",
  cabInk: "var(--bn-cab-ink)",
  brick: "var(--bn-brick)",
  brickDark: "var(--bn-brick-dark)",
  fascia: "var(--bn-fascia)",
  cedar: "var(--bn-cedar)",
  cedarLit: "var(--bn-cedar-lit)",
  block: "var(--bn-block)",
  blockDark: "var(--bn-block-dark)",
  concrete: "var(--bn-concrete)",
  pine: "var(--bn-pine)",
  pineDark: "var(--bn-pine-dark)",
  brass: "var(--bn-brass)",
  screen: "var(--bn-screen)",
  neon: "var(--bn-neon)",
  neonGlow: "var(--bn-neon-glow)"
} as const;

/** Crossover's from the front lot at night: dark brick, lit doors, and the pole sign in its own paint. */
export const NIGHT_CROSSOVERS: CrossoversPalette = {
  brick: brawlNight.brick,
  brickDark: brawlNight.brickDark,
  trim: brawlNight.trim,
  pane: brawlNight.pane,
  signRed: brawlNight.velvet,
  signYellow: brawlNight.sign,
  signLetter: brawlNight.lamp,
  signInk: brawlNight.roomDark,
  signBoard: brawlNight.chalk
};

/** Dunlop's fronts across the road, lit from inside: dark brick, warm panes, red awnings. */
export const NIGHT_STOREFRONTS: StorefrontsPalette = {
  brick: brawlNight.wall,
  brickDark: brawlNight.wallDark,
  buff: brawlNight.buff,
  buffDark: brawlNight.buffDark,
  trim: brawlNight.trim,
  pane: brawlNight.pane,
  awning: brawlNight.awning,
  cornice: brawlNight.trim
};

export const NIGHT_SOULDIERS: SouldiersSkateShopPalette = {
  brick: brawlNight.wall,
  brickDark: brawlNight.wallDark,
  trim: brawlNight.trim,
  pane: brawlNight.pane,
  signGreen: brawlNight.signGreen,
  signGreenLight: brawlNight.signGreenLight,
  signInk: brawlNight.signInk,
  signLetter: brawlNight.lamp
};

export const NIGHT_QUEENS: QueensHotelPalette = {
  buff: brawlNight.buff,
  buffDark: brawlNight.buffDark,
  trim: brawlNight.wallDark,
  pane: brawlNight.pane,
  cornice: brawlNight.trim,
  signLetter: brawlNight.sign,
  flag: brawlNight.flag
};

/** Downtown's far slabs and the twin condos, hazed into the dark. */
export const NIGHT_TOWN: TownClusterPalette & WaterfrontCondosPalette & SpiritCatcherPalette = {
  wall: brawlNight.town,
  wallDark: brawlNight.townDark,
  glass: brawlNight.townGlass,
  tower: brawlNight.wall,
  towerDark: brawlNight.wallDark,
  towerGlass: brawlNight.pane,
  roof: brawlNight.trim,
  steel: brawlNight.steel,
  steelDark: brawlNight.steelDark,
  mound: brawlNight.mound
};

// The per-player marker colours the wall, the crew strip and each phone's pad agree on: one a
// slot, in the order the crew stepped out. Five hens in one team colour are told apart by head,
// ring and name, so the ring has to be a colour of its own; these are the scene's only literals.
export const CREW_SLOT_COLOURS = ["#f97316", "#22d3ee", "#a3e635", "#e879f9", "#facc15", "#f87171", "#93c5fd", "#fdba74"] as const;

/** A slot's colour; null is a player who has not stepped out. */
export const resolveCrewSlotColour = (slot: number | null): string => {
  return slot === null ? CREW_UNSEATED_COLOUR : (CREW_SLOT_COLOURS[slot % CREW_SLOT_COLOURS.length] ?? CREW_SLOT_COLOURS[0]);
};

const CREW_UNSEATED_COLOUR = "#8f8a99";

/** The pad's two inks on a phone: its resting marks, and the mark under a thumb that is down. */
export const crewPadInk = { dim: CREW_UNSEATED_COLOUR, ink: "#f7f3ea" } as const;
