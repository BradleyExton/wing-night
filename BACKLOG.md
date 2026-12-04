# Wing Night — Backlog

Open work, distilled from the `.work/` ticket log before that system was removed (2026-09-14).
Ordering within each section is rough priority. `SPEC.md` is scope, `DESIGN.md` is the visual
system, `AGENTS.md` is the engineering standards — this file is only "what's left to build".

Verification for anything here is the gate in `CLAUDE.md` ("Verify before claiming done"): lint,
typecheck and test, plus the Playwright runs it names for client, minigame-surface and
guest-portal changes.

---

## Waiting on Brad

Decisions and to-dos that lived only in chat handoffs (2026-10-14, 2026-10-22), moved here when
those notes were retired.

- **The tie-break rule.** `SPEC.md` used to promise sudden-death trivia; nothing is built. A tied
  finish shows a "sudden death decides the champion" hint on the TV and crowns no one
  (`FinalResultsStageBody/copy.ts`), and the host settles it by hand. Options raised: sudden-death
  trivia, most mini-game points, a shared win, or a host-run face-off with one button per tied team
  (the recommendation at the time). Pick one, then build it and make the hint tell the truth.
- **The pack's point retune was proposed and never applied.** From the 2026-10-03 point-system
  audit: per-round `minigameMax` of 8 / 10 / 12 / 12 / 15 / 15 / 25 / 35, `joust.pointsPerTopple`
  2, `emojiCharades.pointsPerCorrect` 2, `songGuess.pointsPerMark` 2, `drawing.pointsPerCorrect` 3
  and `recreate.pointsPerIngredient` 5. The pack still runs `defaultMax` 15 / `finalRoundMax` 20
  with no per-round caps. The numbers were worked out against the round order of the day, so
  re-check them against the pack's current order. Brad applies it by hand in
  `~/wing-night-content/local/gameConfig.json`: back the file up first, restart the server after.
- **Does closing team picks also freeze the wardrobe?** Today it stays open and only what the
  last `pack:pull` copied reaches the TV (`docs/bird-wardrobe-build-plan.md`, open question 7).
- **PASS_AND_PLAY.** `SPEC.md` described host controls hiding while the playing team holds the
  tablet, with a press-and-hold unlock. It was never built, and SPEC now says so. Build it or
  strike it.
- **Content the night pack still owes.** No EATING playlist (`local/audio/eating/` does not
  exist, so eating is silent), no recorded sound takes for Streets of Barrie
  (`local/assets/sfx/` has FAPPY, JOUST and Dunlop Dash only), no `trivia.json` of its own, and
  the Name That Cheese clip times had not been listened through as of October.
