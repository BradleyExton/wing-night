import type { CastPlayerFigure } from "../castPlayerFigure/index.js";
import type { DrawingPrompt } from "../content/drawing/index.js";
import type { GameConfigFile } from "../content/gameConfig/index.js";
import type { GameConfigRound } from "../content/gameConfig/index.js";
import type { MinigameType } from "../content/gameConfig/index.js";
import type { GeoCoordinates, GeoPrompt } from "../content/geo/index.js";
import type { JoustPrompt } from "../content/joust/index.js";
import type { JoustShooterColor } from "../content/joust/shooters/index.js";
import type {
  JoustAim,
  JoustCollapse,
  JoustShooterProfile,
  JoustTopple,
  JoustVec2
} from "../joust/types.js";
import type { RecreatePrompt } from "../content/recreate/index.js";
import { isContestantPhoneLeg, type ContestantTurn, type RoundDeviceModes } from "../contestantTurn/index.js";
import type { CrewTurn } from "../crewTurn/index.js";
import type { BordenBottle, BordenFrame, BordenHenStats, BordenOutcome } from "../borden/types.js";
import type {
  BrawlCrewBackRoomTally,
  BrawlCrewFinaleKind,
  BrawlCrewFrame,
  BrawlCrewHenStats,
  BrawlCrewOutcome
} from "../brawl/crew/types.js";
import type {
  MountClimbRules,
  MountInputSample,
  MountOutcome,
  MountPile
} from "../mount/types.js";
import type { SchlonicInput, SchlonicOutcome } from "../schlonic/types.js";
import type { SongGuessDifficulty } from "../content/songGuess/index.js";
import type { TriviaPrompt } from "../content/trivia/index.js";
import type { RoomMusicPlaybackState } from "../musicPlayback/index.js";
import type { Phase } from "../phase/index.js";
import type { Player } from "../player/index.js";
import type { SessionMode } from "../sessionMode/index.js";
import type { SocketClientRole } from "../socketClientRole/index.js";
import type { Team } from "../team/index.js";

// The count-in the room sees between the host tapping Start Game and the
// night actually starting. It is server state rather than a display animation
// because the phase must NOT move until it finishes: the first team's anthem
// and briefing are cued by the advance, so counting in after it would spend
// the opening seconds of their entrance behind a lock screen.
export const GAME_START_COUNTDOWN_SECONDS = 3;
export const GAME_START_COUNTDOWN_MS = GAME_START_COUNTDOWN_SECONDS * 1000;

export type RoomTimerState = {
  phase: Phase;
  startedAt: number;
  endsAt: number;
  durationMs: number;
  isPaused: boolean;
  remainingMs: number;
};

type MinigameViewMetadata = {
  minigame: MinigameType;
};

type MinigameHostViewBase = MinigameViewMetadata & {
  activeTurnTeamId: string | null;
  pendingPointsByTeamId: Record<string, number>;
};

type MinigameDisplayViewBase = MinigameViewMetadata & {
  activeTurnTeamId: string | null;
  pendingPointsByTeamId: Record<string, number>;
};

export type TriviaMinigameHostView = MinigameHostViewBase & {
  minigame: "TRIVIA";
  attemptsRemaining: number;
  promptCursor: number;
  currentPrompt: TriviaPrompt | null;
};

export type GeoMinigameSubState = "guessing" | "submitted";

export type GeoPromptResult = {
  promptId: string;
  guessLat: number;
  guessLng: number;
  distanceKm: number;
  pointsAwarded: number;
};

export type GeoMinigameHostPrompt = Pick<
  GeoPrompt,
  "id" | "title" | "imageSrc" | "hint"
> & {
  answerLat: number;
  answerLng: number;
};

export type GeoMinigameDisplayPrompt = Pick<
  GeoPrompt,
  "id" | "title" | "imageSrc" | "hint"
>;

export type GeoMinigameHostView = MinigameHostViewBase & {
  minigame: "GEO";
  promptsPerTurn: number;
  promptsCompletedThisTurn: number;
  currentSubState: GeoMinigameSubState;
  currentGuess: GeoCoordinates | null;
  currentPrompt: GeoMinigameHostPrompt | null;
  lastResult: GeoPromptResult | null;
};

export type GeoMinigameDisplayResult = {
  guessLat: number;
  guessLng: number;
  answerLat: number;
  answerLng: number;
  distanceKm: number;
  pointsAwarded: number;
};

// `currentGuess` is the team's own in-progress pin, projected so the TV can
// show it land while the table argues. It is not a disclosure: the pin is the
// room's own input, already on the tablet in front of them. The ANSWER
// coordinates stay host-only until the guess is locked in, which is what the
// answer-safety tests pin.
export type GeoMinigameDisplayView = MinigameDisplayViewBase & {
  minigame: "GEO";
  promptsPerTurn: number;
  promptsCompletedThisTurn: number;
  currentPrompt: GeoMinigameDisplayPrompt | null;
  currentGuess: GeoCoordinates | null;
} & (
    | { status: "guessing" }
    | { status: "submitted"; result: GeoMinigameDisplayResult }
  );

// A RECREATE target runs writing -> judging -> scored, host-paced.
export type RecreateSubState = "writing" | "judging" | "scored";

// What became of the team's prompt once it was sent to the image model.
// `skipped` is the offline path: the rules turned live generation off, so the
// room judges the prompt as read aloud and no picture is expected.
export type RecreateAttemptStatus = "generating" | "ready" | "failed" | "skipped";

export type RecreateAttempt = {
  attemptId: string;
  prompt: string;
  status: RecreateAttemptStatus;
  // Pack-relative once generated (`recreate/attempts/…`), null until then.
  imageSrc: string | null;
  failureReason: string | null;
};

// Both surfaces see the target itself; only the checklist and the authored
// prompt are staged.
export type RecreateMinigameTarget = Pick<
  RecreatePrompt,
  "id" | "title" | "targetImageSrc"
> & {
  sourceImageSrc: string | null;
};

// The rubric, present on the host view from the moment the team submits.
// Absent while writing, because in PASS_AND_PLAY the tablet is in the team's
// hands and the ingredients are the answer.
export type RecreateChecklist = {
  ingredients: string[];
  checkedIngredientIndexes: number[];
  authoredPrompt: string;
  // What locking the score right now would bank: the ticks at the rate, held
  // to the round's cap.
  pointsIfLocked: number;
};

