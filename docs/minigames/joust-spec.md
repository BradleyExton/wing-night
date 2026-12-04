# Slingshlong (JOUST) Minigame Spec

Status: **Shipped** — `packages/minigames/joust/`

Last updated: 2026-11-16 (the sample lanes split into three small towers each, on four different plans, §5 and §7; before that 2026-09-23, the loadout: content-authored projectile kinds with their own physics; Centennial Beach at dusk, beach props by `kind`, four Barrie lanes; the bench walks: turn-ordered line, walk-off, the shooter grabs the band; 2026-09-24 information asymmetry named)

## 1) One-liner

The active team loads a very floppy challenger into a slingshot on the host tablet, pulls back,
lets go, and the whole room watches it fly down Centennial Beach at dusk on the TV — into a
lifeguard chair, into the sand, or into *everybody who isn't on their team*, stood on the docks and
lifeguard towers down the beach as chickens, with the Spirit Catcher looking on.
Every player on the shooting team gets one pull of the band. Every player they knock off is a
point, and whoever goes over stays over.

## 2) Why this shape

The pitch started as two alternatives: Angry-Birds pull-back physics, or a timing tap while the
thing is in the air. Pull-back won on the platform's own constraints:

- **Two screens, no player phones.** A timed tap has the flight on the TV and the tap on the
  tablet, on two unsynced clocks across a Socket.IO hop. The pull-back is one gesture, one commit,
  and the server owns everything after it.
- **Hard commit, then spectator physics.** Same emotional shape [CONTRAPTION](ideas/contraption.md)
  was designed around: after release nobody in the room can do anything for a couple of seconds.
- **Sauce on the fingers.** A drag-and-release is forgiving. A precision timing window is not.

The floppy body is the joke and the physics reason at once: a rigid projectile is just a bird.

The single generic champ it originally aimed at was the weak half. The target is now the room:
one chicken per player, wearing that player's own generated head (`DESIGN.md` §9.3), racked up like bowling
pins. A shot that takes four people out at once is the loudest thing in the night, and the
shooting team's own birds stand behind the slingshot so the TV never has to caption whose turn
it is.

## 3) Rules

- Per-team turn (AGENTS.md §6.1). **Everybody on the team shoots**, in roster order, so the turn
  goes round the table rather than to whoever grabbed the tablet. A team's shots are therefore its
  own size; `gameConfig.minigameRules.joust.shotsPerPlayer` (default 1) is only how many each of
  them gets. A four-person team does get a shot more than a three-person one — and faces a rack one
  player smaller for it, under the same `pointsMax` cap. That was a deliberate call: an even
  scoreboard is not worth somebody sitting a round out.
- The **rack** is every player NOT on the shooting team, in roster order, dealt across the lane's
  perches. A player on no team at all is a target too. The **bench** is the shooting team, drawn
  behind the slingshot — scenery, never a body — with whoever's shot it is stepped up to the post.
- **Players stand on scaffolding.** A lane is authored as shelves, and a shelf above the sand grows
  its own slab and two legs. A flat shot cannot reach a shelf however hard it is pulled; only an
  arc gets up there. That trade — power for the sand, arc for the shelves — is the skill of the
  game.
- **Towers come down.** A tower's legs are bodies, not walls: the same bistable stick as a pin,
  taller, pulled upright harder and far heavier, tied together at the top by the slab. A shot
  with enough behind it — hard, and angled down into the base — leans a leg past
  `JOUST_TOWER_TOPPLE_TILT` (0.4 of its own height) and the frame folds. The slab stops being a
  floor on that frame, everyone stood on it is dropped and **counted as felled**, their heads
  shoved the way the tower is going so they tumble rather than ride it down standing, and the
  falling frame sweeps whoever is beneath it. A fallen tower is rubble for the rest of the turn:
  drawn flat, built for nothing, nobody on it. A lob that lands on top of a tower does not fold
  it; the base is the target. On the sample lanes a Standard pull folds a tower from 2–10% of the
  aim space and the Log from 7–12% (§7), clustered low and hard.
- **A player is worth what they stood on.** One point on the sand, like bowling; a shelf pays
  more the higher it is — `resolveJoustPerchPoints`: one more per `JOUST_PERCH_POINTS_TIER` (20)
  units of rise, capped at `JOUST_PERCH_POINTS_MAX` (3). On the sample lanes the nearer
  towers pay 2 and the far, tallest one pays 3, and each plank says so on the TV; the players
  stood on the sand between a tower's legs pay 1. Together with collapse this is the choice: pick
  a shelf off with an arc, or go for the legs and take the shelf and the group under it at once.
- **The ghost of the last shot.** While a teammate aims, the previous shot's arc (the head's path
  up to its first contact) and the ring it was pulled to stay on the lane, on both screens. Each
  shooter on a team is adjusting off the last one rather than starting blind. Client-drawn from
  `previousShotGhost`; the integrator never sees it. A skipped shot flew nothing and leaves the
  last ghost be; a reset clears it.
- The **shooter** is a verlet chain (5 shaft links, a head, two balls). Each **pin** is a foot and
  a head with a stick between them, and the shot collides with it as the BIRD the room sees: the
  stick's capsule, plus the face — a circle of the head's radius `JOUST_PIN_HEAD_FORWARD` (3.8)
  in front of the head body, because a hen leads with its face — and the chest, a blob the cast
  measured off its own body (`JOUST_PIN_CHEST`). The three are one solid (deepest contact wins),
  and the shot hits it as a lever on planted feet: the blow swings the head over about the foot,
  more the lower it lands. Birds meet each other and the timber as sticks only. Obstacles are
  content-authored rectangles the renderer draws as beach props; their optional `kind` (§5) is
  skin only, and the physics sees four segments whatever it says.
- A pin is **bistable**, like the real thing: inside `PIN_RECOVERY_TILT` (0.1) it rights itself,
  and past it nothing holds it up — the spring is off for good, the foot is let go of, and gravity
  swings the head down about the heavy foot (`PIN_FOOT_SHARE`) until it is over. A pin over
  `JOUST_TOPPLE_TILT` (0.45 of its own height) is latched down for good, and from there is a loose
  stick that tumbles flat. Falling pins collide with their neighbours, so the rack goes down in
  chains. A bird already going over costs the shot half what a standing one does, so a shot
  ploughs a row it has knocked down rather than stalling in it.