- **Never played at a real table:** Mount Your Hens, Streets of Barrie (the swan, the helmet
  goose's honk window, the heart price), Base Borden.

---

## Audio / music

### Announcer voice (pre-rendered)
A game-show announcer on the TV: it explains each minigame, calls the round and its sauce,
introduces the teams, calls the lead after results, and closes the night. The host works the room in
character (Price-is-Right framing, host plus helper), so the app is the ANNOUNCER, never the host.

**Decided with the user (2026-09-16):**
- **Pre-rendered MP3s, not live TTS.** Lines are written, rendered to audio ahead of time, and
  enumerated from `<pack>/local/audio/announcer/` at boot — the lobby-playlist convention, and the
  same local-file pipeline as the anthems. No cloud call and no TTS engine in the party's critical
  path, and every line is auditionable before guests arrive.
- **Cue coverage:** how-to-play per minigame (MINIGAME_INTRO), round + sauce intro (MINIGAME_INTRO),
  team intros and a post-results standings call, and a winner/finale line.

**What pre-rendering can and cannot say.** Rosters and teams are AUTHORED content, known before the
party — so per-team and even per-player lines are perfectly renderable, which is what makes "Scorch
Squad takes the lead" a static file rather than a synthesis problem. Only live numbers are out:
scores, wing counts, "three players ate". Keep numbers on the screen and out of the voice, or the
first score that isn't 2 makes the announcer wrong.

**The blocking design question, and it is not the audio files.** The display owns exactly ONE
`<audio>` element — `data-team-anthem` in `DisplayBoard/index.tsx` — with exactly ONE claimant,
`useMusicPlaybackCue`, which renders the server's `musicPlayback` state and decides nothing itself.
(`useTimesUpChime` is not a claimant: it is WebAudio, on the HOST, so it never touches the TV.) That
single-claimant shape is newer and cleaner than the two phase-disjoint cues it replaced, but it does
NOT answer the announcer, whose line and the team anthem fire at the SAME moment, both at
MINIGAME_INTRO — two things wanting the speaker at once is exactly what one element and one
`musicPlayback` slot cannot express. Settle this before writing a cue table:
- Sequence them (line, then anthem) on the single element — simplest, and it makes the anthem's start
  depend on a line's duration, which the client cannot know until the file loads.
- Two elements with the voice ducking the anthem — the better party moment, and the reason the
  single-element rule needs restating rather than copying: it exists to stop two music cues
  competing for the speaker, not to ban a voice channel over a music channel.
- An audio director owning every cue, with the cues as data. Most work, and the only option where a
  line and an anthem can be concurrent rather than one displacing the other.

**Start from the music model, not from scratch.** `musicPlayback` is already server-authoritative
room state with host-gated `music:*` mutations and a display-reported `music:trackEnded`; whatever
the announcer becomes, it is a second speaker channel alongside that one, not a parallel invention.
Since 2026-09-28 the Web Audio side has a `voice` bus waiting for it in `packages/audio`
(`setAudioBusLevel("voice", …)`), separate from the `sfx` bus every game's cues leave through — so a
spoken line can duck the effects without any board knowing.

**Non-negotiables:**
- A cue with no file is SILENT, never fatal and never a blocked phase transition. A party must not
  stall because one MP3 is missing, so this is a `playQuietly` best-effort path like every existing
  media call — not a content validator that fatals the boot.
- Cue → filename resolution is pure and deterministic, tested directly. No randomness anywhere: a
  display refresh mid-phase must replay the same line, not a different one.
- The announcer never speaks host-only information, same snapshot-privacy rule as everything else on
  the display.

The `playQuietly`/`stopQuietly` pair the two existing cues share lives in
`DisplayBoard/displayMediaPlayback/`; a third claimant belongs there too rather than re-deriving
best-effort playback.

**Author-time tooling:** a `tools/` script rendering a lines file to MP3s, in the shape of
`tools/import-geo-photos`. macOS `say -o` is offline and free and good enough to develop against; a
better voice later replaces the files without touching a line of app code, which is the point of
pre-rendering.

**Suggested first slice:** the three how-to-play cues only. One phase, three files, no dynamic
content — and it still forces the single-speaker decision above, which is the part that will be
expensive to change later.

**Out of scope:** live TTS, any spoken number, announcer volume UI, and a host "replay that line"
control until someone actually wants one.

A separate `docs/ai-announcer-spec.md` sits on an unmerged branch (see "Parked on unmerged
branches" below). It was never reconciled with the decisions above, which stand.

---

## Team-targeted prompts

`featuredPlayers` tags already exist on every prompt bank, and `loadContent` filters packs down to
prompts featuring someone on tonight's roster (see `docs/minigame-authoring-guide.md` 5.2). The
deferred half is *targeting*: serving each team the prompts featuring **their own** members, so a
photo of Jordan comes up on Jordan's team's turn.

- Needs player data threaded into the runtimes. `createInitialState` currently takes `teamIds` and
  nothing else about who those teams contain, and `Team.playerIds` is empty until team setup runs —
  so this is runtime state, not something the content loader can pre-compute.
- Collides with the seeded prompt cursor. Geo spaces teams out with
  `resolveSeededPromptCursor(...) % prompts.length`; per-team pools mean that wrapping cursor has to
  become a per-team selection instead, and the "same pack, different offsets" invariant goes away.
- Decide the fallback before building: what a team with no photos of its members sees. Falling back
  to the roster-filtered pack is probably right, but it means targeting is best-effort and the rule
  needs stating in the host UI, not just the code.

### Shared photo library (ADR-0004)

Photos are becoming the substance of the game rather than GEO's private asset folder, and the facts
about a photo — where it was taken, who is in it — currently get retyped into each game's prompt
bank. `docs/adr/ADR-0004-shared-photo-library.md` proposes one manifest per pack
(`<pack>/local/photos.json`) plus a served image tree under `assets/photos/`, with game content
referencing a `photoId` and the content loader filling in `imageSrc` and `featuredPlayers` from the
manifest before the roster filter runs.

- **Takeout buys people, not places.** The sidecar carries taken-at and a `people` list from named
  face groups, and the real account already has twenty named clusters and the event albums. But the
  "hot ones" album was walked in the web UI on 2026-09-18: location estimation is on and the photos
  still have no location — four of thirty kept EXIF GPS, the other twenty-six offer "Add a
  location". Coordinates are authored by hand; the export is worth having for the tags.
- **Blocked on that export landing**, not on design. Build the importer against the real unzipped
  Takeout, never against invented fixtures — the last two photo passes both failed on assumptions
  about what Google actually emits.
- **Decide the non-player rule first.** See the ADR's consequences: copying a photo's full `people`
  list into `featuredPlayers` would drop good cards and warn about friends who simply are not
  playing.

---

## Minigames

These are `MinigameRuntimePlugin` packages registered on server and client like
trivia/geo/drawing. Read `docs/minigame-authoring-guide.md` first — adding a `MinigameType` breaks
every `Record<MinigameType, …>` in the repo until fully wired, so there's no throwaway half-state.

### Streets of Barrie — the whole team at once

Drafted 2026-11-16, part built: [docs/minigames/brawl-crew-spec.md](docs/minigames/brawl-crew-spec.md).
The relay became every player on the active team on the street together, each on their own phone
as a gamepad, with up and down movement, teammate revives, and the server sequencing everyone's
inputs. Steps 1–5 of its §0.8 are built (§0.10, 2026-11-17): a team plays it from its own phones
on the real street, with the wall's crew strip, wave meter, endings, sound and results. Left, in
order: step 6 (tablet mode and solo, one hen on the tablet and the teaser), step 7 (e2e and
keyboard-driven pads in the sandbox), step 8 (docs and clean-up: fold the crew spec into
`brawl-spec.md`) and step 9 (a table: five real phones on the party Wi-Fi and the real TV). Its
§4 lists what Brad still has to confirm.

**The finale slot, and the back room at Crossover's** (its §5). Brad played and passed the
prototype; the room is built through its scene (steps F1 to F3, 2026-11-20): the sim, the
runtime dealing it per team from `minigameRules.brawl.sleeper`, and the building, the sleeper, the
staff and his wallet on the street. The same day the building was repainted from the reference
pictures and two of the house's dancers were put on the couch with him: they are the first out
for him once the crew lifts him (Brad's call, replacing "nobody pecks a dancer"). Playable at `/dev/minigame/brawl?seed=fixture` (Skip block
twice; W A S D and Space). The throwaway lab is gone. F4 was built on 2026-11-21 (its §5.9): his
wallet is the sign's clock with the next bill burning, the carrier is marked on her chip, the
ready plate names him, the room has its own three endings (the cab, tucked back in, out with the
bins), the bouncer and the floor staff are dressed, and there are two awards and four sounds.
Left: Brad playing it and hearing it, then naming a sleeper in the pack; the rest of the wave's
costumes and the bouncer going for the carrier. F5 was built the same day (§5.10): the e2e suite
plays one whole extraction from the keyboard on a clock the test owns, and the room is in
`DESIGN.md` §2.14A. All five steps of the back room are built, and it merged to main on
2026-12-03 (`878def17`).

### Streets of Barrie — carried over from the depth pass

The October depth pass (three tiers, all shipped 2026-10-02 on the relay the crew game has since
replaced; research in
[docs/research/brawl-depth-and-strategy.md](docs/research/brawl-depth-and-strategy.md)) left two
things that still apply:

- **Still an idea:** phone-held spectator reinforcements (a new surface).
- **Do not:** add a third verb, make mashing fatal, ship an unanswerable goon, randomise the course
  per team, or hide a modifier.

### SCHLONIC skate/downtown — follow-ups

The 2026-09-28 pass put the hen on a skateboard down Dunlop Street: kickflips, grind rails, a
trench and a raccoon. What it could not check from a desk:

- **Listen to the new synth cues at a table** — `ollie`, `land`, `grindStart`/`grind`/`grindStop`,
  `thud`, `chitter` (`packages/minigames/schlonic/src/client/audio`). `thud` and `chitter` are the
  likeliest to want recorded ElevenLabs takes in the pack (`assets/sfx/schlonic/<cue>-N.mp3`), the
  way the slap, squelch and burp got theirs.
- **Table-check the rail timing.** A tap that comes down on the rail late only grinds its last
  third, and the rail now stands 16.5 up (just over the rider's head, just under a tap's peak):
  see whether players find the landing or keep hopping the thorns.
- **The wipeout's runaway board has never been seen on screen.** A real wipeout is near
  unreachable (the floor lines keep hands full), so the board shooting off in the bail during a
  wipeout was built blind. If the room is ever to see one, the zone generator wants a stretch
  with no floor line before a hazard.
- **FAPPY's frame rate over the composited skyline** (two parallax bands of `@wingnight/scenery`
  landmarks) has not been checked on the Android host tablet.

### Dunlop Dash relay and crowd — follow-ups

The 2026-09-29 pass made the street one relay course (a leg per rider, the other team's rider
as the ghost on each leg), retired the schlong kit for the Dunlop Street crowd and furniture,
and renamed the game Dunlop Dash. What it could not check from a desk:

- **Table-check the sway timings** (`SCHLONIC_HAZARDS` in `packages/shared/src/schlonic/world`):
  the roadie's cab at 7 either side over 260 ticks, the show-goer at 9 over 150, the goose at 5
  over 110. The show-goer is meant to be the one you cannot read; if it is the one nobody clears,
  slow it.
- **Look at the crowd from the sofa.** The birds are the cast figure at 0.13–0.165 scale in a
  crow's black or a pigeon's grey; the tent, the sleeper and the goose are their own drawings.
  If any of the six does not read as what it is at TV distance, it is the drawing, not the sim.
- **The pack's `runsPerTurn` is 3 and the teams are 5.** A relay "for the whole team" wants
  every rider on the street: 5 legs of 14 chunks is about the same length as today's 3 of 22.
  Brad's call, in `~/wing-night-content/local/gameConfig.json`.
- **The kicker's cue is still `spring`** (the pack's takes are filed as `spring-N.mp3`), and the
  `pop` takes in the pack are orphaned now that nothing pops. The goose has no honk of its own
  yet — `chomp` and `burp` carry the wipeout — and a `squawk` take exists in the pack unused.