type RecreateMinigameViewFields = {
  minigame: "RECREATE";
  subState: RecreateSubState;
  targetsPerTurn: number;
  targetsCompletedThisTurn: number;
  pointsPerIngredient: number;
  liveGeneration: boolean;
  currentTarget: RecreateMinigameTarget | null;
  attempt: RecreateAttempt | null;
  lastPointsAwarded: number | null;
};

export type RecreateMinigameHostView = MinigameHostViewBase &
  RecreateMinigameViewFields & {
    checklist: RecreateChecklist | null;
  };

// The display's copy of the rubric lags the host's by one beat. Once the prompt
// is in, the board shows one slot per ingredient, but only a ticked one is named:
// an unticked slot is `null` until the score is locked. "Let them rewrite" is
// open the whole time the host grades, so an ingredient the room saw missed
// would be an answer the rewrite could use. The authored prompt also waits for
// the lock.
export type RecreateMinigameDisplayView = MinigameDisplayViewBase &
  RecreateMinigameViewFields & {
    ingredients: (string | null)[] | null;
    checkedIngredientIndexes: number[];
    authoredPrompt: string | null;
  };

export type DrawingPoint = {
  // Normalized 0–1 coordinates; the capture surface and the display canvas
  // each scale to their own pixel dimensions.
  x: number;
  y: number;
};

export type DrawingStroke = {
  strokeId: string;
  points: DrawingPoint[];
  color: string;
  // Brush size normalized against canvas height, like point coordinates.
  size: number;
};

export type DrawingPromptOutcome = "CORRECT" | "INCORRECT";

export type DrawingPromptReveal = {
  promptId: string;
  promptText: string;
  outcome: DrawingPromptOutcome;
  // What the verdict banked: the pack's points per drawing, held to the
  // round's cap; 0 for a miss.
  pointsAwarded: number;
  revealedAtMs: number;
  expiresAtMs: number;
};

export type DrawingMinigameHostPrompt = Pick<DrawingPrompt, "id" | "prompt">;

export type DrawingMinigameHostView = MinigameHostViewBase & {
  minigame: "DRAWING";
  promptCursor: number;
  currentPrompt: DrawingMinigameHostPrompt | null;
  strokes: DrawingStroke[];
  activeStrokeId: string | null;
  reveal: DrawingPromptReveal | null;
};

export type SongGuessPhase =
  | "idle"
  | "clip_playing"
  | "clip_paused"
  | "reveal"
  | "done";

// `null` means the host has not ruled on that half of the answer yet, which is
// distinct from having ruled it wrong.
export type SongGuessMark = boolean | null;

export type SongGuessTeamScore = {
  title: SongGuessMark;
  artist: SongGuessMark;
};

export type SongGuessMinigameHostSong = {
  id: string;
  audioFileName: string;
  clipStart: number;
  clipEnd: number;
  revealStart: number;
  correctTitle: string;
  correctArtist: string;
  difficulty?: SongGuessDifficulty;
  hint?: string;
};

export type SongGuessMinigameHostView = MinigameHostViewBase & {
  minigame: "SONG_GUESS";
  phase: SongGuessPhase;
  songCursor: number;
  songsTotal: number;
  replayUsed: boolean;
  currentSong: SongGuessMinigameHostSong | null;
  currentScore: SongGuessTeamScore;
  scoresBySongId: Record<string, SongGuessTeamScore>;
};

// No deck-selection beat: the turn is dealt a deck at initialize and opens on
// the first subject (docs/minigames/emoji-charades-spec.md §4).
export type EmojiCharadesSubState = "playing" | "turn_complete";

export type EmojiCharadesSubjectOutcome = "CORRECT" | "SKIPPED";

export type EmojiCharadesSubjectReveal = {
  subjectId: string;
  subjectText: string;
  outcome: EmojiCharadesSubjectOutcome;
  revealedAtMs: number;
  expiresAtMs: number;
};

export type EmojiCharadesMinigameHostSubject = {
  id: string;
  text: string;
  // Authored per subject: when set, the tablet's picker offers these emojis
  // and nothing else. Host-only, like the subject text it belongs to.
  lockedEmojis: string[] | null;
};

export type EmojiCharadesMinigameHostView = MinigameHostViewBase & {
  minigame: "EMOJI_CHARADES";
} & (
    | {
        status: "playing";
        currentSubject: EmojiCharadesMinigameHostSubject | null;
        emojiSequence: string[];
        subjectsRemaining: number;
        reveal: EmojiCharadesSubjectReveal | null;
      }
    | {
        // The turn's last verdict lands here, so the reveal rides along: without it the
        // room never learns the final subject's answer.
        status: "turn_complete";
        reveal: EmojiCharadesSubjectReveal | null;
      }
  );

export type JoustPhase = "aiming" | "resolved" | "done";

// One player in the lane or on the bench: everything the cast bird (DESIGN.md §2.8) needs to be
// drawn as them. `avatarSrc` stays PACK-RELATIVE here; the surface that renders it resolves it
// against the server origin, because the client and server are always separate origins. `teamId`
// and `genre` are the bird's colour and its apparel — carried as the data they are, so the
// runtime never has to name a UI class.
export type JoustPlayerFigure = CastPlayerFigure;

export type JoustShotResult = {
  shotNumber: number;
  // Who went over on this shot, in the order they fell.
  toppledPlayerIds: string[];
  // Which towers the shot brought down, by index into the lane's perches. Everyone stood on one
  // is in `toppledPlayerIds` too; this is what lets the plaque shout "Timber!".
  collapsedPerchIndices: number[];
  // The shot left nobody standing — bowling's strike, and the only bonus in the game.
  isRackCleared: boolean;
  // A player is worth what their perch is worth (`resolveJoustPerchPoints`): one on the sand,
  // more up a tower. Plus the bonus for a cleared rack. Held to what fits under the round's cap,
  // so this is what the shot banked, never more.
  points: number;
};

// The integrator's `JoustShotRun` with its readonly arrays relaxed: room state
// is plain mutable JSON, and the runtime copies a run into this shape when it
// stores one. Frames are flat `[x0, y0, x1, y1, ...]` in JOUST_BODIES order.
export type JoustShotTrack = {
  keyframeHz: number;
  keyframes: number[][];
  topples: JoustTopple[];
  collapses: JoustCollapse[];
};

