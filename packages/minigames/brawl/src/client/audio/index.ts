import {
  createSoundboard,
  playNoise,
  playTone,
  type CueRig,
  type CueTable,
  type CueVoice,
  type Soundboard,
  type SoundboardOptions
} from "@wingnight/audio";

/**
 * BRAWL's soundboard: the street's noises, as a table of voices for the house board
 * (`@wingnight/audio`). The TV's board, never a phone's and never the tablet's beside a TV: the
 * display is the room's speaker (the tablet only sounds when it is the whole game, `solo`). Everything here is best-effort and
 * silent when it cannot sound.
 */
export type BrawlCueName =
  | "peck"
  | "land"
  | "clank"
  | "honk"
  | "hiss"
  | "hurt"
  | "ko"
  | "dunk"
  | "splash"
  | "bump"
  | "wing"
  | "down"
  | "revive"
  | "go"
  | "clean"
  | "handoff"
  | "bay"
  | "bell"
  | "boss"
  | "till"
  | "snore"
  | "cab"
  | "bins";

export const BRAWL_CUE_NAMES: readonly BrawlCueName[] = [
  "peck",
  "land",
  "clank",
  "honk",
  "hiss",
  "hurt",
  "ko",
  "dunk",
  "splash",
  "bump",
  "wing",
  "down",
  "revive",
  "go",
  "clean",
  "handoff",
  "bay",
  "bell",
  "boss",
  "till",
  "snore",
  "cab",
  "bins"
];

// The pack folder its recorded takes live in: `assets/sfx/brawl/honk-1.mp3` is a take of `honk`.
// A cue with none keeps its synthesis.
export const BRAWL_SFX_FOLDER = "brawl";

// Music-friendly: loud enough to read across a room over a playlist, quiet enough that a hen
// mashing the peck zone is a run of ticks and not a nag.
export const BRAWL_MASTER_GAIN = 0.25;

/**
 * The shortest gap between two soundings of the same cue. `peck` is the tightest: the right
 * thumb mashes the zone at a handful a second, and each tick should be heard as one; `land` is
 * the same peck connecting, a beat behind it, and `clank` the same peck bouncing off a helmet,
 * as tight as the mash that makes it; `bump` is a bowled goon landing, and a shove through a
 * queue is several on one tick, heard as one thud; the beats that are told twice (the mirror's
 * outcome and the surface's hold, a beat apart) collapse into one sounding. `splash` is a goon
 * into the bay — the beat's own splash voice, on a gap of its own so a dunk never swallows the
 * bay beat's.
 */
export const BRAWL_CUE_MIN_GAP_MS: Record<BrawlCueName, number> = {
  peck: 60,
  land: 90,
  clank: 80,
  honk: 500,
  hiss: 500,
  hurt: 250,
  ko: 1200,
  dunk: 300,
  splash: 300,
  bump: 120,
  wing: 400,
  // A hen going down and a hen getting up are each a moment the whole room should hear, and two
  // of them a breath apart are two moments.
  down: 350,
  revive: 350,
  go: 900,
  clean: 900,
  handoff: 900,
  bay: 1500,
  bell: 1500,
  boss: 2500,
  // The back room's four. A bill goes once a song; he is put down as often as a thumb slips, and
  // one snore covers a flurry of it; the cab and the bins are endings, told twice like the others.
  till: 800,
  snore: 1500,
  cab: 2500,
  bins: 2500
};

/**
 * `honk`'s `intensity` is the goose's heft, 0..1: the larger the bird, the lower and longer the
 * honk. A common goon is this much of the way up; the boss passes 1. The board's default
 * intensity is 1, so a caller sounding an ordinary goose names this and does not leave it out.
 */
export const BRAWL_HONK_GOON_INTENSITY = 0.3;

/** Pure: the honk's first-note pitch for a goose of this heft, falling from 560 Hz to 250 Hz. */
export const resolveHonkHz = (heft: number): number => {
  const share = Math.min(1, Math.max(0, heft));

  return 560 - share * 310;
};

/** Pure: a heavier goose holds each note longer, 0.14 s for a goon up to 0.28 s for the boss. */
export const resolveHonkSeconds = (heft: number): number => {
  const share = Math.min(1, Math.max(0, heft));

  return 0.14 + share * 0.14;
};

