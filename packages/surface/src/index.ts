// The shared host/display design system: the style tokens and the layout
// surfaces (`<TakeoverStage>`, `<TakeoverCanvas>`) that the host tablet and
// the TV both draw from. It is a package rather than a client component so a
// minigame package can draw from the same design language — the minigame
// packages cannot import from apps/client, and a second copy of the host
// design system would drift from the first, the same reason `packages/cast`
// exists for the bird.
export * from "./styleTokens/index.js";
// The two takeover layouts (docs/takeover-layout-api.md). Two names, never one
// component with a `fullBleed` flag: a game changes layout by changing which
// one it renders, and that shows up in a diff as the structural change it is.
//
// Deliberately NOT exported: a dock-gutter token. The 4.5rem bottom-right
// reserve is applied by the layouts and only by the layouts — exporting the
// number would be an invitation to hand-type a tenth reserve, which is the
// nine-reserve mess these layouts exist to end (§6).
export { TakeoverStage, type TakeoverStageProps } from "./TakeoverStage/index.js";
export { TakeoverCanvas, type TakeoverCanvasProps } from "./TakeoverCanvas/index.js";
// The round's pending points, the one card four arcade host surfaces had each
// grown a byte-identical copy of (§8, owner's decision P2: `RunningTotals`,
// because `StandingsSurface` on the TV is the standings and this is not it).
export { RunningTotals } from "./RunningTotals/index.js";
// The TV's minigame marquee (DESIGN.md §2.2.4, ADR-0006). One container for all
// nine display surfaces, taking content and never a class string — the
// refusal T5.2 recorded was of a container each game would CONFIGURE; this one
// is not configurable, which is the whole reason it can be shared.
export { NeonMarquee, type NeonMarqueeProps } from "./NeonMarquee/index.js";
// The TV's one result card (DESIGN.md §2.2.5). Content, never a class string —
// the NeonMarquee rule — so the six result treatments it replaced cannot grow back.
export {
  ResultPlaque,
  type ResultPlaqueProps,
  type ResultPlaqueTone
} from "./ResultPlaque/index.js";
// A mirror of the TV drawn somewhere that is not the room's speaker (the tablet's phone monitor):
// every board under it stays silent.
export { SilentSurface, useIsSilentSurface } from "./SilentSurface/index.js";
// The house cues, played from a surface (`@wingnight/audio` holds the board).
export { useHouseSoundboard, type PlayHouseCue } from "./useHouseSoundboard/index.js";
// A game's recorded takes, fetched from the pack for its board (`@wingnight/audio`).
export {
  resolveSfxTakeUrls,
  useSfxTakes,
  type SfxTakeUrls
} from "./useSfxTakes/index.js";
// A game's own cues on its own board, with its takes: FAPPY, SCHLONIC and JOUST
// each kept the same twenty lines of ref, rebuild and speaker gate.
export {
  useGameSoundboard,
  type GameSoundboardFactory,
  type GameSoundboardInput,
  type PlayGameCue
} from "./useGameSoundboard/index.js";
// Whether a reveal's answer is up, timed from this surface's arrival. DRAWING
// and EMOJI_CHARADES each kept a copy, and the two drifted a render apart.
export { useIsRevealVisible } from "./useIsRevealVisible/index.js";
export { useRevealWindow } from "./useRevealWindow/index.js";
// A host surface's verdict buttons through one double-tap guard. Every game's
// Correct / Skip / Next had the same hole: a double tap was two verdicts.
export { useVerdictDispatch } from "./useVerdictDispatch/index.js";
// Whether an arcade runner that mounted on a run already under way reports it ended. FAPPY,
// SCHLONIC and BRAWL each ended any such run, even on a screen that could not act.
export { shouldSettleMountedRun, type MountedRunInput } from "./shouldSettleMountedRun/index.js";
// A QR code for a URL a device in the room should open — the laptop's host
// code for the tablet, and the TV's player code for the guests' phones.
export { QrCode, type QrCodeProps } from "./QrCode/index.js";