// The shot the TV is replaying (or has just replayed): its outcome plus the
// server-simulated keyframe track. Only the latest shot carries a track, so
// the snapshot never holds more than one.
export type JoustMinigameShot = JoustShotResult & {
  aim: JoustAim;
  // Which kind of projectile flew: an id into the view's `shooters`, so the replay draws the
  // thing that was actually fired rather than whatever is loaded now.
  shooterId: string;
  run: JoustShotTrack;
  // The rack this track was simulated against, in frame order: `run.topples[n].pinIndex` and every
  // pin body in a keyframe index into THIS list, not into the lineup. It is the standing set as it
  // was before the shot, which is not the standing set after it.
  pinPlayerIds: string[];
  // Towers already lying in rubble when this shot was fired. Their legs have no bodies in the
  // track, the same way a felled player has no pin in it.
  rubblePerchIndices: number[];
};

// The shot before this one, kept while the next teammate aims: where the band was pulled to and
// the arc the head flew, up to its first contact. It is what turns a team's shots from three
// guesses into three adjustments. Client-drawn only; the integrator never sees it.
export type JoustShotGhost = {
  shotNumber: number;
  aim: JoustAim;
  // The kind that flew it, so the ghost is drawn in that kind's ink.
  shooterId: string;
  path: JoustVec2[];
};

export type JoustMinigameArena = Pick<
  JoustPrompt,
  "id" | "name" | "perches" | "obstacles"
>;

// One kind of projectile in the turn's loadout, as both surfaces see it: what to call it, how to
// draw it (colour from the content, proportions from the resolved profile), and how many pulls
// of it the team has left this turn — null when it is unlimited.
export type JoustShooterView = {
  id: string;
  name: string;
  blurb: string;
  color: JoustShooterColor;
  usesLeft: number | null;
  profile: JoustShooterProfile;
};

// Nothing about a joust is secret — the arena is on the TV by design — so the
// host and display carry the same fields. Kept as two members of the outer
// unions so each stays exactly one entry per minigame.
type JoustMinigameViewFields = {
  minigame: "JOUST";
  phase: JoustPhase;
  arena: JoustMinigameArena | null;
  // Every player NOT on the shooting team, in the order they are racked up. Locked when the turn
  // starts, so the columns hold still as the rack thins out.
  lineup: JoustPlayerFigure[];
  // The shooting team, stood behind the slingshot. Scenery that says whose turn it is.
  teammates: JoustPlayerFigure[];
  // Everyone the turn has already put on the sand; they sit out the remaining shots.
  downPlayerIds: string[];
  // Every tower the turn has already brought down, by index into the lane's perches. Rubble for
  // the rest of the turn: drawn flat, built for nothing, and nobody is stood on it.
  collapsedPerchIndices: number[];
  // The last shot's arc and pull, shown while the next one is aimed. Null on the first shot.
  previousShotGhost: JoustShotGhost | null;
  // Whose hand is on the band right now. Everybody on the team takes a turn, in roster order, so
  // this walks the bench as the turn goes on.
  activeShooterPlayerId: string | null;
  shotsPerTurn: number;
  // 0-based index of the shot being aimed or just resolved.
  shotIndex: number;
  // The live pull on the band while aiming; a slack band is { x: 0, y: 0 }.
  aim: JoustAim;
  shots: JoustShotResult[];
  lastShot: JoustMinigameShot | null;
  // The loadout: every kind the shooter may pick, with this turn's uses counted down. A pack with
  // no `shooters` authored gets the Standard kind alone, and the tablet's picker stays hidden.
  shooters: JoustShooterView[];
  // Which kind is on the band. Reset to the default kind between shots.
  selectedShooterId: string;
};

export type JoustMinigameHostView = MinigameHostViewBase & JoustMinigameViewFields;

export type FappyLegStatus = "ready" | "flying" | "cleared";

export type FappyPhase = "ready" | "flying" | "finished" | "timedOut";

// The server's own re-run of one attempt's flap log, kept so the display can
// hold the crash or the landing until the next attempt starts.
export type FappyLegRunResult = {
  endTick: number;
  gatesCleared: number;
  outcome: "cleared" | "crashed";
};

// One leg of the relay: whose bird, which course, where the current attempt
// starts from and the flap log the display re-runs the shared sim from. A
// crash does not end a leg — it starts the next attempt on the perch of the
// last gate cleared — so the relay always reaches the end; it only takes time.
// One player as the cast bird needs them drawn (the JOUST convention):
// `avatarSrc` stays pack-relative and the surface resolves it against the
// server origin; team id and genre are the bird's colour and apparel.
export type FappyPlayerFigure = CastPlayerFigure;

export type FappyMinigameLeg = {
  legIndex: number;
  // Whose leg it is; null flies the drawn hen in the team colour.
  player: FappyPlayerFigure | null;
  seed: number;
  status: FappyLegStatus;
  // 0 for the first attempt; climbs with every crash. Keys the surfaces' local runs.
  attempt: number;
  // How many gates the attempt starts behind: 0 at the start line.
  checkpointGate: number;
  flapTicks: number[];
  crashes: number;
  skipped: boolean;
  // Gates whose eagle the bird has bumped out of the sky this leg; they stay
  // gone on every later attempt, which is what makes a bump a mercy.
  knockedEagles: number[];
  lastRun: FappyLegRunResult | null;
};

// Nothing about a relay is secret — every leg is on the TV as it happens — so
// the host and display carry the same fields, as JOUST does. Timestamps are
// the server's wall clock; a surface renders a running clock against its own
// and the score only ever comes from the server's numbers.
type FappyMinigameViewFields = {
  minigame: "FAPPY";
  phase: FappyPhase;
  legIndex: number;
  legsPerTurn: number;
  gatesPerLeg: number;
  parSeconds: number;
  limitSeconds: number;
  legs: FappyMinigameLeg[];
  totalGatesCleared: number;
  startedAtMs: number | null;
  finishedAtMs: number | null;
  timedOutAtMs: number | null;
  // The relay's time once it is over, and what it scored; null while it runs.
  elapsedMs: number | null;
  points: number | null;
  // What the round pays a team that finishes at or under par. The score curve
  // is pure arithmetic over this and the clock, so carrying it lets a surface
  // show what a finish RIGHT NOW would pay without deriving a score of its own
  // (AGENTS.md §6) — the maths is the runtime's `resolveFinishPoints`, the
  // number it is fed is the server's.
  pointsMax: number;
};
export type FappyMinigameHostView = MinigameHostViewBase & FappyMinigameViewFields;

export type SchlonicRunStatus = "ready" | "running" | "done";