- **A hit is a hit.** The 2026-10-01 sweep (§7) found 63% of the birds the room saw a shot touch
  were still standing afterwards: the face led the collider by four units, hits below the knees
  shoved a sprung foot instead of the head, and a rigid even stick slid the foot back under a head
  that was already past recovery. The bird above is what fixed it; the number is 8% now, and the
  rest are slow end-of-flight touches.
- **Scoring is bowling's, weighted by height.** A player's perch value per player toppled, plus
  `JOUST_RACK_CLEARED_BONUS` (3) for a shot that leaves nobody standing. Turn total is capped at
  `pointsMax`.
- **Whoever goes over stays over.** A felled player is out of the rack for the team's remaining
  shots and leaves their column empty — so three shots are one bowling frame, not three identical
  ones. Clearing the rack ends the turn early; there is nothing left to fire at.
- The pull is a vector `{ x, y }` in fractions of the band's radius, magnitude clamped to 1 and
  `y` clamped to `JOUST_WORLD.maxPullDown` (0.7): a steeper pull would plant the shooter's tail in
  the floor before launch. Forward pulls are pinned to slack by the tablet.
- A pull shorter than `JOUST_MIN_LAUNCH_PULL` (0.12) does not fire and does not spend a shot.
- **The loadout.** The projectile is a KIND, and the pack decides which kinds are on offer
  (`shooters`, §5). Before pulling, the shooter taps a kind on the tablet; the TV shows it on the
  band and names it ("Rob is up with The Log"). Each kind has its own physics profile and its own
  look, and they genuinely do different things — proven by the aim-space sweep in §7, not by feel.
  A kind may be rationed (`usesPerTurn`): the sample's Log, Pencil and Bouncer are one pull each
  per TEAM turn, the Standard is unlimited. Firing spends a use; a skipped shot spends nothing;
  `resetTurn` hands every kind back. After every shot the band reloads with the default kind — the
  first unlimited one, else the first listed with a pull left — so a rationed kind picked by one
  teammate never carries over to the next. A pack with no `shooters` plays exactly as before: the
  Standard alone, and no picker.
- Host-paced (`timerKey: null`): the turn ends when every player has shot, or when the rack is clear.

### Information asymmetry

- **Kind: nobody knows.** Where the shot lands is decided by the integrator after release (§2
  "hard commit, then spectator physics"; §4 "server simulates, display projects"). Host and display
  views carry the same fields, so nothing is withheld from the room (§4 "Nothing is secret").
- **Collapses during the replay**, over the seconds a shot is in the air (§4, the keyframe track),
  and is complete when the rack settles and the felled players are latched down (§3, bistable
  pins). The release is the commit; after it the room has nothing to do but watch.
- The room's read is the lane itself. The ghost of the last shot (§3) gives the shooter and the
  spectators the same information about the aim, and the spectating teams are stood on the
  perches as the rack (§2, §3), so the collapse lands on them personally.

## 4) Architecture

- **Server simulates, display projects.** `launch` runs `simulateJoustShot` in the reducer and
  stores the keyframe track (24 Hz, 240 Hz integration, cut at settle or when the shooter has left
  the world with the rack quiet, hard cap 4.5 s) on `lastShot`. The display replays it
  client-locally from the frame it arrives; it never predicts. Same pattern as the drawing stroke
  replay and the CONTRAPTION decision.
- **The rack is state, the roster is input.** `MinigameRuntimeInitializationInput` carries the
  night's `players` and `teams`; JOUST is the one game that reads them. The lineup is locked at
  `initialize`, so the spots hold still while it thins out and a mid-turn reconnect rehydrates the
  same rack. Whose shot it is is *derived* from `shotIndex`, not stored — the shot index already
  says it.
- **The layout hands back what it built.** `resolveJoustRackLayout` returns both the standing spots
  and the perches actually used, because a rack too big for a lane's shelves is stood on the bare
  sand instead and the renderer must not then draw towers with nobody on them. Two rules keep the
  rack upright: never deal two players closer than a bird is wide (closer than that and they shove
  each other over on the first step, before the shot is even fired), and never deal one into a
  tower's own timber. Both are pinned by tests.
- **A track names its own rack.** `lastShot.pinPlayerIds` is the standing set the shot was fired
  at, in frame order, and `run.topples[].pinIndex` addresses THAT list. The players a shot is in
  the act of felling are still on their feet in its early frames, so reading the current standing
  set would erase them mid-flight.
- **Only one track in the snapshot.** `nextShot` drops `lastShot` on the way to the next band;
  the final shot is kept so the TV holds the result through `done`. A full roster's worst-case
  track is ~40 KB; typical is well under half that.
- **Physics is hand-rolled, dependency-free and deterministic.** `packages/shared/src/joust/`
  reuses CONTRAPTION's segment-contact resolver, adds distance constraints, home springs and
  circle-versus-capsule contacts, and keeps its transcendental-free guard test. The aim arrives as
  a vector so the integrator never needs an angle — and so does a pin's lean, which is why the
  renderer stands a bird up on a pin with a matrix built from the two body centres rather than a
  rotation.