- **The handoff is still a cut.** Since 2026-09-30 every handoff is at Crossover's (brought over
  from across the road): the next rider waits past the post facing the runner, and the leg after
  opens with the last rider behind the line. Nothing moves between the two yet — no tag, no
  push-off — and Crossover's is really out on the highway, not on Dunlop; if a real Dunlop
  landmark gets drawn, it replaces it at the handoff.
- **Retune the crowd gap at a table.** The one of the crowd past a piece of furniture now stands
  `SCHLONIC_RIDE_ON_CROWD_GAP` (44) past its end — a fast roll off the handrail lands about 24
  past it. If the room finds the stretch empty, shorten it, but never under the landing.
- **Par after the smaller wings.** `wingRadius` went 2.6 → 2 and the kit reshuffled; a crude
  hop-over bot banks about 90 a leg on the party seed against par 120 (about 100 before). Check
  a real run before the night.
- **Play the new jump at a table.** 2026-09-29 added the coyote window (6 ticks), the jump
  buffer (8), a heavier fall (×1.6 past the peak), a wider tap-to-hold gap (~17 vs ~30 up) and
  the mid-air slam (`SCHLONIC_WORLD` in `packages/shared/src/schlonic/world`). The hop-over bot
  banks the same against par as before, but the slam has never been felt on a tablet: if
  players slam by accident (a nervous double tap), raise `slamMinClearance` or drop the slam.
  The slam has no drawing of its own yet — the rider pitches nose-down off its speed, and the
  landing is the ordinary clack; a puff of dust on a slam landing would sell it.