export type SchlonicPhase = "ready" | "running" | "finished";

// The server's own re-run of one run's input log: the only reading of a run that scores.
export type SchlonicRunResult = {
  outcome: SchlonicOutcome;
  endTick: number;
  wings: number;
  distance: number;
};

// One player as the runner needs them named (the JOUST convention): `avatarSrc` stays
// pack-relative and the surface resolves it against the server origin; team id and genre are
// the schlong's colour and the crowd's apparel.
export type SchlonicPlayerFigure = CastPlayerFigure;

// One player's run at their leg of the street. There is no second attempt: a run ends at the
// leg's post or it ends where it went wrong, and either way the tablet moves on to the next
// leg. The input log is what the display re-runs the shared sim from, and what the server
// refereed the result out of.
export type SchlonicMinigameRun = {
  runIndex: number;
  // Whose run it is; null runs the house schlong in the team colour.
  player: SchlonicPlayerFigure | null;
  status: SchlonicRunStatus;
  inputs: SchlonicInput[];
  skipped: boolean;
  result: SchlonicRunResult | null;
};

// One leg of the turn to beat: the log the referee scored on that leg, whose it was, and how it
// went. Null where that leg was skipped, so the leg that races it has no ghost.
export type SchlonicBestLeg = {
  player: SchlonicPlayerFigure | null;
  inputs: SchlonicInput[];
  outcome: SchlonicOutcome;
  wings: number;
  endTick: number;
};

// The turn to beat: the finished turn that banked the most wings over the whole street, from
// any team BEFORE this one, carried from turn to turn by the plugin's round memory. Each leg's
// runner races its leg of it as a ghost — the same input log the referee scored, re-run on the
// live run's clock — and it is nobody's secret, so both views carry it whole. It is always
// another team's: a turn only joins the memory once it is over, so a rider never races a
// teammate who ran a different stretch of the same street.
export type SchlonicBestTurn = {
  teamId: string | null;
  teamName: string | null;
  wings: number;
  legs: (SchlonicBestLeg | null)[];
};

// Nothing about a run is secret — the whole zone is on the TV as it happens — so the host and
// display carry the same fields, as JOUST and FAPPY do. The street is a RULE, not a roll: every
// team in the round runs the same course of `runsPerTurn` legs, `zoneChunks` chunks each, so
// the night is a race rather than a lottery. Run `n` is leg `n` of it.
type SchlonicMinigameViewFields = {
  minigame: "SCHLONIC";
  phase: SchlonicPhase;
  runIndex: number;
  runsPerTurn: number;
  zoneSeed: number;
  zoneChunks: number;
  parWingsPerRun: number;
  runs: SchlonicMinigameRun[];
  // What the team has brought home so far, and what it would need for the round's full points.
  wingsBanked: number;
  wingsPar: number;
  points: number | null;
  // The turn to beat, fixed for the whole turn; null until a team before this one has banked.
  bestTurn: SchlonicBestTurn | null;
};

export type SchlonicMinigameHostView = MinigameHostViewBase & SchlonicMinigameViewFields;

export type BrawlBlockStatus = "ready" | "running" | "done";

export type BrawlPhase = "ready" | "running" | "finished";

// One player as the brawler needs them named, SCHLONIC's twin: `avatarSrc` stays pack-relative
// and the surface resolves it against the server origin; team id and genre are the hen's colour
// and silhouette.
export type BrawlPlayerFigure = CastPlayerFigure;

// One hen of a block's crew: whose she is and her slot — her index in the frame's `hens`, and the
// colour she and her player's phone share. A null player is the house hen (a team with no roster).
export type BrawlCrewMember = {
  player: BrawlPlayerFigure | null;
  slot: number;
};

// One block of the street as the room sees it (docs/minigames/brawl-crew-spec.md §0.6). While it
// is `ready` the crew is assembling: `crew` grows as players step out. Started, its size is
// locked and `frame` is the server's own reading of the fight at `frame.tick`, with `startedAtMs`
// the server clock at tick nought; every screen steps a copy forward from the latest one it was
// sent. Only the block in hand and the one just finished carry a frame — the frame is the heavy
// part of the view, and an older block's is nobody's to draw.
export type BrawlMinigameBlock = {
  blockIndex: number;
  status: BrawlBlockStatus;
  // The tablet's own block: one hen, played on the host tablet (a turn locked to the tablet, a
  // team with nobody stepped out, the teaser). No phone is a pad for it.
  tablet: boolean;
  crew: BrawlCrewMember[];
  // The crew's size once the block has started; null while it is still assembling.
  crewSize: number | null;
  startedAtMs: number | null;
  // From block two on, the server clock from which a crew thumb may start the block: the beat
  // after the last one is held until then. Null on the first block, which is the host's to start.
  readyAtMs: number | null;
  frame: BrawlCrewFrame | null;
  outcome: BrawlCrewOutcome | null;
  // What the block banked (live while it runs) and everything it could: the kit it was dealt for
  // its crew, or — not yet started — for the crew as it stands.
  banked: number;
  total: number;
  skipped: boolean;
};

// The turn to beat: the finished turn that banked the biggest SHARE of what it was dealt, from
// any team before this one, carried from turn to turn by the plugin's round memory. A share and
// not a sum, because a crew of five is dealt a bigger street than a crew of three.
export type BrawlBestTurn = {
  teamId: string | null;
  teamName: string | null;
  banked: number;
  total: number;
};

// The body the back room is about (docs/minigames/brawl-crew-spec.md §5), as a surface names and
// draws him: a cast figure like any player's. On tonight's roster he is his own hen in his own
// team's colour; named by the pack alone he has no player id, no team and no outfit.
export type BrawlSleeperFigure = Omit<BrawlPlayerFigure, "playerId"> & { playerId: string | null };

// One player's numbers over a turn: the street's, and the back room's beside them (all nought on
// a turn that ended on the beach). `carried` is whole units toward the door.
export type BrawlTurnStats = BrawlCrewHenStats & BrawlCrewBackRoomTally;

