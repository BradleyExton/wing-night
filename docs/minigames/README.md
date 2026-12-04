# Wing Night Minigames Roadmap

Index of every minigame — shipped, building, spec'd, or still just a sketch.

A shipped game has one name: the `displayName` on its entry in `MINIGAME_DEFINITIONS`,
which is what the **Game** column reads. **Id** is the enum key the code, the config and the
package folder use; it is an identifier, never a title, and no game carries a third name.

Last updated: 2026-12-03

## Stages

- **idea** — name + a sentence or two. Lives in [`ideas/<slug>.md`](ideas/). Confidence: `sketch` / `promising` / `ready`.
- **spec** — a draft `<slug>-spec.md` here at the root of `docs/minigames/`. Ready (or nearly ready) to build.
- **building** — real implementation in progress under `packages/minigames/<slug>/`.
- **shipped** — playable, tested and registered in `MINIGAME_DEFINITIONS`. Whether it is in the sample lineup is said in its row; the party's own schedule lives in the night pack, not here.

## Roadmap

| Game | Id | Stage | Confidence | Doc |
|---|---|---|---|---|
| Trivia | `TRIVIA` | shipped | — | [packages/minigames/trivia/](../../packages/minigames/trivia/) — no spec. Information asymmetry: the host holds the answer (`TriviaMinigameHostView.currentPrompt`), the question is on the TV for everyone, and it collapses when the host marks Correct or Incorrect. The flattest game we ship on this axis ([principles §12](../minigame-design-principles.md#12-where-the-shipped-game-falls-short-today)). |
| Geo | `GEO` | shipped | — | [packages/minigames/geo/](../../packages/minigames/geo/) ([spec](geo-spec.md)) |
| Drawing | `DRAWING` | shipped | — | [packages/minigames/drawing/](../../packages/minigames/drawing/) ([spec](drawing-spec.md)) |
| Name That Cheese | `SONG_GUESS` | shipped | — | [packages/minigames/song-guess/](../../packages/minigames/song-guess/) ([spec](song-guess-spec.md)) |
| Slingshlong | `JOUST` | shipped | — | [packages/minigames/joust/](../../packages/minigames/joust/) ([spec](joust-spec.md)) |
| Fappy Bird | `FAPPY` | shipped | — | [packages/minigames/fappy/](../../packages/minigames/fappy/) ([spec](fappy-spec.md)) — a timed relay of the cast; built and tested; not in the sample lineup yet |
| Emoji Charades | `EMOJI_CHARADES` | shipped | — | [packages/minigames/emoji-charades/](../../packages/minigames/emoji-charades/) ([spec](emoji-charades-spec.md)) — built and tested; round 4 of the sample lineup |
| Forgery Studio | `RECREATE` | shipped | — | [packages/minigames/recreate/](../../packages/minigames/recreate/) — no spec; design in memory and `RecreateMinigameDisplayView` (`packages/shared/src/roomState`). Information asymmetry: the room and the team share the target photo; the ingredients are host-only while the team writes (in pass-and-play the tablet is in the team's hands and the ingredients are the answer) and the authored prompt is held back until the score is locked. It collapses in two beats: ingredients at submit, the authored prompt at scoring. |
| Dunlop Dash | `SCHLONIC` | shipped | — | [packages/minigames/schlonic/](../../packages/minigames/schlonic/) — no spec; `SchlonicMinigameDisplayView` (`packages/shared/src/roomState`). Information asymmetry: spectator-only lead over a nobody-knows outcome. The zone is a rule every team runs and host and display carry the same fields, but the TV's camera fills the wall and shows the street further ahead of the hen than the tablet's box does (`SchlonicScene/camera`), so the couch sees the next hazard before the holder and is the runner's lookout; the best finished turn from an earlier team replays beside each later rider, leg for leg, as a ghost (never a teammate's run), so the room reads ahead-or-behind off the wall rather than off a sum; the open question is how far the run gets, and it collapses run by run as the TV re-plays the input log, and hard at the post or the crash. |
| Streets of Barrie | `BRAWL` | shipped | — | [packages/minigames/brawl/](../../packages/minigames/brawl/) ([spec](brawl-crew-spec.md); the relay it replaced is recorded in [brawl-spec.md](brawl-spec.md)) — a side-scrolling beat 'em up down Dunlop Street, the waterfront and Centennial Beach with the whole team on the street at once, each player steering their own hen from their own phone, eyes on the TV: left thumb walks (up and down the street as well as along it), right thumb pecks, and a downed hen gets up when a teammate stands over her. Three blocks a turn. The last block is a finale slot: the beach by default, or the back room at Crossover's when the pack names a sleeper (carry a sleeping friend out the back while his wallet is the clock; spec §5, with the reasoning kept in [ideas/brawl-back-room-finale.md](ideas/brawl-back-room-finale.md)). Built through step 5 of the spec's §0.8 (on main since 2026-11-17) plus all five steps of the back room (on main since 2026-12-03, `878def17`), and a whole extraction plays in the e2e suite. Steps 6–9 are open: tablet and solo polish, sandbox pads, folding the two specs together and deleting the relay's sim, and a table with real phones. Not in the sample lineup; no pack names a sleeper yet, so no night ends in the back room; unplayed on real phones. Information asymmetry: attention, not camera. Everyone looks at the same wall, but each player watches one bird while the room watches all of them, so a goose lining up behind a hen is in plain sight of everyone except the player it is for; the wave meter still says which edge each waiting goon comes from, and it collapses at the lunge. |
| PETMON | — | spec | ready | [petmon-design.md](../petmon-design.md) (design + mockups; runtime not started) |
| Read the Room | — | idea | promising | [ideas/read-the-room.md](ideas/read-the-room.md) |
| ANAMORPH | — | idea | promising | [ideas/anamorph.md](ideas/anamorph.md) |
| CONTRAPTION | — | idea | promising | [ideas/contraption.md](ideas/contraption.md) — lab work done: a sim at `packages/shared/src/contraption` and two dev labs; no minigame package yet (`BACKLOG.md`) |
| Photo Codenames | — | idea | promising | [ideas/photo-codenames.md](ideas/photo-codenames.md) — blocked on the photo library, [ADR-0004](../adr/ADR-0004-shared-photo-library.md) |
| SEAR | — | spec | ready | [sear-spec.md](sear-spec.md) (build plan in §0; runtime not started) |
| Wing Roulette | — | idea | promising | [ideas/wing-roulette.md](ideas/wing-roulette.md) — push-your-luck peck at a wing rack; the roster's first chance game; cheapest build on the list |
| Kempenfelt Curling | — | idea | promising | [ideas/kempenfelt-curling.md](ideas/kempenfelt-curling.md) — drag-release throw plus a teammate sweep after the commit; every team's stones stay in the house |
| Scream Run | — | idea | promising | [ideas/scream-run.md](ideas/scream-run.md) — the tablet mic is the controller; blocked on HTTPS or a Chrome flag on the tablet |
| Base Borden | `BORDEN` | shipped | — | [packages/minigames/borden/](../../packages/minigames/borden/) ([spec](base-borden-spec.md)) — a run-and-gun relay of the cast through an army base, two hens at a time spraying hot sauce, for two to four people on their own phones; teaser only, online at wingnight.tv/base-borden in the Cloudflare room any crew game can use (Streets of Barrie plays there too); registered for the night as a crew game but not in any lineup; played by headless phones only so far. Information asymmetry: the shooters flash before they fire, so the pair sees every shot coming and the open question is reaction, not knowledge; the partner watching the same base from her own phone is the lookout, and it collapses shot by shot, and hard at the gate or a wipe. |
| Mount Your Hens | `MOUNT` | shipped | — | [packages/minigames/mount/](../../packages/minigames/mount/) ([spec](mount-your-hens-spec.md)) — Mount Your Friends with the cast: one climb per player onto a pile of everyone before them, kept as round memory; built and tested on both surfaces; not in the sample lineup, not yet played at a table. Information asymmetry: nobody knows where a fling lands, and the TV's fit-all camera sees holds the tablet's close-up does not |

Target: **at least 8 games**. Current: 12 shipped, 2 spec'd, 7 ideas → 21 concepts, target covered.

The four ideas added 2026-10-02 (Mount Your Hens has since shipped) come from [docs/research/cast-minigame-candidates.md](../research/cast-minigame-candidates.md),
a survey of known games worth giving the cast treatment; its scorecard says why the rest of
that list stayed on the bench.

ANAMORPH and CONTRAPTION were added to close a specific gap: every other game on this
list is words, recall, or expression, and none of them make the TV do something the room
gasps at. Both are procedural — the server sends a seed and the display renders, so the
graphics cost nothing on the wire and survive reconnect.

SEAR was added to close a different gap: every game above is think-then-commit and runs three
to five minutes a turn, so the night has no short, high-energy beat and no palate cleanser between
the heavy rounds. It is a blind-clock precision game rather than a reaction-speed game on purpose —
the spec explains why raw reaction time is mostly a sobriety test.

## Adding an idea

Drop a file in [`ideas/`](ideas/) using [`ideas/_template.md`](ideas/_template.md). Two lines is fine, plus the template's Principles check — the starred items of [minigame-design-principles.md](../minigame-design-principles.md) §11. Update the table above so the index reflects reality.

## Promoting an idea to a spec

When an idea hits `confidence: ready`:

1. Move `ideas/<slug>.md` → `<slug>-spec.md` and flesh it out — use [drawing-spec.md](drawing-spec.md) as a reference shape, and answer the full [design principles checklist](../minigame-design-principles.md#11-the-review-checklist); where the answer is no, the spec says why the game is worth it anyway.
2. Update the table.
3. Scaffold the package under `packages/minigames/<slug>/` (see [minigame-authoring-guide.md](../minigame-authoring-guide.md)).