### FAPPY — the TV camera SCHLONIC got

FAPPY's TV is still a mirror of the tablet: the same 16:9 box, the bird 40 of 160 units in. The
lead the SCHLONIC wall now gives the couch (the next hazard a beat before the holder sees it)
would do the same for the gates and the seeded eagles. It is not a one-line switch, though:
`FappyScene` sizes the bird, the waiter, the puff and the goo as HTML boxes in container units
tied to the 160-wide box (`left-[20cqw]`, `h-[9cqw]`, `--fappy-unit:0.625cqw`), so a wider camera
means deriving every one of those from the camera rather than from the box. Do it when FAPPY is
next open; SCHLONIC's `camera/index.ts` is the shape to copy.

### FAPPY — undo of a server-timed-out relay times it out again

The relay's limit is enforced by the server's deadline scheduler, so the time-out lands with no
device's help (a contestant's phone may be the one flying). Undo after that time-out restores the
state from before it — which is still past the limit — and the scheduler fires `timeOut` again on
the next broadcast. Known and left: a timed-out relay is over, and the host's tool for a relay to
fly again is Reset turn. If undo ever has to reopen one, the undo point would need to carry the
limit forward (or the scheduler would need to skip a deadline an undo just restored).

### Forgery Studio (RECREATE) — follow-ups
The game shipped 2026-09-18: a doctored party photo on the TV, the team writes the prompt they
think made it, the server sends that prompt (with the source photo) to the Gemini image API once
per attempt, and the host scores the PROMPT by ticking the target's secret ingredients. Package in
`packages/minigames/recreate`, generation runner in `apps/server/src/minigames/recreateGeneration`,
targets painted ahead of the night by `pnpm import:recreate`. The picture never decides the score,
so a failed or absent generator degrades to judging by ear rather than stalling. Left out on
purpose, in rough priority:

- **A judge that pre-ticks.** A cheap text-only model call that maps the team's prompt onto the
  ingredient list ("sea floor" counts as "underwater") and pre-ticks the host's checklist as a
  suggestion. The host still confirms; with no call the host ticks by hand, exactly as now. The
  reducer already takes `toggleIngredient` per index, so this is a second server side effect in the
  shape of the generation runner, not a rules change.
- **A writing clock.** The game is host-paced (`timerKey: null`) so the tablet can sit with the team
  while they type. A prompt-writing countdown would give the turn pressure; FAPPY's `receivedAtMs`
  pattern (rules-owned limit, no shell timer) is the precedent, and it keeps the shell's timer
  contract untouched.
- **Room-awarded bonus.** One extra point, tapped by the host, for the forgery the room liked best.
  Cheap, and it gives the picture a stake without making it the referee.
- **Video as the reward.** An eight-second clip of the winning forgery over ROUND_RESULTS. Minutes
  and dollars per clip, so pre-rendered from the night's `recreate/attempts/` afterwards, never live.
- **Content-pack targets.** The sample bank ships placeholder SVGs. The night pack needs real
  targets authored from the GEO photos and painted by `pnpm import:recreate`; audition every
  picture against its ingredients before the party.

### SEAR — stop the hidden clock at the target time
Blind-clock precision relay: START on the tablet, three visible seconds on the TV, then the lid
drops and the player taps STOP at the target from memory. Scored by absolute error in bands.

- **Fully planned.** `docs/minigames/sear-spec.md` §0 is the ordered build plan with every open
  question closed; the Research section is the reasoning. Build from §0, in order, one change.
- No engine change rides along any more: the `receivedAtMs` stamp it needs is already on the
  minigame action envelope (`packages/minigames/core`), so a timing-aware reducer stays pure and
  testable with literal timestamps.
- No content file, no audio, no `/dev/lab/` — the standard `/dev/minigame/sear` sandbox is the
  feel lab. Band widths and target lengths are rules config to tune at a table.
- Not scheduled in the sample config; `timers.searSeconds` is still added.

### ANAMORPH — rotate a 3D point cloud until it snaps into a silhouette
TV renders a seeded point cloud that resolves into a recognizable shape from exactly one viewing
angle; the active team hunts that angle with two dials on the tablet.

- Runtime state stays tiny and seed-derived (`{ promptId, seed, currentYaw, currentPitch,
  lockedAngle }`) — no geometry crosses the wire, so a mid-turn display refresh rehydrates the
  identical frame.
- The hidden true angle must not appear in `minigameDisplayView` **or** `minigameHostView` before
  lock-in. Stricter than drawing's answer-safety, because here the active team holds the tablet.
- Proximity scoring by angular error in configurable bands, mirroring geo's `scoreBandsKm` shape.
- Content via the standard local-overrides-sample pipeline; sample ships inline SVG path strings,
  no binary assets.
- `prefers-reduced-motion` disables the idle tumble; dial-driven rotation stays (user-initiated).
- **Still unanswered** (this is what `AnamorphLab` at `/dev/lab/anamorph` exists to settle): the
  ray-jitter magnitude and the shape of the legibility curve as angular error → 0 (linear ramp vs
  late hard snap); whether the antipodal mirror image is an acceptable second solution; two dials vs
  drag-to-orbit on a sauce-covered tablet; whether the tablet needs its own preview of the cloud.