// Nothing about a block is secret — the whole street is on the TV as it happens — so the host
// and display carry the same fields. The course is a RULE, not a roll: every team fights the same
// `blocksPerTurn` blocks off `courseSeed`, each furnished for the crew that showed up.
export type BrawlMinigameViewFields = {
  minigame: "BRAWL";
  phase: BrawlPhase;
  blockIndex: number;
  blocksPerTurn: number;
  courseSeed: number;
  // The level this team's turn ends on, dealt when the turn starts: the back room when the pack
  // names a sleeper who is not on this team, otherwise the beach. With `courseSeed` and
  // `blocksPerTurn` it is everything a screen needs to lay a block out.
  finale: BrawlCrewFinaleKind;
  // Who the pack says is asleep at Crossover's, or null when it names nobody. Carried on every
  // team's turn, his own included, so a surface can say why that team gets the beach.
  sleeper: BrawlSleeperFigure | null;
  // The team's players in roster order: who could step out, for the ready beat's "not out yet".
  roster: BrawlPlayerFigure[];
  blocks: BrawlMinigameBlock[];
  // The worth banked over the turn so far and everything the course holds for this team.
  banked: number;
  total: number;
  points: number | null;
  // The turn to beat, fixed for the whole turn; null until a team before this one has banked.
  bestTurn: BrawlBestTurn | null;
  // Once the turn is over: what each player did, by player id, for the results card.
  turnStats: Record<string, BrawlTurnStats> | null;
};

export type BrawlMinigameHostView = MinigameHostViewBase & BrawlMinigameViewFields;

export type BordenStretchStatus = "ready" | "running" | "done";

export type BordenPhase = "ready" | "running" | "finished";

// One player as the run-and-gun names them, BRAWL's twin: `avatarSrc` stays pack-relative, and
// team id and genre are the hen's colour and silhouette.
export type BordenPlayerFigure = CastPlayerFigure;

// One player in the room's crew: whose hen it is and her seat, the order she stepped out in. The
// seat is her colour on every screen for the whole game, whichever stretch she runs and in which of
// the pair's two places. A null player is the house hen (a team with no roster).
export type BordenCrewMember = {
  player: BordenPlayerFigure | null;
  seat: number;
};

// One stretch of the base as the room sees it (docs/minigames/base-borden-spec.md §0.3). `pair`
// is who runs it, as seats, in the frame's hen order: `pair[0]` is hen 0. While the crew is still
// stepping out the pairs are dealt for the crew as it stands; once the first stretch starts the
// crew is locked and so is every pair. `bottles` are what the pair carries in, hen by hen: the hot
// bottles handed on through the last gate. Started, `frame` is the room's own reading of the
// stretch at `frame.tick`, with `startedAtMs` the room clock at tick nought; only the stretch in
// hand and the one just finished carry one.
export type BordenMinigameStretch = {
  stretchIndex: number;
  status: BordenStretchStatus;
  pair: number[];
  bottles: BordenBottle[];
  startedAtMs: number | null;
  // From stretch two on, the room clock from which a thumb of the pair may start it: the beat after
  // the last stretch is held until then. Null on the first, which is the host's (or the room's).
  readyAtMs: number | null;
  frame: BordenFrame | null;
  outcome: BordenOutcome | null;
  // What the stretch banked (live while it runs) and everything it could, for the pair it was dealt.
  banked: number;
  total: number;
  skipped: boolean;
};

// Nothing about a stretch is secret, so the host and display carry the same fields. The base is a
// RULE, not a roll: every room runs the same stretches off `courseSeed`, each furnished for its pair.
export type BordenMinigameViewFields = {
  minigame: "BORDEN";
  phase: BordenPhase;
  stretchIndex: number;
  stretchesPerTurn: number;
  courseSeed: number;
  // The team's players in roster order: who could step out.
  roster: BordenPlayerFigure[];
  // Who stepped out, in seat order: the players the pairs are dealt from. On a tablet turn (nobody
  // stepped out) it is the roster, one hen a stretch, and `tablet` is set.
  crew: BordenCrewMember[];
  tablet: boolean;
  stretches: BordenMinigameStretch[];
  // The worth banked over the game so far and everything the base holds for this crew.
  banked: number;
  total: number;
  points: number | null;
  // Once the game is over: what each player did, by player id, for the end card.
  turnStats: Record<string, BordenHenStats> | null;
};

export type BordenMinigameHostView = MinigameHostViewBase & BordenMinigameViewFields;

export type MountClimbStatus = "ready" | "running" | "done";

export type MountPhase = "ready" | "running" | "finished";

// The server's own re-run of one climb's input log (`runMountClimb`): the only reading of a climb
// that scores. `share` is 1 on a mount, otherwise how far the crown got from the start toward the
// line; the hen it left behind is on the pile, not here.
export type MountMinigameClimbResult = {
  outcome: MountOutcome;
  endTick: number;
  share: number;
  bestHeight: number;
  falls: number;
};

// One player as the climber needs them named, BRAWL's twin: `avatarSrc` stays pack-relative and
// the surface resolves it against the server origin; team id and genre are the hen's colour and
// silhouette.
export type MountPlayerFigure = CastPlayerFigure;

// One player's climb. There is no second attempt: a climb ends on a mount or at its clock, its hen
// joins the pile where it stopped, and the tablet moves on to the next teammate.
export type MountMinigameClimb = {
  climbIndex: number;
  // Whose climb it is; null climbs the house hen in the team colour.
  player: MountPlayerFigure | null;
  status: MountClimbStatus;
  /** This climb's clock by the published rule, fixed when it comes into hand; null before. */
  climbTicks: number | null;
  /** The climb in hand's log; emptied once the climb is refereed (its hen is on the pile). */
  inputs: MountInputSample[];
  skipped: boolean;
  result: MountMinigameClimbResult | null;
};

// Nothing about a climb is secret — the whole pile is on the TV as it happens — so the host and
// display carry the same fields, as BRAWL does. The pile is round memory: it outlives the turn,
// so the second team climbs the first team's hens and the last team climbs everyone.
export type MountMinigameViewFields = {
  minigame: "MOUNT";
  climbIndex: number;
  climbsPerTurn: number;
  /** The published clock rule, for the briefing line and the TV. */
  rules: MountClimbRules;
  /** The round's pile as it stands: every earlier turn's hens and this turn's refereed ones. */
  pile: MountPile;
  /** Every player on the pile or in this turn, so a head and a team colour can be drawn on each hen. */
  figures: Record<string, MountPlayerFigure>;
  climbs: MountMinigameClimb[];
  /** The sum of this turn's shares so far, and the points it is worth now. */
  shareBanked: number;
  pointsSoFar: number;
} & (
  | { phase: "ready" | "running"; points: null }
  | { phase: "finished"; points: number }
);

export type MountMinigameHostView = MinigameHostViewBase & MountMinigameViewFields;