// One nasal note of the goose: a saw with a square a fifth above it for the reedy edge, dropping
// fast from the attack down to the body of the note.
const playHonkNote = (rig: CueRig, startAt: number, hz: number, seconds: number): void => {
  playTone(rig, { startAt, durationSeconds: seconds, type: "sawtooth", fromHz: hz * 1.35, toHz: hz * 0.8, peak: 0.26, attackSeconds: 0.012 });
  playTone(rig, { startAt, durationSeconds: seconds, type: "square", fromHz: hz * 2.02, toHz: hz * 1.6, peak: 0.08, attackSeconds: 0.012 });
  playNoise(rig, { startAt, durationSeconds: seconds * 0.8, peak: 0.07, filterType: "bandpass", fromHz: hz * 3, q: 2 });
};

// The bay: a swell of noise with the filter sweeping closed as it sinks. The hen's own trip into
// the bay and a goon dunked into it are the same water.
const playSplash = (rig: CueRig, startAt: number): void => {
  playNoise(rig, { startAt, durationSeconds: 0.7, peak: 0.45, filterType: "lowpass", fromHz: 4200, toHz: 250, q: 0.8 });
  playNoise(rig, { startAt: startAt + 0.05, durationSeconds: 0.35, peak: 0.16, filterType: "bandpass", fromHz: 1600, toHz: 700, q: 0.9 });
  playTone(rig, { startAt, durationSeconds: 0.3, type: "sine", fromHz: 200, toHz: 70, peak: 0.22 });
};