### CONTRAPTION — build a physics contraption on the tablet, watch the run on the TV
Active team lays out physics pieces on a coarse grid, commits, and the TV replays a
server-simulated run of a wing falling through what they built.

- **Architecture settled:** the server simulates in the reducer and emits a keyframe track; the
  display replays it and never predicts (mirrors drawing's stroke replay). Track weight was measured
  and is a non-issue — 8,610 B @30fps / 5,770 B @20fps for a whole ~4s run, ~1,600 B at real piece
  counts. The both-sides-simulate alternative is struck; it would have bound us to the transcendental
  ban forever.
- Integrator is hand-rolled, deterministic, dependency-free; no `Math.sin`/`cos`/`pow` in the hot
  path. Determinism proven by test — a fixed layout produces a byte-identical run — not asserted.
- Every sample level ships a known-good solution in the content file, with a test asserting the sim
  still solves it. An unsolvable level is a genuinely bad party moment.
- Scoring: bucket landing plus en-route pickups, capped at `pointsMax`, applied at the phase
  boundary. Host escape hatches: re-run the replay, skip a stuck turn.
- **Settled from the labs:** failure readability needs the `Trail` aid level — trail kinks imply the
  contacts and the arc over the bucket reads plainly; bare fails (after settle it's just a wing on
  the floor and half the room is eating).
- **Still unanswered:** piece set and count; one shot vs best-of-N (leaning two attempts, best score
  counts); sim length (~4s target watchable window). These couldn't be driven before because the
  integrator couldn't slide — that's since fixed, but the lab's presets still need re-finding against
  the fixed physics (below).
- Open scope questions: whether the room sees the plan before GO (invites backseat engineering from
  other teams — probably the best part, but it's a fairness call), and authored levels vs seeded
  procedural generation (leaning authored — tunable and solvable by construction).

#### Prerequisite lab work

**Re-cut the picked Sidestage variant** (`ContraptionUiLab`, `/dev/lab/contraption-ui?variant=sidestage`).
The picked direction is A · Sidestage, but with a structural revision the lab doesn't render: the
thrower **sits at a table** eating wings, **well above** the contraption field, facing **away**, and
throws the wing **backward over their shoulder** — so the contraption sits behind and below them.

- Reuse `scene/flightPath/` with new waypoints; do not fork the flight model. Tune waypoints if
  `apexLift` reads wrong for a throw starting high.
- Add a table and a seated back-turned thrower as primitives in `scene/`, used **only** by variant A.
  Don't add a `seated` flag to the shared `Thrower` and thread it everywhere.
- Variants B · Arena and C · Character-first stay byte-identical.
- Projectile is the **drumette** — settled by the pick, no angular velocity, no changes under
  `packages/shared/src/contraption/`. The flat wing bone stays in the toggle as the rejected option.
- Variant A's three axis strings in `variants/index.ts` describe the old geometry and are asserted in
  four places in `ContraptionUiLab/index.test.tsx`. Rewrite strings and assertions **in the same
  change** — assert on axis values, not labels (`/Throw/` is a substring of `Thrower` and pins
  nothing). Keep the two invariants the suite pins: all three variants distinct on all three axes,
  and exactly one `targetTreatment` starting with `"Foregrounded"`.
- The five beats must still play end to end, including the miss beat completing (bone on floor,
  cleaner walks on, picks it up, carries it off, floor empty). `scene/cleanerWalk/` is parameterised
  by `sceneWidth`/`restX` — re-aim it, don't reimplement.

**Re-find the piece-set presets** (`ContraptionLab/pieceSets/index.ts`) against the fixed physics and
the re-cut geometry.

- A set is kept only if the wing lands **and physically contacts every piece it was given**, checked
  at every one of the 240 integration steps, not at the 30 Hz display sampling. An uncontacted piece
  is scenery, and a set full of scenery makes the piece-count question unanswerable.
- **The sets must stop nesting.** They currently nest (`four = two + 2`, `six = four + 2`), which is
  why 2 and 4 pieces produced a byte-identical track and an identical settle — the added ramps were
  near-bucket deflectors. Re-find each set independently so piece count is a real variable. The
  nesting test is deliberately re-specified to the non-nesting contract, not deleted.
- At least one set must exploit **sliding** — only solvable because a body now travels along a ramp
  instead of deflecting off it. Without that, nothing demonstrates the friction fix changed anything
  a player would notice.
- The contact-guard assertion must still fail loudly when a ramp is shifted out of the flight path
  (a mutation probe moved min contact distance from ~2.60 to 15.97 and it went red). Do not relax it
  to fit new geometry.
- Rewrite the per-set `hint` copy to ask the re-framed question honestly.

A branch that builds CONTRAPTION as a real minigame package exists and was never merged (see
"Parked on unmerged branches" below); it predates most of the above and conflicts are likely.

Both labs and their `eslint.config.mjs` `ignores` entries are throwaway — delete them when the real
minigame packages ship. Neither lab may create a package under `packages/minigames/`, add a
`MINIGAME_DEFINITIONS` entry, or touch either registry.

### Reported bugs, not yet fixed

From the 2026-10-01 bug sweep, carried through the October handoffs. None has been re-checked
since, so reproduce one before fixing it.

- Taps still count after the clock ends (Emoji Charades, GEO).
- A late tap shows as a phantom crash on the TV (Fappy Bird, Dunlop Dash).
- Forgery Studio shows the previous forgery after a reset.
- GEO's pin hides behind the photo on the TV.
- Mount Your Hens jams when "Climb the goose" is tapped right after a skip (seen in the sandbox).
- Tailwind warns about `[--tint:theme(colors.${token})]`
  (`packages/cast/src/resolveTeamColorVariant/index.ts`): an interpolated class it cannot see.

Fixed since and not on the list: Slingshlong's unreachable Centennial Beach birds (`ef1fdff6`) and
the tower one pull could clear (`0a8a6935`).

### Parked on unmerged branches

Work that exists only as a branch on GitHub. Read a file with
`git show origin/<branch>:<path>`. None is merged, and the two game branches are far behind main.

- `claude/ai-announcer-integration-f2127c` — `docs/ai-announcer-spec.md`.
- `claude/browser-game-tools-research-237cf2` — `docs/browser-graphics-tooling.md`.
- `claude/wing-night-sensor-feasibility-bc8323` — `docs/minigames/ideas/stunt.md`, a
  tablet-motion game.
- `claude/games-built-remaining-5bb9e4` — CONTRAPTION as a real package
  (`packages/minigames/contraption`).
- `claude/wing-night-blind-tablet-87f5a7` — SPOTTER, a blind-tablet game
  (`packages/minigames/spotter`).

The book-club night's games are not branches: they are the tags `archive/1984-games`,
`archive/blood-meridian-games` and `archive/downtown-rundown`.

---

## GEO and TRIVIA on the tablet — follow-ups

Phone answers (GEO pins, TRIVIA choices from the playing team's phones) and the watchers' side bets
were removed 2026-11-16: on the night, phones play the arcade games (the relays and the crew
games) and nothing else. What the
answers work left behind that still matters on the tablet:

- **More choice questions in the night pack.** The sample pack carries choices on eight of its
  twenty (the TV shows them as lettered tiles; the team calls one out); the night pack has no
  `trivia.json` of its own yet.
- **GEO has no offline basemap.** With no route to OSM the tablet taps a dark chart with a
  graticule and a note; a coarse coastline layer bundled with the app would make that chart
  readable at a party with no internet. It would be the second tile source DESIGN.md §2.4 refused —
  only as an offline fallback.

## Online guest portal and party phones — follow-ups

Shipped: the pre-party guest portal on wingnight.tv (sign-in links, avatar studio, team pick,
`/admin`), `pnpm pack:pull` into the night pack, the locked host seat, and the party phones —
PLAYER seats by the TV's QR and arcade legs on the contestant's phone, on by default for every
phone round (SPEC.md "Before the party" and "Player phones", DESIGN.md §2.2H–2.2I).

- **Real-device checks.** Only Chromium has run any of it. Still to try: an iPhone's Safari
  through the avatar studio's photo path (HEIC and EXIF rotation are fixed by the browser's
  re-encode, on paper), the `/s/<token>` sign-in POST in Firefox and WebKit (it is judged on
  `Sec-Fetch-Site`), and every phone on the real party Wi-Fi rather than the laptop's.
- **The first real Gemini call.** Local dev and the tests use the fake painter. Confirm Gemini
  honours `Accept-Encoding: identity` (the Worker pipes the reply through untouched) and that the
  accept-time SHA-256 of a head fits Workers Free's 10 ms CPU budget. If either fails, the answer
  is Workers Paid, not image work in the Worker.
- **An unkept paint lives only in browser memory.** Paints are never stored, so a reload or a
  dropped tab before Keep loses the preview and the try is spent. The leave-page prompt is the
  only guard.
- **No "remove guest" route.** `/admin` can add and edit a guest but not delete one. A delete
  would also have to clear the guest's head from R2 — including the style-reference copy if that
  guest's head is the one in use.
- **Public teaser heads vs private portal heads.** The teaser's public roster shows heads from
  the pack, while a portal head is private to its guest and Brad. Once heads come from the
  portal, a guest's head could reach the public teaser by `teaser:deploy`. Brad to decide which
  rule wins.
- **Pack pull: renames and non-attendees.** A guest is matched by the slug remembered at the last
  pull, then by name, so a player renamed by hand in `players.json` after a pull is matched by
  neither and added again as a new guest. And every exported guest becomes a player, signed in
  or not; there is no "attending" flag to leave someone out.
- **The laptop's host QR stays up all night.** It carries the host control token and the laptop
  is often in view, so anyone who can see the laptop can scan it and take the seat. A hide or
  "re-show for 30 s" control on the root page would close it.
- **Quick Play's first team plays on the phones** now that phones are the default: the session
  clears the device modes, which reads as phones, and a team with no seated phones still falls
  to the tablet. A host who wants the tablet for the first team flips it before Start.
- **Wardrobe** (`docs/bird-wardrobe-build-plan.md`). Gate 1, the art pass and runs 2–5 are
  done (run 5's polish audit 2026-10-25) and deployed to wingnight.tv 2026-10-25 (Worker version
  9b2d23cd). Gate 2's feel test and open calls are done 2026-10-30 (all kept as shipped). Still
  to come: the real `pack:pull` once guests have dressed on wingnight.tv (dry run first, then
  restart the stack), and a sample player wearing a Move so e2e sees one play.

## Team identity (genre theming)

Spec: `docs/team-identity.md`. The kit turns `genre` into typeface, wordmark, emblem, ambient
texture and entrance beat, resolved once per room state and drawn by four shared components. It
is on the TV and most of the host tablet. Each remaining phase is one session and ends on the
full gate plus the Playwright run.

- **Phases 1–3 are done** (2026-09-18): the mockup and font picks, the foundation
  (`resolveTeamTheme`, `TeamWordmark`, `TeamEmblem`, `TeamLineup`, `TeamAmbient`, `teamThemeById`)
  and the TV's headline moments.
- **Phase 4 — host surfaces.** Done 2026-09-21 (`fadf392a`) for the `HostMiniRail` pill,
  `TeamSetupSurface` and the player chips. `TurnOrderSurface` and `ScoreOverrideSurface` still do
  not read the theme: glyph plus colour, no genre face below 20px.
- **Phase 5 — minigames.** `activeTeamTheme` / `teamThemeByTeamId` on the core contract and
  sandbox fixture; marquees in drawing and joust, labels in trivia. The kit's components live in
  `apps/client`, where no minigame package can import them (`AGENTS.md` §3.1), so they move into
  a package first. `TeamWordmark` is inline by design and dies silently without a
  `block`/`inline-block` in its `sizeClassName`.
- **Phase 6 — authoring and docs.** Wizard genre field with live preview (the genre half of
  "Team genre and anthems are unreachable from the wizard" below), `DESIGN.md` §0.1 exemption and
  §2.8 pointer, standings/intro sections updated.

## SETUP lineup board

A full-canvas team board with real avatar heads, to replace SETUP's form. Mockup:
`apps/client/public/mockups/host/04-lineup.html`; `DESIGN.md` §2.1A describes it and is marked
"proposed — mockup only". Not built in React.

- The case for it: SETUP is a form for a job that is already done. A roster that arrives fully
  seated from the pack still shows about 80 chip controls.
- Open before building: tap-then-tap or drag to move a player, and what the board does past six
  teams.

---

## Platform / architecture

Kept deliberately unscoped — direction-setting work that wants a supervised session, not a
pick-it-up-and-go ticket.

> **A v2 platform grill exists and supersedes much of this.** It's a committed note at
> `docs/grills/wing-night-v2-platform.md` (2026-09-07, paused mid-session) working out what a hosted,
> paid, multi-title Wing Night would take — including which parts of today's code survive the move
> (server-authoritative room state, the plugin contract, engine/content separation) and which don't
> (the closed `MINIGAME_DEFINITIONS` registry, plugins knowing Wing Night's scoring, two roles,
> `hostSecret`, in-memory-only state). The two items below are the narrower in-repo versions of that
> same question, so settle the platform direction before spending effort on either.

### Cross-title game shell contract (ADR)
Define the boundary between reusable party-game orchestration and Wing Night-specific gameplay.
Today the reusable engine still lives inside the app: contracts in `packages/minigames/core`,
registration via `MINIGAME_DEFINITIONS`, orchestration in `apps/server/src/minigames/runtime` +
`apps/server/src/roomState`.

Real cross-title consumers already exist, as tags rather than branches (`archive/1984-games`,
`archive/blood-meridian-games`, `archive/downtown-rundown`) — the book-club game variants built
for the July 2026 book-club night. Ground the ADR in what actually varies across those rather than
in hypotheticals. Questions to answer: what varies per title (phases? scoring? copy/theming?
minigame roster?); package targets and dependency direction (does the phase machine move to
`packages/`, or do titles fork the app shell and share only `packages/minigames/*`?); compat and
versioning between shell and plugins (`minigameApiVersion` — is it enforced anywhere today?);
migration sequence and explicit non-goals.

### Extract the reusable orchestrator package
Execute whatever the ADR decides. Candidates to move: `apps/server/src/minigames/runtime` and the
generic parts of `apps/server/src/roomState` (phase machine, timer lifecycle, turn cursor). Stays
in-app: wing scoring, sauce/round config semantics, host/display copy. Largely re-homes
orchestration, not contracts. No behavior change — socket contract and room-state invariants
unchanged.

---

## Smaller / housekeeping

### Team genre and anthems are unreachable from the wizard
`TeamsContentEntry` has `genre` and `anthems`, and the anthem cue reads them, but the `/admin`
Roster step's `TEAM_FIELDS` is name-only — so a team created in the wizard gets no genre and no
anthem, and the only way to give it one is editing `teams.json` by hand.

- Existing teams keep both fields through a wizard save (the field specs spread the whole entry, and
  `toTeamsContentEntries` re-adds them), so this is a gap in authoring, not a data-loss bug.
- `anthems` is a string array, which no `EntryFieldSpec` shape covers today — the interesting part
  is what a list-of-strings field looks like in `EntryListEditor` without turning it into a form
  builder. One filename per line in a textarea is the cheap answer.
- Round-keyed anthem rotation has shipped, so multi-anthem teams are now the normal case and the
  wizard is the only thing that cannot author one.

### Passcode admin auth for the config wizard
Gate `/admin` behind a server-side passcode: `ADMIN_PASSCODE` exchanged for an `adminSecret`,
replacing the wizard's current host-secret ride-along. Low priority until the app is ever hosted
publicly.

- `adminAuth` mirrors the `hostAuth` issue/validate pattern but keeps admin and host secrets in
  separate slots, so claiming one never invalidates the other. `ADMIN_PASSCODE` is read server-side
  only — never a `VITE_` var, or it ships in the client bundle.
- With `ADMIN_PASSCODE` unset the wizard falls back to the host seat's rule: open on the laptop
  itself, and to any other device only with the host control token (which the server mints at boot
  when `HOST_CONTROL_TOKEN` is unset — the host seat is no longer LAN-open).
- **This rewires the one surface with a dedicated Playwright spec.** `tests/e2e/admin-config-wizard.spec.ts`
  is built on exactly the host-secret ride-along this removes: `openWizard` waits on `config:read`,
  which only replies after the host claim issues a secret, and the spec sequences `/host` then
  `/admin` because the server keeps one host secret, last claim wins. Both premises die here — run
  the e2e suite or the regression lands silently green.
- Retire `copy/admin.ts`'s `hostAuthCoexistenceWarning`, which was scoped to live only until this
  lands.
- Decide in-ticket: add an ADMIN `SocketClientRole` (and update the type-level tripwire at
  `packages/shared/src/socketClientRole/index.test-d.ts`) or keep HOST-role sockets with
  admin-gated events and document why. Either is acceptable.
- Parked alongside: everything hosting-related (Dockerfile, static serving, socket-URL fallback,
  volume). A database remains a no-go.

### Reconnect/recovery snapshot contract
The role-scoped snapshot contract is shipped (`toRoleScopedSnapshotEnvelope` +
`toDisplayRoomStateSnapshot` in `packages/shared/src/roomState/index.ts`; per-role emission in
`apps/server/src/socketServer`). What's missing is the explicit decision for
`socket.recovered === false`: there is no reference to `recovered` anywhere, and
`connectionStateRecovery` is not enabled, so every reconnect is a fresh connection and
`registerRoomStateHandlers` emits unconditionally. The spec'd behavior holds **by construction** but
is undocumented and unpinned.

Likely shape: don't enable `connectionStateRecovery`; document "full role-scoped snapshot on every
(re)connection" as the contract (`AGENTS.md` already states it) and add a server test asserting a
fresh connection receives a role-scoped snapshot without a `REQUEST_STATE` round-trip.

### Docs alignment
Docs-only, no code. `AGENTS.md` carries the snapshot-privacy guardrails and the phone rules, but
has no rule for the generic minigame **action envelope** (`minigameId`/`actionType`/
`actionPayload` validation, described only in `SPEC.md` §7) or for the **full-screen takeover
shell** (the shell-level override overlay). Both are shipped and ungoverned.

### `pnpm import:geo` is out of step with the shared photo tree
The night's photos live in `<pack>/local/assets/photos/` and content names them
`photos/hot-ones/<slug>.jpg`. `tools/import-geo-photos` still writes into
`<pack>/local/assets/geo/`, a folder the pack no longer has. Point it at the photo tree or retire
it; either way it should not recreate `assets/geo/`. (Google Photos strips EXIF GPS, so it skips
most photos anyway — place names come from Brad.)

### The GitHub workflows never run
`pr-checks.yml`, `playwright-smoke.yml` and `pr-ui-screenshot.yml` trigger on `pull_request`
(the smoke run can also be started by hand), and the project ships straight to `main` with no
pull requests, so no check runs on anything that lands. Either trigger the checks on a push to `main` or
delete the three files; the screenshot check has no meaning without a PR body.

### Perf pass leftovers
From the 2026-10-15 performance pass, not re-checked since: the teaser's games still share one
chunk, `pnpm pack:pull` does not downsize the heads it copies, and the missing-chunk crash
auto-reload fires only once per tab.

---

## Code-health cleanup

From a whole-repo audit on 2026-09-21. Most of it has landed: the shared beat loop, the dead
exports, the house lint rules on the minigame client trees and those trees' move onto house
tokens. What is left wants a decision or a supervised pass.

### The minigame client trees are outside `react-hooks/exhaustive-deps`
Extending the house rules to `packages/minigames/*/src/client/**` (task T1.4 of
`docs/host-surface-consolidation-plan.md`) left one block behind.
The browser-globals block in `eslint.config.mjs` also carries `react-hooks/rules-of-hooks` and
`react-hooks/exhaustive-deps`, and turning those on for the minigame trees reports ten findings,
every one of them a hand-narrowed dependency array on a loop or a hold rather than an oversight:

- `fappy/src/client/FappyScene/index.tsx:261` — deps are `[sceneId, waitingBird === null]`, an
  expression the rule cannot follow at all
- `fappy/src/client/HostFappySurface/index.tsx:130`, `useFappyMirror/index.ts:281`,
  `useFappyRunner/index.ts:219`, `useHeldLeg/index.ts:63`
- `schlonic/src/client/SchlonicScene/index.tsx:239`, `useHeldRun/index.ts:79`,
  `useSchlonicMirror/index.ts:400`, `useSchlonicRunner/index.ts:255`

Widening any of them re-runs an effect that starts a `requestAnimationFrame` loop, so the honest
fix is a ref/`useCallback` restructure per site, verified under Playwright because a hidden browser
pane throttles rAF to 1 fps and hides exactly this class of regression. That is a behaviour change
to two shipped minigames, not a lint fix, and it wants its own ticket and its own table time.

### TRIVIA has no verdict on the TV
Surfaced by the 2026-09-24 visual cohesion pass. Every other game shows the room a `<ResultPlaque>`
(DESIGN.md §2.2E) when something is decided. TRIVIA does not: the host's CORRECT/INCORRECT just
moves on (the phones' choice spread that gave multiple-choice questions a reveal was removed with
phone answers, 2026-11-16). Giving the ruling "✓ Correct — Mexico" is a projection change for
`recordAttempt`, with its own answer-safety test.