export type MinigameHostView =
  | TriviaMinigameHostView
  | GeoMinigameHostView
  | SongGuessMinigameHostView
  | JoustMinigameHostView
  | FappyMinigameHostView
  | SchlonicMinigameHostView
  | BrawlMinigameHostView
  | BordenMinigameHostView
  | MountMinigameHostView
  | RecreateMinigameHostView
  | DrawingMinigameHostView
  | EmojiCharadesMinigameHostView;

// The host views a contestant's phone may be handed (`player:minigameHostView`): the three arcade
// relays, and nothing else. Each carries the same fields as its display view — no answer, no
// secret — which the runtimes' tests pin. A crew game's phones are pads and are handed no view.
export type ContestantMinigameHostView =
  | FappyMinigameHostView
  | SchlonicMinigameHostView
  | JoustMinigameHostView;

export type TriviaMinigameDisplayView = MinigameDisplayViewBase & {
  minigame: "TRIVIA";
  promptCursor: number;
  // Not an answer — a count of questions the team has left. TRIVIA is
  // host-paced, so the TV has no clock to tell the room the turn is over; the
  // count reaching zero is the only signal it gets.
  attemptsRemaining: number;
  // The choices are public — the room reads them off the TV and answers aloud — but which one is
  // right is not: the host judges it on the tablet.
  currentPrompt: (Pick<TriviaPrompt, "id" | "question"> & { choices: string[] | null }) | null;
};

// Answer-safe: the display never receives the current prompt; prompt text
// only appears via `reveal` after the tablet resolves the prompt.
export type DrawingMinigameDisplayView = MinigameDisplayViewBase & {
  minigame: "DRAWING";
  strokes: DrawingStroke[];
  reveal: DrawingPromptReveal | null;
};

// The clip the TV plays. Carrying the audio filename is the same class of
// disclosure as GEO's `imageSrc`: an asset the display must fetch to render the
// round at all. The ANSWER fields — title and artist — stay host-only until the
// host has ruled on BOTH halves of it, which is what the answer-safety tests
// pin: the room hears the ruling and reads the answer in the same beat.
export type SongGuessMinigameDisplayClip = {
  audioFileName: string;
  clipStart: number;
  clipEnd: number;
};

// Both halves ruled, so neither is `null` here — a pending mark never reaches
// the TV, and a reveal with one half missing is not a reveal.
export type SongGuessVerdict = {
  title: boolean;
  artist: boolean;
};

// The reveal card, and a `MinigameRevealWindow` like DRAWING's: both stamps are
// the server's clock, and the TV times the hold from arrival for the
// difference between them (`resolveRevealDurationMs`), never against its own
// `Date.now()`.
export type SongGuessMinigameDisplayReveal = {
  title: string;
  artist: string;
  audioFileName: string;
  revealStart: number;
  verdict: SongGuessVerdict;
  // This song's points, not the turn's running total — the total stays off
  // this surface (DESIGN.md §2.13).
  pointsEarned: number;
  revealedAtMs: number;
  expiresAtMs: number;
};

export type SongGuessMinigameDisplayView = MinigameDisplayViewBase & {
  minigame: "SONG_GUESS";
  songCursor: number;
  songsTotal: number;
  // Not an answer — the TV needs it to tell a replay (restart from the top)
  // apart from a resume after the host paused mid-clip.
  replayUsed: boolean;
  // What each half (title, original artist) is worth tonight, for the hint.
  pointsPerMark: number;
} & (
    // `idle` carries the clip too so the TV can preload the file before the
    // host presses play, rather than buffering into the first bar.
    | {
        phase: "idle" | "clip_playing" | "clip_paused";
        clip: SongGuessMinigameDisplayClip;
      }
    // `reveal` is `null` while the host is still ruling: the phase is on the
    // TV as "and the ruling is…", the answer is not.
    | { phase: "reveal"; reveal: SongGuessMinigameDisplayReveal | null }
    | { phase: "done" }
  );

// Answer-safe: the display never receives `currentSubject`. Subject text
// reaches the TV only inside `reveal`, after the tablet resolves it.
export type EmojiCharadesMinigameDisplayView = MinigameDisplayViewBase & {
  minigame: "EMOJI_CHARADES";
  // A rule, not an answer: it is what the award pill on the TV says a solved
  // subject was worth.
  pointsPerCorrect: number;
} & (
    | {
        status: "playing";
        emojiSequence: string[];
        reveal: EmojiCharadesSubjectReveal | null;
      }
    | {
        // The turn's last verdict lands here, so the reveal rides along: without it the
        // room never learns the final subject's answer.
        status: "turn_complete";
        reveal: EmojiCharadesSubjectReveal | null;
      }
  );

export type JoustMinigameDisplayView = MinigameDisplayViewBase & JoustMinigameViewFields;

export type FappyMinigameDisplayView = MinigameDisplayViewBase & FappyMinigameViewFields;

export type SchlonicMinigameDisplayView = MinigameDisplayViewBase & SchlonicMinigameViewFields;

export type BrawlMinigameDisplayView = MinigameDisplayViewBase & BrawlMinigameViewFields;

export type BordenMinigameDisplayView = MinigameDisplayViewBase & BordenMinigameViewFields;

export type MountMinigameDisplayView = MinigameDisplayViewBase & MountMinigameViewFields;

export type MinigameDisplayView =
  | TriviaMinigameDisplayView
  | GeoMinigameDisplayView
  | SongGuessMinigameDisplayView
  | JoustMinigameDisplayView
  | FappyMinigameDisplayView
  | SchlonicMinigameDisplayView
  | BrawlMinigameDisplayView
  | BordenMinigameDisplayView
  | MountMinigameDisplayView
  | RecreateMinigameDisplayView
  | DrawingMinigameDisplayView
  | EmojiCharadesMinigameDisplayView;

export type RoomFatalError = {
  code: "CONTENT_LOAD_FAILED";
  message: string;
};