- **The lane draws the real cast, not a copy of it.** `@wingnight/cast` exports the hen as a
  bare `<g>` (`<CharacterFigure>`) so the lane can place it under its own transform, which is how a
  player's generated head, their team's colour and their genre's apparel all arrive for free. The
  pin's three numbers — `JOUST_PIN_HEIGHT`, `JOUST_PIN_HEAD_RADIUS`, `JOUST_PIN_FOOT_RADIUS` — are
  that bird's own proportions at lane scale, as are the face's lead (`JOUST_PIN_HEAD_FORWARD`,
  the costume head's twenty box units in front of the foot) and the chest (`JOUST_PIN_CHEST`,
  the cast's `CHARACTER_BODY`), and `ArenaHen`'s tests fail if the drawn bird and the collided
  bird stop agreeing on any of them. `packages/shared` cannot import the cast, so the numbers are
  mirrored and the agreement is pinned from the client side.
- **The shot is drawn along its bodies, between its keyframes.** `@wingnight/cast` exports
  `resolveSchlongPaths`: the five shaft links and the head body are the spine, the glans is a cap
  of the head body's radius, and FAPPY's champs come off the same function. The replay index is
  fractional — the scene blends the two keyframes either side of it — so a 24 Hz track moves on
  every screen frame. The lane's hens are memoised on their body positions, because a replay now
  re-renders the scene at screen rate and most of the rack is standing still through most of it.
- **A pin is light, the shot is heavy, a leg is heavier.** `massShare` (0.15 on the Standard) is
  what lets a shot plough on down the lane instead of stopping dead in the first player it meets,
  and a bird already going over charges half of it (`FELLED_BIRD_SHARE`), because at the full
  share a Log stalled in the third bird of a row it should have ploughed and at nothing it
  bulldozed every row it met; `legShare` (0.35) is what makes a leg something to bounce off unless
  there is real weight behind the shot. Legs come LAST in the body order (`resolveJoustBodies(pinCount,
  legCount)`, `joustLegFootIndex`), so felling a player never moves a tower's bodies and bringing
  a tower down never moves a pin's. The slab is the one piece of static timber; it is a segment
  while the tower stands and dropped from the active set the step the legs fold. The renderer
  draws each leg between its own two bodies and the plank across the two tops, so the TV's tower
  falls exactly the way the integrator's did.
- **The bench walks, client-side.** The shooting team's line is ordered by turn distance
  (`resolveBenchOrder` in `runtime/lineup`, pure): the next shooter nearest the post, the spent
  ones at the far end facing away, one spot a head so nobody who has walked off ever moves again.
  Each figure's x tweens toward its spot on `requestAnimationFrame` (`useBenchWalk`, ~14 units/s,
  the FAPPY handoff-beat pattern; `prefers-reduced-motion` teleports), wearing the cast's `walk`
  pose on the move and `still` parked. With the band drawn past `PULL_GUIDE_THRESHOLD` the parked
  shooter's wing is drawn on its own layer aimed at the shooter's tail and the bird leans back
  with the pull, up to fifteen degrees at full draw. The line stands two ranks deep: seventeen
  units of sand behind the post is room for three birds shoulder to shoulder, and a five-player
  team in one rank was a pile of heads nobody could read a turn order off, so every second spot
  steps back a rank (`data-joust-bench-rank`). The line has one spot per teammate and fills
  from the far end in the order they finished, so the one gap is always the spot the shooter
  stepped up from. None of it is state: the scene derives it from `teammates`,
  `activeShooterPlayerId`, `shotIndex` and `shotsPerTurn`, and the harness reads
  `data-joust-bench-slot` / `data-joust-walking` / `data-joust-facing` rather than transforms.