// One voice per cue. The numbers are a table to retune, not a system.
const CUE_VOICES: Record<BrawlCueName, CueVoice> = {
  // The peck: a quick dry tick, a flick of noise with a small pitch blip on it.
  peck: (rig, startAt) => {
    playNoise(rig, { startAt, durationSeconds: 0.035, peak: 0.4, filterType: "bandpass", fromHz: 2600, toHz: 1800, q: 1.4 });
    playTone(rig, { startAt, durationSeconds: 0.04, type: "triangle", fromHz: 900, toHz: 1300, peak: 0.16 });
  },
  // The peck connecting: a meatier thump with a blip climbing out of it, the goose taking it.
  land: (rig, startAt) => {
    playTone(rig, { startAt, durationSeconds: 0.12, type: "sine", fromHz: 170, toHz: 60, peak: 0.5 });
    playNoise(rig, { startAt, durationSeconds: 0.07, peak: 0.34, filterType: "lowpass", fromHz: 1800, toHz: 500 });
    playTone(rig, { startAt: startAt + 0.03, durationSeconds: 0.1, type: "square", fromHz: 420, toHz: 840, peak: 0.12 });
  },
  // A peck off a helmet's cage: a bright metallic ping — inharmonic partials struck hard and gone
  // in a blink — on a click of noise. Sharp enough that a clank never reads as a land.
  clank: (rig, startAt) => {
    playNoise(rig, { startAt, durationSeconds: 0.02, peak: 0.3, filterType: "highpass", fromHz: 3000 });
    playTone(rig, { startAt, durationSeconds: 0.16, type: "sine", fromHz: 2093, toHz: 2050, peak: 0.22, attackSeconds: 0.002 });
    playTone(rig, { startAt, durationSeconds: 0.11, type: "sine", fromHz: 3270, peak: 0.12, attackSeconds: 0.002 });
    playTone(rig, { startAt, durationSeconds: 0.07, type: "square", fromHz: 4920, peak: 0.04, attackSeconds: 0.002 });
  },
  // The swan's telegraph: a swan does not honk, it hisses — a breathy swell of high noise with a
  // rasp in it, longer than the honk and with no note at all.
  hiss: (rig, startAt) => {
    playNoise(rig, { startAt, durationSeconds: 0.18, peak: 0.12, filterType: "bandpass", fromHz: 4200, toHz: 5200, q: 1.2 });
    playNoise(rig, { startAt: startAt + 0.08, durationSeconds: 0.42, peak: 0.32, filterType: "bandpass", fromHz: 5200, toHz: 3600, q: 1.2 });
    playNoise(rig, { startAt: startAt + 0.1, durationSeconds: 0.36, peak: 0.12, filterType: "highpass", fromHz: 7000 });
  },
  // The telegraph: two nasal notes, the second a little lower. A heavier goose honks lower and
  // longer; the boss's is the longest and the lowest.
  honk: (rig, startAt, intensity) => {
    const hz = resolveHonkHz(intensity);
    const seconds = resolveHonkSeconds(intensity);

    playHonkNote(rig, startAt, hz, seconds);
    playHonkNote(rig, startAt + seconds * 1.15, hz * 0.88, seconds * 1.1);
  },
  // The hen's been hit: a falling "bonk" and a short crunch of noise on it.
  hurt: (rig, startAt) => {
    playTone(rig, { startAt, durationSeconds: 0.22, type: "triangle", fromHz: 520, toHz: 150, peak: 0.34 });
    playNoise(rig, { startAt, durationSeconds: 0.1, peak: 0.4, filterType: "bandpass", fromHz: 1400, toHz: 400, q: 1.1 });
  },
  // A goon down: the thud of the fall, then a little descending twinkle for the stars.
  ko: (rig, startAt) => {
    playTone(rig, { startAt, durationSeconds: 0.24, type: "sine", fromHz: 140, toHz: 44, peak: 0.5 });
    playNoise(rig, { startAt, durationSeconds: 0.14, peak: 0.4, filterType: "lowpass", fromHz: 1200, toHz: 260 });
    for (const [index, hz] of [1568, 1319, 1047, 880].entries()) {
      playTone(rig, { startAt: startAt + 0.2 + index * 0.07, durationSeconds: 0.12, type: "triangle", fromHz: hz, peak: 0.1 });
    }
  },
  // A goon over the railing or off the plinth: a clatter — three quick knocks of wood and iron
  // tumbling — and the thud of it landing on the far side.
  dunk: (rig, startAt) => {
    for (const [index, hz] of [1900, 1400, 1700].entries()) {
      playNoise(rig, { startAt: startAt + index * 0.06, durationSeconds: 0.05, peak: 0.3, filterType: "bandpass", fromHz: hz, q: 3 });
    }

    playTone(rig, { startAt: startAt + 0.18, durationSeconds: 0.2, type: "sine", fromHz: 130, toHz: 48, peak: 0.42 });
  },
  // A goon into the bay: the bay's own splash.
  splash: (rig, startAt) => {
    playSplash(rig, startAt);
  },
  // She ate a wing: a crunch, then two quick notes up — a heart back.
  wing: (rig, startAt) => {
    playNoise(rig, { startAt, durationSeconds: 0.08, peak: 0.3, filterType: "bandpass", fromHz: 2400, toHz: 1200, q: 1.5 });
    playNoise(rig, { startAt: startAt + 0.09, durationSeconds: 0.07, peak: 0.24, filterType: "bandpass", fromHz: 2200, toHz: 1100, q: 1.5 });
    playTone(rig, { startAt: startAt + 0.16, durationSeconds: 0.1, type: "triangle", fromHz: 988, peak: 0.22 });
    playTone(rig, { startAt: startAt + 0.25, durationSeconds: 0.22, type: "triangle", fromHz: 1480, peak: 0.24 });
  },
  // A hen is out of hearts: a whistle falling away and the thump of her landing on her back. The
  // one sound a teammate has to hear over everything else, so it is the longest of the hits.
  down: (rig, startAt) => {
    playTone(rig, { startAt, durationSeconds: 0.42, type: "triangle", fromHz: 1100, toHz: 180, peak: 0.3 });
    playTone(rig, { startAt: startAt + 0.38, durationSeconds: 0.22, type: "sine", fromHz: 120, toHz: 46, peak: 0.5 });
    playNoise(rig, { startAt: startAt + 0.38, durationSeconds: 0.12, peak: 0.34, filterType: "lowpass", fromHz: 900, toHz: 220 });
  },
  // A teammate stood over her and she is up: four quick notes climbing, the last one held.
  revive: (rig, startAt) => {
    for (const [index, hz] of [523, 659, 784].entries()) {
      playTone(rig, { startAt: startAt + index * 0.07, durationSeconds: 0.09, type: "triangle", fromHz: hz, peak: 0.22 });
    }

    playTone(rig, { startAt: startAt + 0.21, durationSeconds: 0.34, type: "triangle", fromHz: 1047, peak: 0.26 });
    playTone(rig, { startAt: startAt + 0.21, durationSeconds: 0.28, type: "sine", fromHz: 2094, peak: 0.06 });
  },
  // A bowled goon landing: a dull thud, lower and shorter than the fall, with no twinkle — it is
  // down for a moment, not for good.
  bump: (rig, startAt) => {
    playTone(rig, { startAt, durationSeconds: 0.16, type: "sine", fromHz: 110, toHz: 50, peak: 0.42 });
    playNoise(rig, { startAt, durationSeconds: 0.09, peak: 0.3, filterType: "lowpass", fromHz: 700, toHz: 200 });
  },
  // The GO arrow: a bright two-note chime, climbing.
  go: (rig, startAt) => {
    playTone(rig, { startAt, durationSeconds: 0.14, type: "triangle", fromHz: 784, peak: 0.26 });
    playTone(rig, { startAt: startAt + 0.11, durationSeconds: 0.24, type: "triangle", fromHz: 1175, peak: 0.26 });
    playTone(rig, { startAt: startAt + 0.11, durationSeconds: 0.2, type: "sine", fromHz: 2350, peak: 0.06 });
  },
  // A clean wave banked: a short bright sting, three quick notes up to a held top with a glint on
  // it, a touch after GO so the two read as one phrase — the arrow, then the star.
  clean: (rig, startAt) => {
    const at = startAt + 0.16;

    playTone(rig, { startAt: at, durationSeconds: 0.07, type: "triangle", fromHz: 1568, peak: 0.2 });
    playTone(rig, { startAt: at + 0.06, durationSeconds: 0.07, type: "triangle", fromHz: 1976, peak: 0.2 });
    playTone(rig, { startAt: at + 0.12, durationSeconds: 0.36, type: "triangle", fromHz: 2637, peak: 0.24 });
    playTone(rig, { startAt: at + 0.12, durationSeconds: 0.3, type: "sine", fromHz: 5274, peak: 0.05 });
  },
  // Block clear: three notes up, the last held. (The relay rang it as the tablet changed hands.)
  handoff: (rig, startAt) => {
    playTone(rig, { startAt, durationSeconds: 0.1, type: "triangle", fromHz: 659, peak: 0.26 });
    playTone(rig, { startAt: startAt + 0.09, durationSeconds: 0.1, type: "triangle", fromHz: 880, peak: 0.26 });
    playTone(rig, { startAt: startAt + 0.18, durationSeconds: 0.3, type: "triangle", fromHz: 1319, peak: 0.28 });
  },
  // The bay: the hen carried off into it, a splash.
  bay: (rig, startAt) => {
    playSplash(rig, startAt);
  },
  // The boxing bell, struck twice: a bright metallic clang (inharmonic partials) that rings on.
  bell: (rig, startAt) => {
    for (const at of [0, 0.32]) {
      playTone(rig, { startAt: startAt + at, durationSeconds: 1.1, type: "sine", fromHz: 1180, peak: 0.24, attackSeconds: 0.004 });
      playTone(rig, { startAt: startAt + at, durationSeconds: 0.8, type: "sine", fromHz: 1770, peak: 0.12, attackSeconds: 0.004 });
      playTone(rig, { startAt: startAt + at, durationSeconds: 0.5, type: "sine", fromHz: 3010, peak: 0.07, attackSeconds: 0.004 });
      playNoise(rig, { startAt: startAt + at, durationSeconds: 0.05, peak: 0.18, filterType: "highpass", fromHz: 4000 });
    }
  },
  // The boss steps on: a low ominous drone, two tones a fifth apart, held for a second.
  boss: (rig, startAt) => {
    playTone(rig, { startAt, durationSeconds: 1.2, type: "sawtooth", fromHz: 65.4, toHz: 61, peak: 0.3, attackSeconds: 0.35 });
    playTone(rig, { startAt, durationSeconds: 1.2, type: "sawtooth", fromHz: 98, toHz: 92, peak: 0.2, attackSeconds: 0.4 });
    playNoise(rig, { startAt, durationSeconds: 1, peak: 0.08, filterType: "lowpass", fromHz: 300, toHz: 140 });
  },
  // A bill leaves his wallet: an old till. Two clicks of the keys, the bright double ring of its
  // bell, and the drawer knocking open under it.
  till: (rig, startAt) => {
    for (const at of [0, 0.06]) {
      playNoise(rig, { startAt: startAt + at, durationSeconds: 0.03, peak: 0.3, filterType: "bandpass", fromHz: 3200, q: 2 });
    }

    playTone(rig, { startAt: startAt + 0.12, durationSeconds: 0.5, type: "sine", fromHz: 2637, peak: 0.24, attackSeconds: 0.003 });
    playTone(rig, { startAt: startAt + 0.12, durationSeconds: 0.4, type: "sine", fromHz: 3951, peak: 0.12, attackSeconds: 0.003 });
    playTone(rig, { startAt: startAt + 0.2, durationSeconds: 0.5, type: "sine", fromHz: 3136, peak: 0.2, attackSeconds: 0.003 });
    playTone(rig, { startAt: startAt + 0.3, durationSeconds: 0.14, type: "sine", fromHz: 150, toHz: 70, peak: 0.3 });
  },
  // He is off her back and has not noticed: one snore. A low rattling breath in, and a thin
  // whistle out through the beak.
  snore: (rig, startAt) => {
    playTone(rig, { startAt, durationSeconds: 0.55, type: "sawtooth", fromHz: 58, toHz: 74, peak: 0.26, attackSeconds: 0.12 });
    playNoise(rig, { startAt, durationSeconds: 0.55, peak: 0.2, filterType: "bandpass", fromHz: 260, toHz: 420, q: 2.4 });
    playTone(rig, { startAt: startAt + 0.62, durationSeconds: 0.5, type: "sine", fromHz: 1250, toHz: 780, peak: 0.1, attackSeconds: 0.08 });
    playNoise(rig, { startAt: startAt + 0.62, durationSeconds: 0.45, peak: 0.07, filterType: "highpass", fromHz: 3200 });
  },
  // He's in the cab: the clear's three notes up, then — as he is slid onto the back seat — the
  // door thumping shut, two toots of the horn and the engine pulling away up the lot.
  cab: (rig, startAt) => {
    playTone(rig, { startAt, durationSeconds: 0.1, type: "triangle", fromHz: 659, peak: 0.26 });
    playTone(rig, { startAt: startAt + 0.09, durationSeconds: 0.1, type: "triangle", fromHz: 880, peak: 0.26 });
    playTone(rig, { startAt: startAt + 0.18, durationSeconds: 0.3, type: "triangle", fromHz: 1319, peak: 0.28 });
    playTone(rig, { startAt: startAt + 1.2, durationSeconds: 0.16, type: "sine", fromHz: 120, toHz: 48, peak: 0.5 });
    playNoise(rig, { startAt: startAt + 1.2, durationSeconds: 0.09, peak: 0.36, filterType: "lowpass", fromHz: 1400, toHz: 300 });

    for (const at of [1.42, 1.62]) {
      playTone(rig, { startAt: startAt + at, durationSeconds: 0.13, type: "square", fromHz: 392, peak: 0.12, attackSeconds: 0.01 });
      playTone(rig, { startAt: startAt + at, durationSeconds: 0.13, type: "square", fromHz: 494, peak: 0.1, attackSeconds: 0.01 });
    }

    playTone(rig, { startAt: startAt + 1.5, durationSeconds: 0.9, type: "sawtooth", fromHz: 62, toHz: 148, peak: 0.2, attackSeconds: 0.2 });
    playNoise(rig, { startAt: startAt + 1.5, durationSeconds: 0.9, peak: 0.1, filterType: "lowpass", fromHz: 300, toHz: 900 });
  },
  // Out with the bins: the scuffle of the staff taking hold, and then the crew landing among the
  // bins out the back — lids, cans and one long clatter settling.
  bins: (rig, startAt) => {
    playNoise(rig, { startAt, durationSeconds: 0.18, peak: 0.22, filterType: "bandpass", fromHz: 900, toHz: 500, q: 1.2 });

    for (const [index, hz] of [2400, 1500, 3100, 1900, 2700, 1300].entries()) {
      playNoise(rig, { startAt: startAt + 1.7 + index * 0.075, durationSeconds: 0.07, peak: 0.34 - index * 0.03, filterType: "bandpass", fromHz: hz, q: 4 });
      playTone(rig, { startAt: startAt + 1.7 + index * 0.075, durationSeconds: 0.12, type: "square", fromHz: hz / 3, toHz: hz / 3.4, peak: 0.05, attackSeconds: 0.002 });
    }

    playTone(rig, { startAt: startAt + 1.7, durationSeconds: 0.3, type: "sine", fromHz: 130, toHz: 44, peak: 0.46 });
    playNoise(rig, { startAt: startAt + 2.15, durationSeconds: 0.4, peak: 0.12, filterType: "bandpass", fromHz: 2200, toHz: 1200, q: 3 });
  }
};

// The board's table: each cue's voice beside the gap it may repeat at.
export const BRAWL_CUES: CueTable<BrawlCueName> = Object.fromEntries(
  BRAWL_CUE_NAMES.map((cue) => [cue, { minGapMs: BRAWL_CUE_MIN_GAP_MS[cue], voice: CUE_VOICES[cue] }])
) as CueTable<BrawlCueName>;

export type BrawlSoundboard = Soundboard<BrawlCueName>;

export type BrawlSoundboardOptions = Pick<
  SoundboardOptions<BrawlCueName>,
  "createContext" | "now" | "takes" | "loadTake"
>;

export const createBrawlSoundboard = (options: BrawlSoundboardOptions = {}): BrawlSoundboard =>
  createSoundboard({ cues: BRAWL_CUES, masterGain: BRAWL_MASTER_GAIN, ...options });