export type RoomState = {
  phase: Phase;
  // NIGHT is the full show; QUICK_PLAY drops EATING and runs the queue the
  // host built at /quickplay. Reset Game returns the room to NIGHT.
  sessionMode: SessionMode;
  // 0 means pre-round state; rounds in progress are 1..N.
  currentRound: number;
  // Total rounds scheduled for the active game.
  totalRounds: number;
  players: Player[];
  teams: Team[];
  // Filenames under `content/local/audio/lobby/`, in playback order. Boot
  // content, not gameplay state: it is seeded by the content load and then
  // never mutated by a phase advance.
  lobbyPlaylist: string[];
  // Filenames under `content/local/audio/eating/`, the same convention: the
  // bed under the wings, and nothing else in the night.
  eatingPlaylist: string[];
  gameConfig: GameConfigFile | null;
  currentRoundConfig: GameConfigRound | null;
  turnOrderTeamIds: string[];
  roundTurnCursor: number;
  completedRoundTurnTeamIds: string[];
  activeRoundTeamId: string | null;
  activeTurnTeamId: string | null;
  timer: RoomTimerState | null;
  // Wall-clock instant the INTRO count-in ends, or null when none is armed.
  // Only INTRO ever carries one, and every phase transition clears it.
  gameStartCountdownEndsAt: number | null;
  // What the TV's speaker is doing, and whether it is doing it. Server-owned
  // for the same reason `timer` is: the host can pause and skip, so playback
  // is a mutation target rather than something the display derives.
  musicPlayback: RoomMusicPlaybackState | null;
  // The TV's master volume, 0–1. Deliberately NOT inside `musicPlayback`: that
  // slot is null on every silent phase, and the host's volume has to survive
  // EATING as well as a reset and a display refresh.
  musicVolume: number;
  // The TV's sound-effects level, 0–1, applied to the `sfx` bus every game's
  // cues leave through (`@wingnight/audio`). A room setting like the music
  // volume, and for the same reasons kept beside it rather than anywhere else.
  sfxVolume: number;
  minigameHostView: MinigameHostView | null;
  minigameDisplayView: MinigameDisplayView | null;
  wingParticipationByPlayerId: Record<string, boolean>;
  pendingWingPointsByTeamId: Record<string, number>;
  pendingMinigamePointsByTeamId: Record<string, number>;
  fatalError: RoomFatalError | null;
  canRedoScoringMutation: boolean;
  canAdvancePhase: boolean;
  // Whose faces a phone has claimed, and which of those phones has a live
  // socket right now (a claimed phone that is not connected is asleep). Ids
  // only, always in roster order: the join token and every claim secret stay
  // in the server's claim store, so nothing a snapshot carries can seat a
  // phone. Written by the server from that store, never derived by a client.
  claimedPlayerIds: string[];
  connectedPlayerIds: string[];
  // The host's per-round choice of where an arcade relay is played (`MinigameDeviceMode`). Only
  // rounds of a `CONTESTANT_MINIGAME_TYPES` game can carry one; the rest play on the tablet.
  roundDeviceModes: RoundDeviceModes;
  // The arcade turn in hand — its locked device mode, whose leg it is and which device writes
  // it — from the turn's briefing to its results. Null outside one, and for every other game.
  contestantTurn: ContestantTurn | null;
  // The crew turn in hand — a game the whole active team plays at once from its phones: the
  // locked device mode, whose phones may play, and each one's pad. Null outside one, and for
  // every game that is not a crew game (`CREW_MINIGAME_TYPES`).
  crewTurn: CrewTurn | null;
};

type DisplaySafeRoomStateKeys =
  | "phase"
  | "sessionMode"
  | "currentRound"
  | "totalRounds"
  | "players"
  | "teams"
  | "lobbyPlaylist"
  | "eatingPlaylist"
  | "gameConfig"
  | "currentRoundConfig"
  | "turnOrderTeamIds"
  | "roundTurnCursor"
  | "completedRoundTurnTeamIds"
  | "activeRoundTeamId"
  | "activeTurnTeamId"
  | "timer"
  | "gameStartCountdownEndsAt"
  | "musicPlayback"
  | "musicVolume"
  | "sfxVolume"
  | "minigameDisplayView"
  | "wingParticipationByPlayerId"
  | "pendingWingPointsByTeamId"
  | "pendingMinigamePointsByTeamId"
  | "fatalError"
  | "canRedoScoringMutation"
  | "canAdvancePhase"
  | "claimedPlayerIds"
  | "roundDeviceModes"
  | "contestantTurn"
  | "crewTurn";

export const DISPLAY_SAFE_ROOM_STATE_KEYS = [
  "phase",
  "sessionMode",
  "currentRound",
  "totalRounds",
  "players",
  "teams",
  "lobbyPlaylist",
  "eatingPlaylist",
  "gameConfig",
  "currentRoundConfig",
  "turnOrderTeamIds",
  "roundTurnCursor",
  "completedRoundTurnTeamIds",
  "activeRoundTeamId",
  "activeTurnTeamId",
  "timer",
  "gameStartCountdownEndsAt",
  "musicPlayback",
  "musicVolume",
  "sfxVolume",
  "minigameDisplayView",
  "wingParticipationByPlayerId",
  "pendingWingPointsByTeamId",
  "pendingMinigamePointsByTeamId",
  "fatalError",
  "canRedoScoringMutation",
  "canAdvancePhase",
  "claimedPlayerIds",
  "roundDeviceModes",
  "contestantTurn",
  "crewTurn"
] as const satisfies readonly DisplaySafeRoomStateKeys[];

type DisplaySafeRoomStateKey = (typeof DISPLAY_SAFE_ROOM_STATE_KEYS)[number];

// A guest's phone sees the room through its OWN allow-list, not the display's
// minus a key: the display list grows with every TV feature, and a key added
// for the TV must not reach a phone by default. What a phone needs today is
// who is here, who is on which team, whose faces are taken, and where the night
// is. Never `minigameHostView` (answers), never `gameConfig` (every game's
// rules and the round order), never the playlists; `minigameDisplayView` stays
// out too until a game's phone surface asks for exactly the fields it needs.
// `contestantTurn` is the one game field here: whose leg it is and which device
// writes it, so a phone knows to play, to get ready, or to watch the TV. It is
// ids, a leg number and a mode — nothing a turn could cheat with. `crewTurn` is its twin for a
// game the whole team plays at once: whose phones are pads, and each pad's slot, hearts and state.
// Anything only one player may see goes over that player's own channel
// (`player:self`, and the contestant's `player:minigameHostView`), never into
// this shared snapshot.
export const PLAYER_SAFE_ROOM_STATE_KEYS = [
  "phase",
  "sessionMode",
  "currentRound",
  "totalRounds",
  "players",
  "teams",
  "turnOrderTeamIds",
  "activeRoundTeamId",
  "activeTurnTeamId",
  "claimedPlayerIds",
  "contestantTurn",
  "crewTurn"
] as const satisfies readonly (keyof RoomState)[];