- **A kind is a profile, and the body count never changes.** `JoustShooterProfile`
  (`packages/shared/src/joust/types.ts`) is the eleven levers a kind pulls on the integrator:
  the three radii, the link spacing, `massShare` (how much of a shot-versus-pin separation the
  SHOT absorbs — small is heavy), `legShare` (the same against a tower's leg), `restitution` and
  `slip` against the floor, slabs and obstacles, `bendStiffness`, `damping` and
  `launchSpeedScale`. `JOUST_STANDARD_SHOOTER_PROFILE` (`shooterProfile/`) is the constants
  that used to be hard-coded in `world/` and `simulate/`, and a content kind is a diff against
  it (`resolveJoustShooterProfile`). What a kind never changes is the body COUNT — five shaft
  links, a head, two balls — so frame indexing, `joustPinFootIndex` and every renderer hold for
  every kind. `resolveJoustBodies`, `resolveShooterRestPositions`, `resolveJoustRestFrame` and
  `resolveJoustLaunchVelocity` take the profile as a trailing optional argument;
  `simulateJoustShot` reads it off `options.shooter`, so a shot is still a pure function of
  lane + aim + seed + kind.
- **The runtime holds the loadout resolved.** `runtime/loadout/` reads a content kind into
  `JoustRuntimeShooter` — `usesPerTurn: null` for unlimited and the FULL profile, plain JSON —
  and falls back to the Standard kind when the file authors none. The prompt-pack adapter
  carries `prompts` and nothing else by design, so `runtime/content/` reads `shooters` beside
  it. State carries `selectedShooterId` and `usedShooterIds` (one entry per pull); `pickShooter
  { shooterId }` is accepted only while `aiming`, only for a kind the content carries with a pull
  left; `launch` refuses a spent or vanished kind rather than firing a phantom, simulates with
  the kind's profile and records the use; `lastShot` and `previousShotGhost` carry `shooterId`
  so a replay and a ghost are drawn as the kind that flew them. Both views carry `shooters` (id,
  name, blurb, colour, `usesLeft`, resolved profile) and `selectedShooterId`; the projection
  test pins the display to exactly those and `usedShooterIds` is projected only as `usesLeft`.
- **The client draws what the integrator flew.** `Shooter` takes the kind and reads its radii
  off the profile and its inks off the content colour; `resolveJoustScene` picks the kind — the
  one that flew during a replay, the one loaded at rest — and builds the rest frame at that
  kind's link spacing, so the TV shows a Log as long as a Log while the tablet is still pulling.
  `data-joust-shooter-kind` on the shooter group is what the e2e reads.
- **Live pull on the TV.** `setAim` streams the band at ~12/s while dragging (the drawing canvas
  set the ~15/s budget). The tablet shows its own finger's pull immediately and yields to the
  server's echo when the drag ends.
- **Nothing is secret.** Host and display views carry the same fields; the projection test pins
  the display to exactly those and no runtime-only field.
- **Lane per team.** Chosen by turn-order slot, like Name That Cheese's setlists, so no two teams face
  the same lane and a reconnect rehydrates the same one. Because the slot picks the lane, the
  shipped lanes have to pay alike — `world/index.test.ts` pins the spread of available points
  across the four to one point at every realistic rack size, or going first is a prize.

## 5) Content

`<content root>/local/minigames/joust.json` — the night pack's `~/wing-night-content/local/` by default — (falls back to `content/sample/minigames/joust.json`):

```json
{
  "prompts": [
    {
      "id": "arena-centennial-beach",
      "name": "Centennial Beach",
      "perches": [
        { "x": 54, "y": 52, "width": 23.7, "kind": "lifeguard-tower" },
        { "x": 56.15, "y": 78, "width": 19.4 },
        { "x": 78.5, "y": 48, "width": 28.4, "kind": "lifeguard-tower" },
        { "x": 83, "y": 78, "width": 19.4 },
        { "x": 132.2, "y": 34, "width": 23.7, "kind": "lifeguard-tower" },
        { "x": 109.85, "y": 78, "width": 19.4 },
        { "x": 107.7, "y": 38, "width": 23.7, "kind": "lifeguard-tower" },
        { "x": 134.35, "y": 78, "width": 19.4 }
      ],
      "obstacles": [
        { "x": 45, "y": 68, "width": 7, "height": 10, "kind": "umbrella" },
        { "x": 156, "y": 50, "width": 2, "height": 28, "kind": "mast" }
      ]
    }
  ]
}
```

World is 160 wide, 90 tall, floor at y = 78, slingshot fork at (40, 46). A lane is authored as
**shelves, not positions**: how many players stand on them is not content, it is however many are
not shooting that night, dealt across the perches. A perch is anchored by its left edge `x` and by
the surface `y` players stand on; one at floor level is the sand, and any higher one grows its own
slab and legs. Perches must sit between `JOUST_RACK_LEFT` (54) and `JOUST_RACK_RIGHT` (156) and no
higher than `JOUST_RACK_TOP` (22). A lane may carry as many floor-level perches as it likes: each
is its own short row of sand, dealt to like any shelf, which is how the sample lanes stand a
separate group between each tower's legs instead of one row the length of the beach. Perches
are dealt in the order they are listed when two are equally empty, so the sample lanes list the
shelves first.

A perch's optional `kind` is what the renderer BUILDS it as, one of `dock`, `lifeguard-tower`,
`queens-balcony`, `souldiers-roof` or `condo-balcony` (`JOUST_PERCH_KINDS`); anything else is
rejected at load. A perch with no `kind` is dressed by its rise, as every pack before kinds was:
under `JOUST_PERCH_POINTS_TIER` (20) a dock on pilings, from there up a lifeguard tower. The two
beach kinds are those same skins named outright; the three landmark kinds hang a façade between
the shelf's legs — the Queen's Hotel's ground floor under a white balcony rail, Souldiers Skate
Shop's brick front under its parapet, a waterfront condo's glass-stacked storeys under a balcony
slab — drawn in a frame built from the legs' live positions, so the building folds with the tower.
Skin only: the timber is the same boxes whatever it is dressed as, the points are still the rise,
and the physics never reads `kind`.

An obstacle's optional `kind` is what the renderer dresses it as, one of `lifeguard-chair`,
`muskoka-chair`, `canoe`, `chip-truck`, `mast`, `umbrella`, `lamp-post` (a lit downtown lamp
post, drawn for a mast's narrow rectangle) or `planter` (a stone planter and shrub, for a chair's
squat one); anything else is rejected at load, and a missing `kind` draws an umbrella. It never
reaches the physics — a canoe and a chip truck of the same rectangle stop a shot identically — so
pick the drawing that fits the rectangle rather than the other way round.

**The sample lanes are four Barrie lanes**, dealt by turn slot, and each is **three small
towers stepping up away from the slingshot** with a group stood on the sand between each
tower's own legs: six groups a lane, none bigger than four. No two lanes share a plan,
so a team that watched the last lane get solved has not watched its own:

| lane | towers, near to far (width, players up / under) | gaps | in front |
| --- | --- | --- | --- |
| Centennial Beach | three lifeguard towers: 28.4 (3 / 2), the big one 37.4 (4 / 3), the tall one 32.6 (3 / 3) | 1.7 | umbrella, 16 tall |
| The Spirit Catcher | a narrow pier 23.7 (2 / 2), a wide stand 37.4 (4 / 3), the tall stand 32.6 (3 / 3) | 4.1 | chip truck, 16 tall |
| Allandale Dock | the long dock 37.4 (4 / 3), a narrow condo 23.7 (2 / 2), the tall condo 32.6 (3 / 3) | 4.1 | lifeguard chair, 14 tall |
| Meridian Place | Souldiers, the Queen's, a condo: 32.6 each (3 / 3) | 2 | planter, 16 tall |

Each shelf is built as a piece of its place. The Spirit Catcher's stands are open timber, so the
steel bird on the beach behind them stays in view (a façade there hid the thing the lane is
named after); Allandale's two condos really do stand over that shore; Meridian's three fronts
are the Dunlop Street side of the square, kept 32.6 wide because a façade only carries its
lettering from 30 up. The lanes seat 17 or 18, and the available points across them are within
one at every rack size from 9 to 17 (26 or 27 at a rack of fifteen, 20 or 21 at twelve), because
the first team's lane must not be the richest one. Parity is why the plans differ in the ways
they do: with the dealer filling the emptiest perch first, these four signatures (and the order
their perches are listed in) are ones whose payouts track each other; an open pair on the sand
was two points adrift at some rack size on every arrangement tried.

Why towers with people under them and not five separate little structures: **a lane is two storeys deep almost end to
end, by arithmetic.** The rack is 102 units long and a bird needs 9, so one level seats eleven
at most; seating seventeen means six or more stand under somebody else's shelf. And a tower's
leg is a wall the full height of its shelf, so whoever stands between two legs cannot be reached
from the side or from above: only by folding that tower, or by a blow that shoves its near leg
into them. The 2026-11-16 pass (§7) therefore keeps every group small and every tower
foldable, rather than chasing open sand the seat count has no room for. The rules it settled
on, for anyone authoring a lane:

- **No shelf wider than four birds.** A row on one shelf goes over like dominoes; hit one and
  the shelf is gone. The sample shelves hold two to four.
- **Step the towers up, nearest lowest.** A bird knocked off a shelf falls toward the far end, so
  a lower shelf beyond it catches the fall and chains; a higher one does not. Shelves at like
  heights are one long shelf to a flat shot.
- **Leave about seven units of the front tower's near leg showing** above whatever stands in
  front of it (the leg runs from the shelf's underside, `y + 3`, to the sand). Less, and nothing
  folds the tower and the group under it is safe for the whole turn; nothing in front at all, and
  one hard low pull folds the lane.
- **Keep the front obstacle 16 units tall or less** (its top at `y` 62 or below), or the Log,
  which flies low and slow, spends every pull on it.
- **Hang no shelf higher than `y` 34** (`y` grows downward, so 30 is higher): above that, heads
  sit under the tablet's loadout picker.
- **Widths come in steps.** 23.7 seats two up and two under; 28.4 three and two; 32.6 three and
  three, with room for the last bird to fall off the far end; 37.4 four and three.
- **Make the far tower a wide one.** A shelf above `y` 40 or so barely folds, so the group under
  the far tower is the hardest thing in the lane: under a far tower 32.6 wide best play still
  gets to it, under one 28.4 or narrower nothing on the grid did (§7). Every sample lane ends
  on a 32.6.
- **Three towers, not four.** Four narrower towers had the lowest best pull of anything tried,
  and left the groups under the two far ones behind three frames of timber: best play stalled at
  12 of 15 (§7).

**The night pack carries no `joust.json`**, so the sample lanes above are what the party plays
until one is added. A pack file replaces the whole file, not a lane at a time: an author adding one
lane to `~/wing-night-content/local/minigames/joust.json` has to carry the other three across too.
The loader holds every pack lane to the seating floor; the payout spread is pinned by a test on the
sample only, so a pack author checks their own set pays alike before the night.

Two things quietly eat a lane's standing room, and both are easy to author by accident: a shelf
hung lower than a bird is tall shades out the sand beneath it, and a tower's legs occupy the spots
they stand on. Validation therefore checks the lane still seats `JOUST_MIN_LANE_CAPACITY` (14 — a
fifteen-player roster plus two spare chairs, less the three on the smallest shooting team) and
says how many it actually seats when it does not. Obstacles must sit inside the world and above the
floor. `featuredPlayers` tagging works as for every other pack.

**Do not lower the floor to make a lane pass — widen the lane.** The number is the worst rack a
tuned night can hand a lane: fifteen at the table, teams dealt three or four deep, so the SMALLEST
shooting team faces the BIGGEST rack — 15 roster + 2 spare chairs − 3 shooting = 14. It is a
floor, not a target: the night pack seats twenty in teams of five, a rack of fifteen, and on
2026-09-24 two of the four shipped lanes seated only 14 — so on the TV those two teams' turns
fell back to bare sand, every target worth one and the towers empty. The shipped lanes now seat
17 or 18, and `world/index.test.ts` holds them to at least 17. A lane that
seats fewer does not fail at a party, it silently falls back: `resolveJoustRackLayout` abandons
every perch, dumps the whole rack on one bare row worth a point a head, and the towers stop being
drawn on. One consequence is deliberate: the sand alone holds eleven, so **every authored lane must
carry at least one shelf** — a bare-sand lane cannot seat a real party, which is the whole bug.

### The loadout

A top-level `shooters` array is the turn's loadout. Each entry is one kind:

```json
{
  "id": "log",
  "name": "The Log",
  "blurb": "Big, slow, heavy. Ploughs the sand row and folds towers. Can't reach the top shelf.",
  "color": { "fill": "#8b5a2b", "dark": "#4a2c12", "light": "#c48b55" },
  "usesPerTurn": 1,
  "profile": { "shaftRadius": 3.4, "headRadius": 4.8, "massShare": 0.06, "legShare": 0.06, "launchSpeedScale": 0.65 }
}
```

`usesPerTurn` absent means unlimited. `profile` is a diff against the Standard profile — every
lever left out is today's value — and each lever is validated inside the band the integrator is
sane over (`JOUST_SHOOTER_PROFILE_RANGES` in `packages/shared/src/content/joust/shooters/`):
radii, spacing, `massShare` and `legShare` in (0, 1], `restitution` in [0, 0.95], `slip` and
`bendStiffness` in [0, 1], `damping` in [0.9, 1], `launchSpeedScale` in [0.5, 1.4]. An unknown
lever name is an error, so a typo cannot silently do nothing. Ids must be unique. `color` is
three `#rrggbb` inks (body, outline, gloss): drawing content, exempt from the two-accent budget,
and best kept off the eight team colours because the hens in the lane wear those.

A file with no `shooters` loads the Standard kind alone and the tablet's picker stays hidden, so
every existing pack keeps working unchanged. The sample ships four: `standard` (unlimited),
`log`, `pencil` and `bouncer` (one pull each), with the profiles the §7 sweep settled on.

**A night pack can author its own loadout** — names, blurbs, colours, profiles, rations — but a
pack `joust.json` replaces the WHOLE sample file, prompts included: there is no per-key merge,
so a pack that wants the sample lanes with its own kinds copies the lanes across.

The sample `gameConfig.json` schedules JOUST as its last round (round 6). For a real night,
schedule it with `"minigame": "JOUST"` on a round in the pack's `local/gameConfig.json` (or
through `/admin`).

## 6) Escape hatches (AGENTS.md §11)

- `skipShot` — forfeit the current shot (dead touch surface, team has had enough). Scores 0.
- `resetTurn` — replay the whole turn: the rack back on its feet, and exactly what the turn banked
  handed back.
- Manual score override — the global scoring dock, as for every game.

## 7) Open questions

### The lanes split, by sweep (2026-11-16)

The owner's complaint was that one good pull took most of the rack, so there was no choice to
make. The sweep agreed, and said why: a shelf of eight goes over like dominoes when any bird on
it is hit, and on the old lanes one shelf held half the rack. Every pull on the 0.05 × 0.1 grid
(x −1 to −0.05, y −0.5 to 0.7, 260 aims a lane), seed 7, the four sample lanes before and
after. `score` is the share of pulls that fell anybody, `mean` players felled when scoring,
`half` and `2/3` the share of pulls felling at least that much of the rack, `clear` the share
felling all of it, `best` the biggest single pull, `fold` the share folding a tower.

| lane | rack | kind | | score | mean | half | 2/3 | clear | best | fold |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Centennial Beach | 15 | standard | before | 85.0% | 4.30 | 33.8% | 0.4% | 0.4% | 15 | 0.8% |
| | | | after | 53.5% | 5.58 | 0.4% | 0.0% | 0.0% | 9 | 5.8% |
| | 15 | log | before | 76.9% | 2.35 | 10.0% | 0.0% | 0.0% | 9 | 1.5% |
| | | | after | 35.4% | 4.92 | 0.0% | 0.0% | 0.0% | 7 | 8.1% |
| | 12 | standard | before | 85.0% | 2.89 | 27.3% | 0.4% | 0.4% | 12 | 0.8% |
| | | | after | 53.5% | 3.35 | 3.1% | 0.4% | 0.0% | 8 | 6.2% |
| | 12 | log | before | 76.9% | 1.34 | 5.0% | 0.0% | 0.0% | 6 | 1.5% |
| | | | after | 37.7% | 2.55 | 0.0% | 0.0% | 0.0% | 5 | 10.4% |
| The Spirit Catcher | 15 | standard | before | 49.6% | 3.98 | 8.5% | 2.7% | 0.0% | 12 | 5.0% |
| | | | after | 49.2% | 3.55 | 3.8% | 2.3% | 0.0% | 10 | 6.9% |
| | 15 | log | before | 41.9% | 4.97 | 10.4% | 10.4% | 0.0% | 11 | 24.2% |
| | | | after | 36.9% | 2.34 | 0.0% | 0.0% | 0.0% | 4 | 11.2% |
| | 12 | standard | before | 54.6% | 4.25 | 16.5% | 1.5% | 0.0% | 10 | 5.0% |
| | | | after | 54.2% | 3.34 | 5.8% | 2.3% | 0.0% | 9 | 10.0% |
| | 12 | log | before | 44.2% | 4.19 | 15.0% | 0.0% | 0.0% | 7 | 18.5% |
| | | | after | 41.9% | 2.42 | 0.0% | 0.0% | 0.0% | 5 | 11.2% |
| Allandale Dock | 15 | standard | before | 48.1% | 8.85 | 46.5% | 5.4% | 4.6% | 15 | 8.5% |
| | | | after | 56.2% | 4.01 | 4.2% | 0.0% | 0.0% | 9 | 5.8% |
| | 15 | log | before | 38.8% | 8.55 | 33.5% | 5.0% | 4.6% | 15 | 17.7% |
| | | | after | 40.8% | 3.45 | 0.0% | 0.0% | 0.0% | 6 | 6.9% |
| | 12 | standard | before | 38.8% | 6.34 | 35.4% | 2.7% | 1.9% | 12 | 8.5% |
| | | | after | 56.2% | 4.01 | 8.8% | 3.1% | 0.0% | 9 | 6.5% |
| | 12 | log | before | 20.8% | 6.31 | 18.1% | 0.0% | 0.0% | 7 | 17.3% |
| | | | after | 41.2% | 3.45 | 6.2% | 0.0% | 0.0% | 6 | 7.3% |
| Meridian Place | 15 | standard | before | 64.6% | 5.60 | 25.8% | 15.0% | 0.0% | 13 | 15.4% |
| | | | after | 53.5% | 4.19 | 1.9% | 0.4% | 0.0% | 11 | 6.2% |
| | 15 | log | before | 65.8% | 4.65 | 21.9% | 21.9% | 0.0% | 13 | 22.7% |
| | | | after | 37.7% | 3.92 | 0.0% | 0.0% | 0.0% | 8 | 11.9% |
| | 12 | standard | before | 36.9% | 6.24 | 21.9% | 8.1% | 0.0% | 11 | 8.5% |
| | | | after | 53.5% | 3.05 | 8.1% | 0.4% | 0.0% | 9 | 6.9% |
| | 12 | log | before | 36.5% | 9.61 | 35.8% | 35.8% | 0.8% | 12 | 36.5% |
| | | | after | 37.7% | 2.92 | 6.2% | 0.0% | 0.0% | 6 | 11.2% |

Standing per group at fifteen: before, Centennial stood 8 on its tower, 6 on the sand and 1 on
the dock; Allandale 8 on the balcony, 6 on the sand and 1 on the dock; the Spirit Catcher 4 on
the dock, 4 on the tower and 7 on the sand; Meridian 4 and 4 on its two fronts and 7 on the
sand. After, nobody stands more than three to a group at fifteen: Centennial 3 + 3 + 3 up
and 2 + 2 + 2 beneath, the Spirit Catcher 2 + 3 + 3 up and 2 + 3 + 2 beneath, Allandale
3 + 2 + 3 up and 3 + 2 + 2 beneath, Meridian 3 + 3 + 3 up and 2 + 2 + 2 beneath.

What the first pull does not show is the turn, so the same harness played whole turns at a rack
of fifteen: each shot swept on the full grid against what was still standing, then the best pull
taken (or the median scoring one, for a team that is not that good). **Before, the best pull
cleared Allandale and Centennial outright and the other two in two.** After, the best play on
every lane is eight or nine (every shelf), then two folds: three pulls, each a different shot,
and nobody left standing. The median team fells 10 to 15 of 15 over its five pulls (all 15 on
three of the lanes), with 10–20% of the aim space still scoring on the second pull and mostly
2–11% on the later ones.

What was tried on the way, so it is not tried again:

- **Four narrower towers.** First-pull numbers were the best of anything (half the rack on
  under 10% of pulls on 275 of 280 random layouts, best pull 7 or 8), and whole turns were the
  worst: with the shelves gone, the groups under the third and fourth towers are behind three
  frames of timber. Centennial Beach was committed on this plan first, best pull 8 of 15, and
  best play stalled at 12 of 15 with three players under the far towers out of reach; the owner
  chose every player reachable over the lower best pull, and it went to three towers.
- **A narrow far tower.** Two 28.4 towers behind a 37.4, or either side of one: of 44 layouts
  that passed the first-pull targets, best play left players standing on 41, mostly the two
  under the far 28.4, and the one of the other three tried again lost it to a tenth of a unit
  of gap.
- **A group in the open on the sand.** One bird fits in front of the first leg at 17 seats; the
  one pair layout that seats 17 could not be made to pay like the others. Of 70 layouts with
  that bird, one held the targets, and on it the Log scored on 28% of pulls and best play
  stalled at 12; with a lower obstacle or none in front, none held them.
- **Open sand groups and docks between the towers.** No room: see §5, the lane is two storeys
  deep by arithmetic. The nearest thing that fits, two towers of four over three with an open
  group between them, still had a pull on the grid that cleared the whole rack.
- **Real gaps between towers.** Three towers of 32.6 leave four units to spare; the two lanes
  with a 23.7 tower get two gaps of four. Narrowing the FAR tower instead made its sand group
  unreachable.
- **A tall first tower, or the tallest in the middle.** The first puts a wall in front of every
  flat pull (12% of pulls scored); the second put half the rack down on 10–12% of pulls.
- **`resolveJoustRackLayout` was left alone**, and so were the shares and the topple
  thresholds. The cap on a shelf that was in scope turned out not to be needed: the widest
  shelf shipped is 37.4, which cannot seat more than four.

What still bears watching at a table: the nearest shelf is in the line of fire of most pulls
(it goes on about 55% of first pulls; the old lanes' front group went on roughly 50–80%), so the choice
starts on the second shot more than the first; the best single pull is 9 on Centennial and
Allandale, 10 on the Spirit Catcher and 11 on Meridian, in every case the arc that rakes all
the shelves (Meridian's is a short steep lob, pull −0.4, 0.6, that takes its nine shelf players
and two beneath), and the only thing found that stops it is two to a shelf, which is the
four-tower plan and brings its stall with it; the Log cannot reach past the first tower on a
first pull, by design, and scores on 35–41% of pulls where the Standard scores on 49–56%; and a lane is worth 26 or 27 at a rack of fifteen where it was 23, because the far shelf
now pays 3.

### Hit detection, by sweep (2026-10-01)

The same 0.05 × 0.1 aim grid as below, four sample lanes, 12-player rack, seed 7, but classifying
every bird the shot came NEAR: `drawn` is a bird the room saw the shot overlap (the cast's costume
head 3.8 units in front of the pin, or its body blob), `stick` a bird the old physics capsule
overlapped, `→stand` the share of those still standing when the track ended. `clear` is aims
that felled the whole rack; `fold` is towers folded. Before is the shipped physics; after is the
bird-as-lever collider (§3): face and chest on the pin, a one-way `falling` latch past recovery
0.1, upright spring 0.04, a heavy foot while standing, and a felled bird charging the shot half.

| kind     |        | score | mean  | fold  | drawn→stand | stick→stand | clear |
| -------- | ------ | ----- | ----- | ----- | ----------- | ----------- | ----- |
| standard | before | 30.7% | 6.22  | 9.9%  | 63.5%       | 60.3%       | 0.0%  |
| standard | after  | 47.9% | 7.97  | 10.7% | 7.7%        | 12.5%       | 1.7%  |
| log      | before | 39.0% | 7.68  | 21.5% | 54.6%       | 49.5%       | 0.7%  |
| log      | after  | 53.6% | 8.29  | 22.9% | 9.9%        | 7.0%        | 1.7%  |
| pencil   | before | 25.4% | 5.04  | 2.6%  | 56.4%       | 52.9%       | 0.0%  |
| pencil   | after  | 39.6% | 7.36  | 3.7%  | 12.2%       | 28.5%       | 0.1%  |
| bouncer  | before | 25.0% | 4.51  | 0.7%  | 49.5%       | 40.7%       | 0.0%  |
| bouncer  | after  | 37.9% | 7.39  | 2.9%  | 5.3%        | 19.0%       | 0.5%  |

What it says. Before, a bird the room watched get hit stayed up two times in three, and a fifth
of those the capsule never touched at all — the face led it by four units. The fix is three
things that each hid the other: the bird is collided where it is drawn (face, chest, stick as one
solid); the blow is a lever about planted feet, so a chest hit swings the head over instead of
shoving a sprung foot; and a pin past recovery is committed — spring off, foot let go, heavy foot
until it is counted and a loose stick after — so the rigid stick can no longer slide the foot back
under a head that was already going. Tuning the springs alone got standing-after-touch to 28%;
the collider alone moved nothing; together, 8%, and what is left is slow end-of-flight touches
under forty units a second and hits below the knees.

The kinds keep their shape: the Log folds towers at 2.1× the Standard (was 2.2×), the Pencil and
the Bouncer still barely fold one, and every kind scores on 12–15 more points of the aim space.
What moved that bears watching at a table: a bird already going over now costs the shot half
(`FELLED_BIRD_SHARE`) — at the full share a Log ploughing a row stalled in the third bird and came
off the fourth backwards, kicked by felled heads swinging round onto its shaft; at nothing it
bulldozed every row and the Standard cleared a twelve-rack on one pull in twenty. Half keeps the
plough and the Log. Full clears are 1.7% of aims overall, but Allandale Dock's one big tower
holding most of the rack clears on 5.9% of Standard pulls (was 0.1%): fold it and the sand row
goes with it. That is the jackpot the lane was built around; if it comes up too often on the
night, raise that tower or split it rather than touching the shares. (It did, and every lane's
long shelf with it: the lanes were split on 2026-11-16, above.)

At the night pack's real rack of fifteen (twenty at the table in teams of five) the same sweep
reads: Standard score 32.2% → 56.5%, mean 6.30 → 9.49, touched-and-standing 73.7% → 24.8%, clears
0.3% → 2.2% (Allandale 1.1% → 8.4%); Log 39.6% → 61.5%, 70.6% → 26.3% standing, fold 19.7% →
22.6%. A fuller rack leaves more birds standing after a touch than a rack of twelve does because
more of the touches are the shot settling into the pile it has already made; the first contact a
flying shot makes is the one the room judges, and that is what the lever fixed.

The harness was a scratch script, not a tool: it imports `simulateJoustShot` from
`packages/shared/src/index.ts`, runs under `pnpm exec tsx` from `packages/shared`, and reads
contacts off the 24 Hz keyframes with four sub-samples between each pair (so a graze between
frames still counts). Every test fixture aim in `simulate/index.test.ts` and
`runtime/index.test.ts` is a single hand-picked pull in a chaotic system; the pass re-found all of
them with a finder that checks each test's whole intent, and the next physics change will have
to again.

### The kinds, by sweep (2026-09-23)

Every aim on a 0.05 × 0.1 grid over the clamped pull space (250 aims a lane, upward pulls
included — those fire into the sand and mostly die, so the absolute rates are diluted) against a
**12-player rack** on the four sample lanes, seed 7. `score` is the share of aims that fell
anybody; `mean` is points when scoring; `collapse` is towers folded; `top` is aims that felled
somebody on the lane's highest shelf WITHOUT folding it; `excl` is aims where this kind scores
and the Standard scores zero; `std>` / `kind>` is the head-to-head — which of the two scored
more from the same pull.

| kind     | lane        | score | mean  | collapse | top   | excl  | std> | kind> |
| -------- | ----------- | ----- | ----- | -------- | ----- | ----- | ---- | ----- |
| standard | Two Towers  | 36.4% | 5.23  | 9.2%     | 8.8%  | —     | —    | —     |
| standard | Lookout     | 19.2% | 8.69  | 5.6%     | 0.0%  | —     | —    | —     |
| standard | Front Porch | 12.0% | 13.43 | 8.8%     | 3.2%  | —     | —    | —     |
| standard | Open Range  | 19.2% | 11.79 | 10.8%    | 8.4%  | —     | —    | —     |
| log      | Two Towers  | 35.6% | 5.85  | 14.0%    | 0.0%  | 10.4% | 19.6% | 18.0% |
| log      | Lookout     | 21.2% | 11.40 | 20.0%    | 0.0%  | 12.4% | 10.8% | 15.2% |
| log      | Front Porch | 44.8% | 18.88 | 44.8%    | 0.0%  | 33.2% | 0.4% | 41.2% |
| log      | Open Range  | 30.8% | 16.71 | 30.8%    | 0.0%  | 18.8% | 7.6% | 25.6% |
| pencil   | Two Towers  | 44.8% | 3.16  | 0.0%     | 16.8% | 16.8% | 16.8% | 23.2% |
| pencil   | Lookout     | 30.4% | 7.57  | 0.0%     | 6.0%  | 18.0% | 8.0% | 23.6% |
| pencil   | Front Porch | 14.0% | 7.77  | 0.0%     | 14.0% | 13.2% | 11.2% | 13.2% |
| pencil   | Open Range  | 18.4% | 8.87  | 0.0%     | 18.4% | 14.0% | 17.2% | 14.0% |
| bouncer  | Two Towers  | 49.2% | 3.04  | 0.0%     | 14.8% | 20.4% | 16.0% | 24.0% |
| bouncer  | Lookout     | 28.0% | 7.76  | 0.0%     | 4.4%  | 14.4% | 7.2% | 18.4% |
| bouncer  | Front Porch | 11.6% | 9.24  | 0.0%     | 11.6% | 9.6%  | 10.0% | 10.0% |
| bouncer  | Open Range  | 18.4% | 8.30  | 0.0%     | 18.4% | 12.8% | 16.8% | 13.2% |
| **all**  | standard    | 21.7% | 8.58  | 8.6%     | 5.1%  | —     | —    | —     |
| **all**  | log         | 33.1% | 13.68 | 27.4%    | 0.0%  | 18.7% | 9.6% | 25.0% |
| **all**  | pencil      | 26.9% | 5.98  | 0.0%     | 13.8% | 15.5% | 13.3% | 18.5% |
| **all**  | bouncer     | 26.8% | 5.85  | 0.0%     | 12.3% | 14.3% | 12.5% | 16.4% |

What the table says, against the bars it was tuned to:

- **The Log folds towers at 3.2× the Standard** (27.4% vs 8.6%) and can NEVER pick a bird off
  the top shelf directly (0.0% vs 5.1%): at 65% launch speed it only reaches a shelf by bringing
  it down. Its mean-when-scoring is higher on every lane — a folded tower is worth the whole
  shelf, and no tuning that keeps 3× collapse moves that — so the trade shows in the head-to-head
  instead: the Standard outscores it on 9.6% of aims (19.6% on Two Towers, where the Log's score
  rate is also below the Standard's) and it is the slowest thing on the band.
- **The Pencil reaches the Lookout's top shelf, which the Standard never does** (6.0% vs 0.0%),
  and reaches the top shelf at 2.7× the Standard's direct rate over all lanes. It never folds a
  tower, its mean is 30% lower, its best shot is 12–14 against the Standard's 14–21: it gets
  there and stops.
- **The Bouncer scores on 14.3% of aims where the Standard scores zero** — mid-power lobs that
  land short and come off the sand or a slab into a shelf row (the whole Front Porch shelf, 12
  points, from pulls the Standard's flop wastes). It never folds a tower and its tracks still
  settle (≈92 keyframes against the Standard's ≈65, cap 109).

Levers that turned out **dead or flat** in this sweep, so nobody re-tunes them expecting
movement: `slip` at 0–0.05 and `restitution` at 0.9–0.95 are indistinguishable for the Bouncer;
`restitution` 0.1 versus 0.2 barely moves the Log; `legShare` flattens below ~0.08 (0.06 and
0.08 fold the same towers); `ballRadius` was never a lever on its own. `massShare` above ~0.3 is
not a lighter kind but a dead one — at 0.45 the Pencil scored on 2% of aims — and
`launchSpeedScale` is what reach is, on both ends: 1.3 is what puts the Pencil on the Lookout's
shelf and 0.65 is what keeps the Log off Two Towers' far tower. As before, `PIN_LEG_SHARE` is
dead and power alone is not a gate: what folds a tower is weight (`legShare`) at a leg, and a
faster shot without it just bounces harder.

- **Rack difficulty.** An aim-space sweep against a ten-player rack scores on 48–62% of aims
  depending on the lane, 2.4–4.3 players when it scores, best shot 6–9. Worth re-checking against a
  real roster and a real sofa.
- **Unreachable players.** On the busier lanes an aim-space sweep only ever reaches 7 of 10 —
  somebody tucked behind a tower's legs may be unhittable from the band. That is Angry Birds, but a
  player who can never be knocked over all night is not a fun thing to be. Watch it on a real lane.
- **Tower sturdiness.** `LEG_UPRIGHT_STIFFNESS` (0.04), `LEG_RECOVERY_TILT` (0.12) and
  `SHOOTER_LEG_SHARE` (0.35) were set by an aim-space sweep, not a sofa, and the sweep was run on
  the desert lanes these Barrie lanes replaced: Two Towers folded on 4% of aims, The Lookout 5%
  (full power just above flat: through the sand row and into the far tower's legs, a 7–10 player
  strike), Front Porch 2% (only from a steep downward pull). Meridian Place is Two Towers moved
  along the sand; the other three have not been swept. Retune at a table;
  the dropped players land in a heap on the fallen timber rather than flat on the sand, which reads
  as a pile and may or may not be what the room wants.
- **Rigid crates** — boxes that rotate, stack and crush — are still out: the engine is capsules
  and segments. Legs-as-pins is what "destructible" means here.
- **Trail.** CONTRAPTION's lab found a flight trail makes a miss legible. Built: while a shot
  replays the head leaves a fading ghost trail of its last eight frames (`JOUST_TRAIL_FRAMES`
  in `client/resolveJoustScene`), and it collapses once the shooter stops. The replay itself
  draws between the track's 24 Hz keyframes (`useShotReplay` is fractional), so the flight
  moves on every screen frame.
- **The felled.** A player knocked over on shot one is drawn lying on their own spot, dimmed, for
  the rest of the turn. Whether the room would rather see them pile up somewhere is a playtest
  question.