type PlayerSafeRoomStateKey = (typeof PLAYER_SAFE_ROOM_STATE_KEYS)[number];

export type HostRoomStateSnapshot = RoomState;

export type DisplayRoomStateSnapshot = Pick<RoomState, DisplaySafeRoomStateKey>;

export type PlayerRoomStateSnapshot = Pick<RoomState, PlayerSafeRoomStateKey>;

export type RoleScopedStateSnapshotEnvelope =
  | {
      clientRole: "HOST";
      roomState: HostRoomStateSnapshot;
    }
  | {
      clientRole: "DISPLAY";
      roomState: DisplayRoomStateSnapshot;
    }
  | {
      clientRole: "PLAYER";
      roomState: PlayerRoomStateSnapshot;
    };

export type RoleScopedSnapshotByRole<TRole extends SocketClientRole> = Extract<
  RoleScopedStateSnapshotEnvelope,
  { clientRole: TRole }
>["roomState"];

export const toDisplayRoomStateSnapshot = (
  roomState: RoomState
): DisplayRoomStateSnapshot => {
  const displaySnapshot = {
    phase: roomState.phase,
    sessionMode: roomState.sessionMode,
    currentRound: roomState.currentRound,
    totalRounds: roomState.totalRounds,
    players: roomState.players,
    teams: roomState.teams,
    lobbyPlaylist: roomState.lobbyPlaylist,
    eatingPlaylist: roomState.eatingPlaylist,
    gameConfig: roomState.gameConfig,
    currentRoundConfig: roomState.currentRoundConfig,
    turnOrderTeamIds: roomState.turnOrderTeamIds,
    roundTurnCursor: roomState.roundTurnCursor,
    completedRoundTurnTeamIds: roomState.completedRoundTurnTeamIds,
    activeRoundTeamId: roomState.activeRoundTeamId,
    activeTurnTeamId: roomState.activeTurnTeamId,
    timer: roomState.timer,
    gameStartCountdownEndsAt: roomState.gameStartCountdownEndsAt,
    // A track title is not privileged information, so the whole of it goes to
    // the display: the TV is the surface that has to render the strip.
    musicPlayback: roomState.musicPlayback,
    musicVolume: roomState.musicVolume,
    sfxVolume: roomState.sfxVolume,
    minigameDisplayView: roomState.minigameDisplayView,
    wingParticipationByPlayerId: roomState.wingParticipationByPlayerId,
    pendingWingPointsByTeamId: roomState.pendingWingPointsByTeamId,
    pendingMinigamePointsByTeamId: roomState.pendingMinigamePointsByTeamId,
    fatalError: roomState.fatalError,
    canRedoScoringMutation: roomState.canRedoScoringMutation,
    canAdvancePhase: roomState.canAdvancePhase,
    // Ids only — the TV counts the phones that are in.
    claimedPlayerIds: roomState.claimedPlayerIds,
    // The TV's briefing says "grab your phone" or "grab the tablet" from these.
    roundDeviceModes: roomState.roundDeviceModes,
    contestantTurn: roomState.contestantTurn,
    // The TV's crew strip and its ready beat read who has stepped out from this.
    crewTurn: roomState.crewTurn
  } satisfies DisplayRoomStateSnapshot;

  return displaySnapshot;
};

// The host sees everything but the display view, which is the TV's copy of the turn the tablet already holds as
// `minigameHostView` — shipping both sent a DRAWING board twice in every snapshot, so the tablet
// paid twice the bytes the TV did. The one exception is a contestant's phone leg, where the tablet
// mirrors the TV's picture instead of running the game (ContestantPhoneMonitor). Null rather than
// absent: the key stays in the type, and a null view is what every host reader already handles.
export const toHostRoomStateSnapshot = (roomState: RoomState): HostRoomStateSnapshot => {
  return {
    ...roomState,
    minigameDisplayView: isContestantPhoneLeg(roomState.contestantTurn) ? roomState.minigameDisplayView : null
  };
};

// Built key by key from the allow-list's own fields, never by spreading the
// room and deleting: a field added to `RoomState` stays off the phone until
// someone writes it in here.
export const toPlayerRoomStateSnapshot = (
  roomState: RoomState
): PlayerRoomStateSnapshot => {
  const playerSnapshot = {
    phase: roomState.phase,
    sessionMode: roomState.sessionMode,
    currentRound: roomState.currentRound,
    totalRounds: roomState.totalRounds,
    players: roomState.players,
    teams: roomState.teams,
    turnOrderTeamIds: roomState.turnOrderTeamIds,
    activeRoundTeamId: roomState.activeRoundTeamId,
    activeTurnTeamId: roomState.activeTurnTeamId,
    claimedPlayerIds: roomState.claimedPlayerIds,
    contestantTurn: roomState.contestantTurn,
    crewTurn: roomState.crewTurn
  } satisfies PlayerRoomStateSnapshot;

  return playerSnapshot;
};

export function toRoleScopedSnapshotEnvelope(
  clientRole: "HOST",
  roomState: RoomState
): { clientRole: "HOST"; roomState: HostRoomStateSnapshot };
export function toRoleScopedSnapshotEnvelope(
  clientRole: "DISPLAY",
  roomState: RoomState
): { clientRole: "DISPLAY"; roomState: DisplayRoomStateSnapshot };
export function toRoleScopedSnapshotEnvelope(
  clientRole: "PLAYER",
  roomState: RoomState
): { clientRole: "PLAYER"; roomState: PlayerRoomStateSnapshot };
export function toRoleScopedSnapshotEnvelope(
  clientRole: SocketClientRole,
  roomState: RoomState
): RoleScopedStateSnapshotEnvelope;
export function toRoleScopedSnapshotEnvelope(
  clientRole: SocketClientRole,
  roomState: RoomState
): RoleScopedStateSnapshotEnvelope {
  // The host sees everything but a pick before its turn settles: who has bet, not which way.
  if (clientRole === "HOST") {
    return {
      clientRole: "HOST",
      roomState: toHostRoomStateSnapshot(roomState)
    };
  }

  if (clientRole === "PLAYER") {
    return {
      clientRole: "PLAYER",
      roomState: toPlayerRoomStateSnapshot(roomState)
    };
  }

  return {
    clientRole: "DISPLAY",
    roomState: toDisplayRoomStateSnapshot(roomState)
  };
}
