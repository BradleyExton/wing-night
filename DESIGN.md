# DESIGN.md

UI guidance for Wing Night (Host + Display)

This file defines the visual system, surface rules, and theme direction
for MVP. If it is not defined here, it is not part of the MVP visual
system.

------------------------------------------------------------------------

# 0) Visual Theme (MVP)

Theme Name: **Spicy Broadcast**

Intent: - Game-show drama - Warm heat energy - High contrast TV
readability - Competitive but not neon arcade - Bold, simple, glanceable

The theme must feel intense and exciting while remaining readable from
across a room.

No additional colors may be introduced without updating this document.

------------------------------------------------------------------------

## 0.1 Canonical Color Tokens

These are semantic tokens --- not raw Tailwind colors.

bg #121212\
surface #1C1C1C\
surfaceAlt #242424

text #FFFFFF\
muted #A3A3A3\
mutedWarm #B3A89A\
mutedWarmDim #6B6157

ember #FFB35A\
glow #FFD6AA\
glowHot #FFECD6\
hearthGlass #2E1609\
shade #000000\
mapGround #0E1419 (GEO's chart ground)

primary #F97316 (burnt orange)\
heat #EF4444 (intense red)\
success #22C55E\
danger #DC2626\
gold #FBBF24\
teamA #F97316\
teamB #06B6D4\
teamC #84CC16\
teamD #D9DEE6 (chrome)\
teamE #D98324\
teamF #14B8A6\
teamG #60A5FA\
teamH #EC4899

Rules: - Never use more than 2 accent colors on a single screen. -
primary (orange) is the default emphasis color. - heat (red) is reserved
for urgency or escalation. - gold is reserved for winner moments or
celebration. - success/danger are functional only (never decorative).

Gold, audited 2026-09-24. It stays on: the deck's leader lip and leader
score (§2.2C), final results, the marquee's neon sign and pending points
(§2.2D), and points won — `revealPoints`, the rail's pending chip, the
running totals — because points are the turn's celebration. It came off
everything else it had spread to: the TV's lock-in and tap-to-play overlays
(now `primary`), the override confirmation (now `danger`, since every
question it asks throws room state away), the turn-order lock label, the
host briefing card's frame (one `briefingCard` token for five games, no
frame colour at all), EMOJI's subject card, SONG_GUESS's answer card,
DRAWING's prompt pill, the selected tab, loadout kind and ink, and every
secondary button's hover. A decorative `heat` glow behind the TV briefing
became `ember`; `heat` is urgency only.

The warm set is material, not accent, and counts against no accent budget:
- `mutedWarm` / `mutedWarmDim` are `muted`'s counterparts for label text on
  the flame-lit stages, where a cool grey reads wrong against the orange.
- `ember` is the hearth's hot rim — a hairline along a lit edge, the
  deck's routed joint, a card's top rule.
- `glow` and `glowHot` are the hearth's light as the deck and the lobby
  glass catch it: `glow` the wash along a lit face, `glowHot` the near-white
  nosing where it is strongest. Light only — a sheen, a wash, an inset
  highlight — never a fill or a text colour. They named the shell's
  warm-glow `rgba()` family (DeckChrome, StandingsSurface, SetupStageBody,
  NowPlayingSurface), which was coherent but unnamed until 2026-09-24.
- `hearthGlass` is the lobby's warm glass (round cards, the now-playing and
  status pills), laid over the flame at high alpha so the fire reads through.
- `shade` is pure black for the dark half of light: drop shadows,
  vignettes, scrims. Never a surface — `bg` is the darkest thing the show
  paints.

A token colour that needs an alpha inside an arbitrary value is written
`theme(colors.gold/35%)`, never `rgba(251,191,36,0.35)`. Lint enforces it:
`no-hardcoded-hex-colors-in-styles` rejects hex, `rgb()`, `rgba()` and `hsl()`
in every house `styles.ts` (minigame packages included) and in the design
system's `styleTokens`.

**Scene art** is the one licensed exception. A scene's own world — JOUST's
dusk sky and sand (§2.7), the corridor's night (§2.9), the zone's green
(§2.11), the easel's chalkboard (§2.5), the map's ground (§2.4) — is not
chrome and has no token. It lives in the scene's `palette.ts`, or, where it
has to be a Tailwind class string, in a `styles.ts` export named `scene*`
(`sceneDusk`, `sceneZone`, `sceneBoard`), which the rule exempts by name so
the licence is visible at the declaration. Chrome — frames, plaques,
buttons, labels — never borrows a scene colour: the JOUST brown that had
spread into five games' plaques and buttons is gone (border `ember/20`,
fills `surface` → `bg`).

Team accent rules: - `teamA` through `teamH` are identity accents for
team cards and standings rows only (left border + small dot). - Team
tokens must not be used for timers, status states, CTA buttons, or
winner celebrations. - An accent must stay clear of the reserved
semantics above as well as of the other accents: a team the room reads
as `gold` looks like it is winning and one it reads as `heat` looks
like a warning. Three of them failed that on 2026-09-19 and were
retuned (`docs/team-identity.md`, "Colour"): `teamD` was 15 from `heat`
and 20 from `teamH`, `teamE` was 10 from `gold`. `teamD` is now chrome
rather than a hue, which is metal's own palette and the one accent that
can never collide with one. `teamA` is still `primary` exactly; it is
the known remaining overlap.

------------------------------------------------------------------------

# 1) Design Goals

**Party-first** - Maximize glanceability. - Large typography. - Clear
state transitions. - Avoid visual clutter.

**Two distinct surfaces** - Host UI (tablet-first, touch friendly) -
Display UI (TV-first, spectator-first)

------------------------------------------------------------------------

# 2) Surface Rules

## 2.0A Host Surface Anatomy

The Host shell is a single-canvas tablet controller. Every phase composes the same six pieces. Future Host surfaces should reuse this language instead of inventing parallel shapes — the utility classes live in `packages/surface/src/styleTokens/index.ts`, imported as `@wingnight/surface`. They used to live in `apps/client/src/components/HostControlPanel/styleTokens/`, which is why the minigame packages could not reach them: a minigame may not import `apps/client` (`AGENTS.md` §3.1) and so could not obey the rule in `AGENTS.md` §16 that told it to use these. Moving them into a package is what made both rules obeyable at once, and it is the same reason `packages/cast` exists for the bird.

-   **Mini-rail** — the top strip of every stage hero. Tiny inline rail showing round number, sauce, minigame, and the active-team color pill — the same four on every phase (since 2026-09-24; it used to carry the sauce and the game on the briefing alone), with "No game yet" holding the game slot before a round exists. Replaces the older kicker + title + description chrome; rail is data, not navigation. The pill is the team's own colour — border and wash mixed from the team's `--tint` — not `primary` for every team with only the dot changing (2026-09-24).
-   **Stage hero** — left ~65% of the canvas. Dramatic eyebrow + headline + meta, or a live datum like a timer or score. One eyebrow, never a stack of kickers (the locked lineup had three), and one headline pattern: a white lead with the phrase that matters last, in `primary` — "Build the **lineup.**", "In the lead: **Molten Metal**", "Up next: **Schlonic**". Subtle radial-gradient glow backdrop. Phases pick their own glow variant (default vs eating).
-   **Control deck** — right ~35% of the canvas. Vertical stack of deck-groups: small uppercase group head + tappable rows + inline create form. No card chrome — rows are separated by 1px dividers, not borders.
-   **CTA + heat strip** — full-bleed bottom row of the viewport. Primary action button always visible per §2.1, on every phase the host drives. A heat-color shimmer strip sits across the top of the bar to add energy without competing with the button.
-   **Override entry** — a `⋯ Overrides` button lives at the foot of the deck. It opens the floating override dock. Override actions are never inline in the deck flow — they're an escape hatch, not a primary path.
-   **Takeover** — during `MINIGAME_PLAY`, the deck collapses and the minigame package owns the full canvas. The shell steps out of the way; the minigame's own surface owns the "we're done" trigger. Read that narrowly: the shell stops drawing the *deck*, not the room's context, and **§2.0B is what it means in full**. This one sentence was the entire specification for the phase for nine minigames, and §2.0B exists because it was not enough.
-   **Corner dock** — the takeover is the one phase where the tablet leaves the host's hands, so the CTA bar and the overrides entry both collapse into a single quiet circle in the bottom-right corner. Tapping it reveals the phase's primary action and `Overrides` as labelled pills over a scrim; tapping the scrim, the circle or `Escape` puts them away. Two taps, not one — a player's thumb resting on the canvas can't end their own turn. While collapsed the circle carries the same `heat` dot the overrides entry does, so a turn that needs review still reaches the host. The dock layers above anything the minigame draws, so a ~4.5rem gutter stays clear at that corner. A minigame no longer types that reserve itself: the takeover layouts apply it, in the four slots §2.0B names, and `packages/surface` deliberately exports no token carrying the number.

## 2.0B Takeover Anatomy (`MINIGAME_PLAY`)

§2.0A's takeover bullet — "the deck collapses and the minigame package owns the
full canvas; the shell steps out of the way" — was the entire specification for
this phase, and nine minigame packages each invented an anatomy from it. That
cost the show a host who relearned the tablet between games: the turn counter
appeared in four places, the primary advance in five, and two surfaces put a
verdict button underneath the corner dock. This section is the anatomy that
should have been written down. The full contract, with the arithmetic, is
`docs/takeover-layout-api.md`; what follows is the law a tenth minigame needs.

The correct reading of §2.0A is narrower than it sounds: **the shell stops
rendering the control deck. It does not stop rendering the room's context.**

-   **The shell owns** the mini-rail (round, sauce, minigame, the active team's
    name and its real colour), the play clock, and the corner dock. It also owns
    the bottom-right gutter and the z-index budget, because both are properties
    of the canvas rather than of any game.
-   **The game owns** the body, and the turn's own counts and controls — in the
    slots below, and nowhere else.
-   **A game never computes the active team name.** `activeTeamName` on
    `MinigameHostRendererProps` is authoritative: the shell resolves it once with
    the rail's own precedence (`selectHeaderContext` — the turn's team, else the
    round's), so the string on the props and the string in the rail are the same
    string. Nine packages used to carry a byte-identical `resolveActiveTeamName`
    because the shell passed the *round's* team where every game wanted the
    *turn's*; that is fixed at the source and there are now zero copies. A
    surface must not render the name as chrome — the rail says it, and saying it
    twice on one canvas is the duplication this anatomy exists to end — but a
    sentence that needs the name may still use it.

### The two layouts, and how to choose

`packages/surface` exports two named layouts, never one with a `fullBleed` flag
(ADR-0002 guardrail 2): `<TakeoverStage>` for panels, `<TakeoverCanvas>` for a
full-bleed body with the chrome floating over it. A game changes layout by
changing which component it renders, which shows up in a diff as the structural
change it is.

**The rule is about covering, not about size.** Use a Canvas when chrome can
float over the body without hiding something the host must read or press; use a
Stage when it cannot. The mechanical test is whether the body's meaning is
spread evenly across it or concentrated in one place. A map, an arena, a
corridor and a zone are spread — a chip in one corner costs a corner of
scenery. A question, a pair of picture frames, an emoji grid and a song console
are concentrated — a chip over them covers a word.

Two games measured the rule rather than guessing at it, and both are worth
knowing before reaching for the bigger number:

-   **DRAWING has the largest body of the nine and is still a Stage.** Full
    bleed was measured, not assumed: an 1133x708 board, **78.3%** of the tablet
    against the **59.1%** the Stage gives. It was refused, because a floating
    `actions` row for DRAWING is five `<button>`s — undo, clear, skip, correct,
    incorrect — and under the pointer rule below a button takes the pointer for
    being a button. That is ~700x44px of the picture the TV is mirroring gone
    dead to ink, with CLEAR sitting under the artist's moving hand. Nineteen
    points is what the covering rule costs here, and it is worth paying.
-   **SONG_GUESS refused the Canvas on the shape of the slots.** A Canvas has
    exactly two floating slots, `actions` and `readout`, **both on the same
    edge** and each bounded at `calc(100%-4.5rem)`. SONG_GUESS's host surface is
    nine tap targets (play/pause, replay, skip, reveal, title ✓✗, artist ✓✗,
    next) plus a `RunningTotals` panel, and there is nowhere on one edge to put
    them. It is a Stage, and it dropped its deck anyway — the two are separate
    axes.

Today: Stage for TRIVIA, DRAWING, EMOJI_CHARADES, RECREATE and SONG_GUESS;
Canvas for GEO, JOUST, FAPPY, SCHLONIC and BRAWL (§2.14). The migrations more than doubled
TRIVIA's share of the tablet and RECREATE's, took the three arcade games from
about three-fifths of it to about nine-tenths, and left GEO on the nine-tenths
it already had.

**Read the canvas-share figures in this chapter and in §2.4-§2.13 as deltas,
not as one metric.** Each is a real measurement, reproduced at a true 1280x800
against the tablet's 1,024,000px, and each was taken by the migration that
moved that game — against what that game calls its canvas. Those definitions
differ: body-slot area for one game, card-plus-controls for another. Two
honest measurements of TRIVIA, taken two tasks apart against those two
definitions, came out at 82.5% and 72.7%. Every direction here is sound and
every jump is real; the third
significant figure is not a number two games can be compared on.

### `<TakeoverStage>` — the slots

Three rows: a rail row, a main row of body plus an optional deck column, an
optional actions row at the foot.

-   **`rail` (shell).** `<HostMiniRail />`, forwarded untouched. A game never
    draws a rail of its own, and never wraps this slot in a second `<header>`,
    `<nav>` or other landmark: the rail is the only `<header>` on the host
    carrying round/sauce/team text, and the e2e suite locates it that way.
-   **`counter` (game, read-only).** The turn's live counts, right of the rail
    and left of the clock: "Photo 2 of 3", "Shot 2 of 5", "+3 pending". **No tap
    targets** — the rail row is read-only, and a control there sits beside the
    clock, which is exactly where a host will not look for it. It may not repeat
    the team name or the minigame name.
-   **`clock` (shell).** `<TakeoverTimerChip />`, which renders nothing when the
    room has no timer — six of the nine minigames carry `timerKey: null`.
-   **`children` — the body (game).** Everything the host reads. It may **not**
    hold a control that reaches the bottom-right corner; that is the rule that
    fixed TRIVIA's `INCORRECT` and RECREATE's `Next target`, both of which sat
    under the dock as the last flow child of a body with no reserve.
-   **`deck` (game, optional).** A `clamp(230px,28vw,330px)` scrolling right
    column. It has exactly one call site — EMOJI_CHARADES, which re-tested it
    and kept it: the picker's cells are `aspect-square`, so widening the body
    makes it hold *less*, and going deckless costs 14% of the tap surface.
-   **`actions` (game, optional).** The foot row, full width under both body and
    deck. Everything that ends a beat. **The positive verdict comes first.**

### `<TakeoverCanvas>` — the slots

One body filling the takeover's padding box, with the chrome floating over it.
`rail`, `counter`, `clock` and `children` carry the same rules; the row floats
instead of sitting above. Two more slots, both floating along the bottom edge:

-   **`actions` (game, optional), bottom-left.** The turn's one or two controls
    and the hint that explains them. Bottom-left is the one corner where a
    control is neither under the dock nor over the pin a team just placed, and a
    hint here costs the arena no height at all — JOUST, FAPPY and SCHLONIC all
    used to spend a row under the board on one sentence.
-   **`readout` (game, optional), bottom-right, *above* the dock.** The turn's
    numbers, where the host's eye already is after a result: distance and
    points, the last shot's score, `RunningTotals`.

**There is no bottom-right slot for a control.** That corner belongs to the
dock, and the only two things it does are end the turn and open overrides. A
game that wants a button there has misunderstood the phase — the tablet is in
the players' hands.

A Canvas body may not float its own chrome (if a chip belongs on the canvas it
belongs in a slot), may not take the gutter itself, and may not set `isolate` on
itself. The layout has all three.

### The corner budget, and why there is no gutter token

The bottom-right budget is **4.5rem**, and the arithmetic is the dock's. At
1280x800 the takeover's `clamp(1rem,2vw,1.75rem)` padding resolves to 25.6px and
the dock's `clamp(0.75rem,1.6vw,1.25rem)` offset to 20px, so the 48px circle
intrudes **42.4px** into the body's content box. 4.5rem is 72px, clearing it by
about 30px, which is right for a thumb.

One number, five applications, all of them in the layouts: Stage gives it to
`actions` as right padding and to `deck` as bottom padding inside its own scroll
container; Canvas gives it to `actions` as a max-width and to `readout` as both
a bottom offset and a max-width. A reserve is taken *inline*, never as a
full-width bottom band — a band pushes up every child of a flex column and costs
vertical space on games that have none to spare, while an inline reserve costs
width in one row and nothing anywhere else.

**The top-right reserve was abolished rather than corrected.** There used to be
nine hand-typed reserves in three idioms, and five of them held
`pr-[clamp(9rem,15vw,12rem)]` — 192px of rail width — for a clock that never
draws, while the two games whose clock *does* draw reserved nothing and let it
land on DRAWING's pending-points number. The fix is not a better number: the
clock stopped being an overlay and became the last item of a flex row. **An
unfilled slot takes no width; a filled one pushes the `counter` left.** Nothing
in that row is wrapped in a box of its own, because an empty wrapper would still
cost a gap. The TV was corrected the same way at phase 5, where the count had
quietly grown to nine reserving surfaces, six of them for nothing.

**`packages/surface` deliberately exports no dock-gutter token**, and a test
asserts no export matches `/gutter|dock|reserve/i`. Handing out the value is an
invitation to hand-type a tenth reserve, which is the mess the layouts exist to
end. The same reasoning keeps `URGENT_THRESHOLD_SECONDS` unexported from
`apps/client/src/utils/timerUrgency/`, which ships two predicates instead: that
number had been typed out four times across both component trees, and a module
that hands it out invites a fifth `remainingSeconds <= 10`.

### The z-index scale, and why its mechanism is geometry

-   **Band 0 — the game's interior.** The body slot is `relative isolate`, so it
    is a stacking context. Inside it a game may use **any** z-index it likes,
    including the z-400/z-1000 Leaflet assigns itself, and none of it escapes.
-   **Band 1 — the game's floating chrome, `z-10`.** The Canvas's `actions` and
    `readout`. Applied by the layout to the slot wrapper; a game never writes it.
-   **Band 2 — the shell's chrome, `z-20`.** The rail row, `counter` and `clock`,
    so a game with a lot to say can never bury the round number or the clock.
-   **Band 3 — the shell's controls, `z-[1100]`, reserved.** `HostTakeoverDock`,
    rendered outside the layout, above anything a minigame can raise.

Bands 1 and 2 are local — the layout root isolates too — so these two small
numbers cannot collide with anything else the app stacks.

**The mechanism is the isolation, not an agreement about numbers, and it was
proved rather than asserted.** GEO is the hard case: Leaflet reaches z-1000 and
GEO's own chrome used to pick `z-[1100]`, kept off the dock by a single word in
a different file. Hashing the chrome-row pixels at a true 1280x800 during the
GEO migration: as shipped, and with GEO's own map-frame `isolate` removed, the
region is byte-identical (1864 bytes); with **both** isolations removed it
collapses to 170 bytes — a flat Leaflet tile painting over the clock. The
layout's `isolate` on the body holds the line alone. A game is sandboxed by
geometry, which is why it may be careless inside its body and must not reach for
a number outside it.

**`position: fixed` is banned anywhere in the takeover.** The dev sandbox renders
the host shell inside a CSS-scaled device frame, and a transformed ancestor
captures fixed positioning — so a fixed element pins to the frame rather than to
the tablet, and the surface looks right everywhere except where it is judged.
The corner dock is `absolute` for this reason and says so in its own styles.

### Pointer events belong to controls, not to children

The Canvas's three floating rows are `pointer-events-none` so they never eat a
thumb aimed at the body, and each hands the pointer back with
`[&_:is(button,a,input,select,textarea)]:pointer-events-auto` — **to controls,
not to every child.**

The first version granted it to every direct child, the way the corner dock
does. That was right for the map the Canvas was drawn around, where every child
of `actions` was a button, and wrong for a game whose body *is* the button:
FAPPY shipped with a hint sentence in that row killing 764x48px of its corridor,
4.0% of a surface where a tap means flap. The game could not opt out — a plain
`pointer-events-none` on the sentence is inert against it, equal specificity and
the layout's rule ordered later. So the fix belongs to the layout, and it is a
narrower selector rather than an `interactive` prop or a per-slot config object.

**It fails safe the right way round**: a forgotten class on a sentence costs one
tap target, while a button is live for being a button. It also made the read-only
rows fully transparent, since this section forbids a control in `counter`, `clock` and
`readout` — which was the larger win, the chrome row being a full-width strip
across the top of every canvas. SCHLONIC's live overlay went from 104,346px² to
11,520px², 10.1% of the zone given back.

### Takeover controls

Nine games had grown four beat-ending recipes (solid primary, tinted primary,
a gold 3D arcade gradient, a green gradient), about eight secondaries and five
verdict styles, three disabled opacities and focus rings on two games of nine.
Since 2026-09-24 there is one of each, as tokens in `packages/surface`
(`@wingnight/surface`), and all nine games use them:

-   **`takeoverPrimary`** — the beat-ender: Lock it in, Next shot, Reveal,
    Next photo. Flat `primary` with `bg` text, the shell CTA bar's colour, and
    the arcade's hard drop edge kept as the one flourish: the edge is `primary`
    at half strength over `shade` (a darker orange, not a new colour) and it
    closes up when pressed. Decided 2026-09-24 over the gold 3D arcade button,
    which spent `gold` — the winner's colour — on a button.
-   **`takeoverSecondary`** — Skip, Reset turn, Pause, Undo. Glass (`bg/85`,
    blurred) with a hairline, so it reads over a dusk sky and a board alike.
    Hover is `primary`, never `gold`.
-   **`verdictButtonSuccess` / `verdictButtonDanger`** + **`verdictIcon`** — a
    ruling. Always an icon AND a label (✓ Correct, ✗ Nope; ✓ Hit, ✗ Miss), never
    colour alone (§7); positive first. A one-shot verdict is tinted; a toggle
    that holds its ruling (SONG_GUESS's pad) sets `aria-pressed` and fills
    solid — the attribute variant outranks the tint without depending on
    stylesheet order, so there is no "selected" token.
-   **They carry skin, focus and disabled state, never size.** One focus ring
    (`primary`, offset on `bg`), one disabled look (`opacity-40`), a 44px floor
    (`min-h-11`, 48/56px on the secondary/primary). A game places a control with
    `h-*`, `w-*` or `flex-*` — TRIVIA's 76–96px rulings, EMOJI's 76px cards,
    DRAWING's 44px toolbar — which never contend with the token's `min-h` the
    way a second `min-h-*` class would.
-   **Refused: RECREATE's ingredient ticks.** They are a checklist the host
    works down, left-aligned sentences with a tick mark, not a ruling on the
    turn; their checked state already speaks the verdict's colours.

### Takeover labels and rail counters

-   **`takeoverLabel` / `takeoverLabelAccent`** — the small-caps kicker over a block of a
    game's own canvas ("Tonight's prompt", "Runs", "Answer (host only)"). One size (0.7rem —
    the floor on a tablet at arm's length; EMOJI's were 0.55rem), one tracking, `muted` or
    `primary`. Twenty-eight hand-rolled variants went onto it; never `gold`.
-   **`railCounter` / `railCounterOverlay`** — the `counter` slot's chip, solid on a Stage and
    glass over a Canvas scene, sentence case in every game (TRIVIA and RECREATE had it in
    caps). Colourless: a game adds `text-muted` for a count or `text-gold` for pending
    points, so two colours never contend on one element.

### What gets shared, and what was measured and refused

The house rule is ADR-0002's: three or more call sites with identical semantics,
no behaviour-switch props, no multi-flag configuration objects. Applied to this
canvas it produced two layouts, one component and a set of tokens — and five
refusals, which are as much a part of the anatomy as the slots.

-   **The history strips are not one strip.** `ShotHistory` pads to a fixed slot
    count with no active notion, `LegHistory` is data-length with an active chip
    and a crash badge, `RunHistory` is a vertical list of two cells per row.
    Three call sites but three *shapes*: collapsing them needs
    `items` + `renderItem` + `isActive` + `padTo` + `tone`, which is the
    configuration object the ADR forbids, or a render prop wearing a hat.
-   **The genuinely identical residue is a class string, and moving it is a
    no-op.** The three strips' `title` really is byte-identical
    (`text-[0.6rem] font-extrabold uppercase tracking-[0.28em] text-mutedWarmDim`).
    Hoisting it means editing two packages so that the tablet renders exactly
    what it rendered before. A token earns its place when drift would be
    dangerous, not when two strings happen to match.
-   **The arena frame was refused.** Stripped of colour, background and
    interaction it is six utilities and no structure, four of them dictated by
    the body slot rather than chosen. The two that *are* a design decision —
    `rounded-xl` and the inset vignette — are §2.7's marquee frame, which JOUST
    and FAPPY share by descent and which SCHLONIC deliberately does not: §2.11
    says its zone "looks like nothing else in the show on purpose". Two call
    sites with identical semantics plus one coincidence is not three. The
    component form fails twice more: it would take the border and background as
    a class string from the game, and FAPPY's and SCHLONIC's frames are not
    passive wrappers — they carry the pointer handlers and the `data-*-arena`
    hooks five e2e specs click.
-   **The two timer chips were not merged.** They are a container and a
    presenter that happen to draw similar pills. The host's `TakeoverTimerChip`
    reads room context and fires the time's-up chime; isolating the 4 Hz tick
    from the arena, the easel and the zone is *the whole point of it*, and
    sharing it would push that tick back up into the component it exists to
    protect them from. The drift the merge was meant to prevent was already
    zero — both chips take their seconds from `resolveRemainingTimerSeconds` and
    format them through the same function reference. What was actually
    duplicated was the urgency threshold, and that is what got extracted.
-   **There is no `<Marquee>` component** — *as of the consolidation.* Its two
    text styles and its bulb ring were byte-identical across six TV surfaces and
    shipped as three tokens; the *containers* were not identical — two padding
    values and a background differed — so a component would have had to take the
    container as a prop. The honest cost was recorded: a token cannot make an
    omission unrepresentable the way a component can, which is how three of those
    six surfaces came to be copied without their bulbs in the first place.
    **Overtaken 2026-09-23 (ADR-0006):** there is one now, `<NeonMarquee>`, and
    it is shareable for the reason the refusal named — it takes content and no
    class string, so there is no container to configure (§2.2D). The three
    tokens and `marqueeMeta` are gone with the containers they dressed.

**The pattern worth carrying into the tenth minigame: share the thing that would
drift dangerously, refuse the thing that merely looks alike.** `RunningTotals`
is shared across four games because four copies of a scoring panel will
eventually disagree about a number — and sharing it closed a real bug no one
could see from inside a deck, a row with `justify-between` and no gap that put
a team's name flush against its points at a measured 0px. An arena frame that
looks like another arena frame will not hurt anybody.

### What does not change at this phase

-   Escape hatches are never removed: the host can always skip, redo and
    override score (`AGENTS.md` §11). They live behind the corner dock here, not
    on the canvas.
-   New host controls go through the override surface, not inline chrome
    (`SPEC.md`, "Host Override Access"). A minigame's `actions` row is the
    turn's controls, not the room's.
-   Touch targets stay ≥ 44x44 CSS px (§2.1), including in `actions`, where the
    gutter has already taken 72px of the row's width.
-   **The host drives every phase. Nothing auto-advances**, and no minigame ends
    its own turn on a clock.
-   The layouts never branch on phase. They take elements and place them; a game
    computes its slot contents however its own view type requires — `phase` for
    eight of the nine, `hostView.status` for EMOJI_CHARADES — and passes nothing
    for a slot it has nothing for this beat. A slot left unfilled collapses to no
    space at all, which is what makes both the clock and the deck work.

## 2.1 Host UI (Tablet Optimized)

-   The host tablet is a **16:10 Android tablet, ~1280×800, held in landscape**. That is the size a
    host surface is designed and checked at — not desktop width, which hides the failures. Measured
    on the shipped SETUP console at 1280×800 before the lineup board (§2.1A): the stage hero was
    766×724 with ~505px of empty canvas under its last line of text, while the control deck was
    413px wide carrying 1911px of content — a 2.6-screen scroll in a gutter, with the music
    controls at the bottom of it.
-   Touch targets ≥ 44x44 CSS px
-   Primary actions always visible — except during `MINIGAME_PLAY`, where they live one tap deep in the corner dock (§2.0A)
-   Avoid dense tables
-   Prefer cards and large rows
-   No hover-only interactions
-   Primary action uses `primary` token
-   A device refused the host seat (no host control token, or a rotated one) gets `HostSeatLocked`
    instead of the host shell: calm, not an error — the root page's backdrop at 1280×800, "Host
    seat locked", one instruction to scan the laptop's QR and a "scanned before?" hint, no button,
    because the fix is a scan. Mockup: `apps/client/public/mockups/host-seat-locked/`.

## 2.2 Display UI (TV Optimized)

-   Never vertically scroll
-   Must fill viewport (`min-h-[100dvh]`)
-   Root: flex column layout
-   Primary display target is a 4K TV (typically 65-75") viewed from across a living room
-   No global fixed header block on display
-   Footer standings remains fixed
-   Main area flexible but no overflow
-   **The stage is full-bleed.** Every stage but the fallback paints its own frame — the hearth's
    flame, a team's genre texture, a minigame's ember gradient or arena — and carries whatever
    padding its own content needs, so `StageSurface`'s canvas adds no inset. An inset there shows
    the page's `bg` around the show on three sides while the deck below (§2.2C) runs edge to edge,
    which reads as a border around the play area. The fallback is the one stage that keeps one,
    because it is a page rather than a show.
-   Extremely high contrast
-   Read-only surface
-   Phase/round orientation should be lightweight and rendered inside stage surfaces
-   Typography and key visual surfaces must use fluid scaling (`clamp`) so 4K remains legible while 1080p/720p still fit
-   Avoid tiny informational text on display surfaces; critical game context should remain readable at distance

Timer must be the most visually dominant element during EATING.

### 2.1A Setup Lineup Board (proposed — mockup only)

Direction under review, not built: `apps/client/public/mockups/host/04-lineup.html`. It applies to
SETUP alone; every other host phase keeps the stage/deck split of §2.0A.

-   **The split is for phases with a live datum.** EATING's hero holds a 16rem timer and earns its
    65%. SETUP's hero holds one sentence, so on SETUP the split is what produces the dead canvas
    measured in §2.1. SETUP gives the whole canvas to a team board instead.
-   **One column per team, drawn as the TV draws it** — genre wordmark in its own face and
    treatment, emblem as a watermark, the team's identity accent along the top edge. A team accent
    on a team column is the identity use §0.1 allows (the same use as a standings row), so four
    teams may carry four accents; `primary` stays the CTA's and the held-player state's.
-   **Rosters are the real heads, not text.** Each player is a tile carrying the generated avatar
    the lobby cast already wears, with a pool of shadow under it for the same reason the parade has
    one (§2.2C). A player with no imported head falls back to initials rather than a hole.
-   **Every tile on the board is one size.** Rows are sized off the fullest roster, not each team's
    own, or a team of two gets faces twice the size of a team of five and the board stops reading as
    one lineup. A short column shows its empty seats.
-   **Assignment is tap-a-face-then-tap-a-column**, never a per-player × per-team chip matrix — that
    is 80 controls for a 20-person room, for an assignment the content pack has usually already
    made. Unassigned players wait in a tray that collapses to zero height when it is empty, which
    is the normal state on a night the pack seated.
-   The hero's copy demotes to the top rail, and the music controls move up beside it — on SETUP the
    lobby playlist is a primary control, not something to scroll past twenty players to reach.
-   Degrades to ~6 teams before names start truncating; 3–4 teams is the tuned case.

### 2.2A Now-Playing Strip

A single full-bleed row directly above the fixed standings footer, shown only on the phases that
own music (SETUP's lobby playlist, EATING's eating playlist, MINIGAME_INTRO's team anthem, and the
leader's anthem on ROUND_RESULTS and FINAL_RESULTS). Mockup:
`apps/client/public/mockups/now-playing/`.

-   It shares the standings footer's hairline top edge so the two read as one bottom band, but the
    row itself is warm glass like the setup cards (§2.2B): heat pools at the left behind the
    equalizer and fades out under the title, so it belongs to the show rather than the chrome.
-   State is carried by a five-bar equalizer in `primary` inside a lit badge, which animates only
    while the music is actually playing (frozen and dimmed when paused). The bars run on different
    periods rather than shared delays so they never fall into lockstep. It honours
    `prefers-reduced-motion`.
-   No transport glyphs, ever. The display is a read-only surface (§2.2) — pause and skip live on
    the host tablet, and a pause icon on the TV would imply something the room can press.
-   Track titles are derived from the filename, never authored: `01-hot-in-herre.mp3` renders as
    "Hot In Herre". Only the first letter of each word is touched, so `TNT` survives as `TNT`.
-   The lobby playlist shows its position ("3 / 12") and keeps its row through a host pause, because
    a playlist is a standing thing. An anthem is a one-shot: no position, and the row leaves with
    the music rather than sitting frozen as though paused.
-   Music never hard-cuts. A track fades in over about a second when it starts and fades out just
    under a second before it stops or is swapped (`musicVolumeRamp`), under the host's master
    volume. A returning track picks up where it faded out (`musicPositionMemory`, kept on the TV),
    so a seven-minute anthem is heard across a night rather than its first thirty seconds four
    times; a track that finished starts from the top.

### 2.2D Minigame Marquee ("Neon Heat Line")

The strip across the top of every minigame on the TV — the show's name, the team whose turn it
is, the turn's readout and the room's clock. One component, `<NeonMarquee>` from
`packages/surface`, worn by all nine display surfaces including RECREATE, which used to hang its
own masthead. Decided 2026-09-23 on a prototype round of eight directions
(`apps/client/public/mockups/minigame-marquee/`, direction 07); ADR-0006 records the pick and
the seven refusals. It replaces the gold-bordered bulb marquee DRAWING built and seven surfaces
copied, whose container was the one piece the shared text tokens could not stop drifting.

-   **No box.** No border, no background, no bulb ring. The stage's own material shows through
    and the marquee is made of light: a small neon-tube kicker naming the show (Monoton,
    `font-marquee-title`, white core with a `gold` halo, and the whole sign dips for a frame every
    few seconds — `signflicker`, stepped, because a tube cuts rather than fades), and under it the
    team's name large in white light (Anton, `font-marquee-name`). Both faces are by ROLE, the same
    on every game whatever the team's genre face is; the TV preloads them with the roster's.
-   **The clock is a line.** Under the whole row runs a glass track; the shell's
    `MinigameTimerLine` lights it from the left and the lit length burns down as the turn runs,
    `gold` at the live end through `primary` to `heat`, with a white-hot tip. Time is space: the
    room reads the line, and the digits in the neon pill at the row's right (`MinigameTimerChip`,
    white light in a `primary` tube) are the footnote — until the last ten seconds, when the line
    turns `heat` and pulses and the pill stops being a footnote: it turns `heat`, grows to more
    than twice its size, shows the bare seconds and beats on every tick, with a tick from the
    TV's speaker to match and a buzzer at zero, where the line is out and the pill reads TIME! in
    the same grown tube (§5 MINIGAME_PLAY). A host-paced game gets the dark track alone — the
    rule under the sign — and the clock and its line are two slots on the display props
    (`clock`, `clockLine`), both `null` together, both costing nothing absent.
-   **The kicker is the game's one name.** `title` is always `displayName` from the game's
    shared definition (`MINIGAME_DEFINITIONS`, next to `slug`) — the same field the host rail,
    the host briefing headline, the lobby card and the TV's "playing" line read, so a game has
    one name on every screen (decided 2026-09-24). A venue is not a title: JOUST's arena name and
    SCHLONIC's "Dunlop Street Zone" hang on a small plaque in the scene (`venuePlaque`,
    `bg-bg/70`, uppercase, clamp-sized) — top-left on the beach, top-centre over the zone's sky
    because the zone letterboxes — never on the sign. The enum key
    (`EMOJI_CHARADES`) is an identifier and never reaches a screen.
-   **Slots, not styling.** A game passes what the marquee *says*: `title`, `teamName`, `pending`
    (lit `gold` beside the name), `readout` (the turn's counts, right of centre, read-only, the same
    rule as the host rail's `counter`). It never passes a class string.
-   **The sign sets the readout's type** (since 2026-09-24). `pending` is a number and the sign
    words it — "+3 pending" on every game; it read "+0 PENDING" on two and a bare "+0" on two
    more. The readout is plain text in one label type (`mutedWarm` caps, clamp-sized); it was
    `muted` on three games, `mutedWarmDim` on three and its own size on RECREATE, which now
    counts its targets ("Target 1 / 2") like everyone else instead of hanging a subtitle there.
    A live number that must read bigger than its label — FAPPY's relay clock and stake,
    SCHLONIC's wings — wears the `readoutFigure` token and chooses only its colour.
-   **Under the stage, one status line**: `stageStatusLine`, `primary` caps clamped to §4.1's
    22px at 4K. It had four styles (primary caps, muted caps, white sentence case, a bigger
    primary). This is the refusal §2.0B
    recorded of a configurable container, kept: the component is shareable precisely because
    nothing about its look is a prop.
-   **Accent budget.** `gold` for the sign and the pending points (the marquee's standing
    exception to §0.1), `primary` and `heat` on the clock only. The team's own colour does not
    reach the marquee; the name in white light is the team, and direction 02 of the round (the
    team's colour flooding the bar) was refused for making the chrome look like identity.
-   A `<div>`, never a `<header>`: `page.locator("header")` is the e2e suite's strict handle on
    the host rail, and the sandbox draws both surfaces on one page.

### 2.2E Result Plaque

The card a minigame puts on the TV when something is decided — a shot lands, a
relay finishes, a run ends, an answer is revealed, a forgery is appraised, a pin
is measured. One component, `<ResultPlaque>` from `packages/surface`, worn by
eight of the nine display surfaces since 2026-09-24. It replaced six
treatments: a gold cabinet plaque JOUST and FAPPY carried byte for byte, a
drifted copy of it in SCHLONIC (serif italic title, white points), two verdict
plaques (DRAWING's on tokens, EMOJI's on its own hexes and its own 220ms
entrance), SONG_GUESS's hit/miss chips, RECREATE's rotated rubber stamp (the
treatment GEO's own reveal had already refused) and GEO's stat tiles.

-   **Content, never a class string** — the `NeonMarquee` rule (§2.2D). `tone`
    (`hit` / `miss` / `neutral`), an optional `kicker` ("The answer was",
    "Off by"), the `title`, an optional `detail` line, the `points` it banked
    and a `pointsCaption` (the team, the unit), and `children` for whatever
    follows on the same card under a hairline (SCHLONIC's who-is-next).
-   **The game places it.** Where the card sits (over the top of the lane,
    centred over the board, in the map's corner) and the `data-*` hook the e2e
    reads stay on the game's own wrapper. The card hangs `data-result-plaque`
    with its tone.
-   **Tone is shape and words, not colour alone (§7).** A hit carries ✓ and a
    `success` rim, a miss ✗ and a `danger` rim, neutral (a split ruling, a
    finish that scored nothing) neither. A miss says so in the kicker too:
    "Nope — the answer was", "Skipped — the answer was".
-   **Points are `revealPoints`**, one face in every game (it was sans in three
    and mono in four), in `gold` — points won are the turn's celebration, the
    same gold the marquee lights pending points in.
-   **Opaque**, `surface` → `bg`: a held sketch or a scene sits behind it and a
    translucent card let strokes cut through the words.
-   **One entrance**, `plaque-enter` (a 320ms rise that settles), nothing under
    reduced motion. The per-game `schlonic-callout` / 220ms `reveal` entrances
    on result cards are gone.
-   **TRIVIA's verdict is the spread** — on a multiple-choice question the
    phones answered, the host's lock projects `reveal` (a `TriviaChoiceReveal`)
    and the TV puts up the spread over a plaque: tone `hit` when the share
    scored, the kicker "2 of 3 got it" (or "Nope — 0 of 3 got it"), the answer
    as the title, the points. A question judged aloud (CORRECT/INCORRECT) still
    has no TV verdict: that is the same projection change for `recordAttempt`'s
    ruling, and stays in BACKLOG.md.

The per-game sections below (§2.4–§2.13) describe what each card SAYS; where
they describe how a result card looks, this section supersedes them.

### 2.2H The player phone (join, idle, contestant) and the TV's join card

A guest's phone on the party Wi-Fi (`/play`, SPEC.md "Player phones"), held upright at 390×844.
`PlayerPhone` and its cards. The language is the guest portal's (§2.2I): the Hearth without its
flame — `bg` with the fire's heat pooling at the foot, warm-glass cards with an `ember` hairline,
one accent (`primary`), `mutedWarm` caps for labels, Playfair italic for the show's one sentence.
The phone is quiet on purpose: no sound (the TV is the room's only speaker), no flame, no
countdown. A face is always a bird from the cast, never a bare photo — a seated one in its team's
colour, an unseated one in the cast's warm neutral, as the lobby parade draws them.

-   **Join and idle** (mockup: `apps/client/public/mockups/player-phone/`, frames 1–4). The face
    picker ("Tap your face.", a three-across grid of birds, a taken face greyed with "Taken", the
    room's "5 of 12 in" up top); the idle card once a face is claimed (the bird big, the name, the
    team or "Not on a team yet", "Eyes on the TV", and "This isn't me" asking one confirming tap);
    "Face freed" when the host frees it; and "Scan the code on the TV" when the phone has no
    current join token. Teams are never picked here.
-   **The contestant** (mockup: `apps/client/public/mockups/contestant-phone/`, frames 1–8). The
    phone whose arcade leg it is turns sideways (844×390) and draws the game's own host surface
    with `seat="contestant"` inside `PhoneGameFrame` — no hatches, no running totals, no sound;
    the only chrome is a rail chip ("Caitlin's leg"). Held upright it shows the frame's rotate
    card. The leg landing in its hand gets a one-beat handoff hold over the scene ("Alex is
    through — Your leg"), pointer-events none so the first tap still reaches the game. Every
    other teammate gets a card and never the game: "Grab your phone" on the briefing, "You're
    next", "Watch the TV", or "Grab the tablet" when the leg is the tablet's. On the tablet,
    `ContestantPhoneMonitor` mirrors the TV inside the takeover Stage (§2.0B) with Take it back,
    the game's skip and Reset turn in the actions row, and a drop banner over the mirror when the
    phone falls off the Wi-Fi; `DeviceModeSurface` is the deck's Tablet | Phones group.
-   **The TV's join card** (`PlayerJoinCard`, SETUP only). The QR the phones scan, in the lobby's
    top-left corner where the status pill sits (§2.2B), in the same warm glass and reveal. A card
    rather than a pill because a QR must read from the couch (about 220px at 1080p), lying on its
    side in the strip beside the wordmark: the code on a white plate with its own quiet zone, then
    "Join on your phone", "Scan, then tap your face" and the "n of m in" count in `primary`. Every
    width is in `vw` so it keeps clear of the wordmark at any panel size. Only the laptop's display
    holds the join token, so a display opened anywhere else draws no card.

## 2.2B Setup Lobby ("Hearth")

The SETUP stage is the screen the room looks at longest, so it is the one display surface that
spends its motion budget. Built direction: the "Turbulent" hearth
(`apps/client/public/mockups/setup/03-volcano.html`), polished.

-   One flame, sized by height and anchored to the floor, so the whole silhouette shows on a 1080p
    panel and a 4K one alike. Four gradient layers (`heat` → `primary` → `gold`/`ember` → `text`)
    flicker on separate clocks; the edges are SVG turbulence. Embers and a few white-hot sparks rise
    through it.
-   The frame is finished, not flat: a breathing heat bloom under the flame, a vignette and a top
    fade so the wordmark sits in shadow, and a film-grain overlay that keeps the big soft gradients
    from banding on a large panel.
-   The wordmark carries the light: white with a warm foot via `background-clip: text`, with an
    ember band that sweeps through every few seconds. Its glow is a `drop-shadow` on a wrapper,
    never a `text-shadow` (which shows straight through clipped text).
-   The lobby is full-bleed: the flame, vignette and cast are the frame, so the stage carries no
    inset of its own — as no stage does (§2.2). Anything that reads as a border around the hearth
    is a bug.
-   Three bands, top to bottom: the wordmark, the lineup, and a floor the cast owns. The floor is
    reserved space (`SetupStageBody` padding matched to the `CastParade` strip), so the birds
    never walk behind the cards.
-   Round cards are warm glass: a hairline `ember` rule along the top edge, a faint glow pooling
    under it, a large embossed round number, and three tiers of type — one eyebrow line (the
    round number as a small `primary` mono tag, then its label), the sauce as the headline, the
    mini-game as a pill. Open slots keep the same footprint but go dashed and dim: no `primary`
    anywhere on them, and the instruction is a sentence-case footnote under the dash.
-   The room's status ("Waiting for teams") is a pill in the top-left corner, the twin of the
    now-playing pill in the top-right (§2.2A): same insets, same glass, same badge. The two read
    as one top line and the centre of the screen belongs to the wordmark and the lineup.
-   Entrance choreography on mount only: eyebrow → wordmark → cards in reading order → the corner
    status pill, ~1s end to end. Everything infinite honours `prefers-reduced-motion` per §8.
-   Accent budget: `primary` plus the flame's own gradient. `gold` appears only inside the flame
    and the wordmark's sweep, never as UI chrome.

## 2.2C The Deck (standings footer)

The fixed standings band (§3.2) is not chrome. It is the front edge of a stage, and the lobby cast
walks and dances on it (§2.8, "Lobby parade") — so it is drawn as a physical slab rather than as a
bar across the bottom of the screen. `DisplayBoard/StandingsSurface`; the slab's layers are
`DeckChrome`, one team's panel of it is a `StandingBay`.

-   **It is flat gradients standing in for geometry.** Nothing is drawn in perspective. Back to
    front: the hearth's `wash` pooling on the face, one `sheen` across the whole band, the `tread`
    (the deck's top surface, an unbroken strip over every bay because the top of a stage is one
    plane however the face below it is panelled), the `nosing` (a hard bright line immediately over
    a hard shadow — this is what reads as a *thickness*, and without it the tread is only a lighter
    stripe), the `lip` as a specular sweep hottest under the flame, and a shaded `plinth` foot.
-   **The sheen is load-bearing.** One light direction crossing every panel joint is what makes four
    tinted rectangles read as ONE slab. Remove it and the bays go back to being four cards.
-   **The joints are routed, not drawn.** The band's own background shows through the 1px grid gaps,
    so it *is* the seam: a warm hairline at the lip falling to black at the foot, against the dark
    inset edge each bay carries down its own sides. Light line between two dark ones is how a deck
    panel meets a deck panel.
-   **The chrome never paints outside its own box.** The footer sits above the stage in the display's
    stacking order, so a layer reaching up past the deck line would be drawn OVER the cast — the
    birds would be behind the platform they are standing on. The floor they stand on belongs to the
    stage (`SetupStageBody` `floor`) and meets the deck's tread at the boundary.
-   **The lobby floor is lit for one reason: shade.** It runs dark where it recedes and warms into a
    sill at the deck line, because a black pool under a bird on black is no pool at all. Every bird
    in the parade carries one (`CastParade` `shadow`), hung outside its bounce layer so a hop lifts
    the bird off a shadow that stays put, and shrinking and fading on the bird's own jive clock
    (`cast-jive-shadow` answers `cast-jive` frame for frame — change one, change the other). This is
    JOUST's `GroundShadow` trade (§2.7): no body, no data, and the difference between a row standing
    on a stage and a strip of stickers.
-   **A bay's height is fixed for the night.** The name box always reserves two lines, so every bay's
    rank label lands on the same line across the whole deck and a team renaming itself cannot reflow
    the stage above.
-   **The leader's stretch of lip runs gold**, clipped to its own bay, so the platform itself says who
    is ahead before the score does. Gold here is a winner accent per §0.1, not decoration.
-   Accent budget: the team tint on the face (an identity use, like the standings dot) plus the
    hearth's `primary` wash. The deck's own material is warm neutral, never a team colour.

## 2.2I Guest Portal (wingnight.tv, pre-party)

The signed-in pages on wingnight.tv (SPEC.md "Before the party"), drawn by the teaser's front end
(`PortalShell`, `PortalProfile`, `PortalAdmin`, `PortalSignIn`) over the portal Worker's API.
Mockup: `apps/client/public/mockups/guest-portal/`. Phone portrait first (390 wide) and allowed to
scroll: it is a form a guest fills in, not a show, so §2.2's no-scroll rule is the TV's, not its.

-   **The Hearth, without the show.** The room is `bg` with the flame's heat pooling at the foot;
    every section is a warm-glass card with an `ember` hairline along its top (the teaser landing's
    card). One accent, `primary`. Labels are `mutedWarm` caps with wide tracking, the show's voice
    (Playfair italic) says the one sentence a section needs, and numbers are Barlow Condensed. No
    flame, no parade, no countdown: the motion budget stays on the landing. Buttons are the house
    flat primary with an edge — solid `primary` for the one next thing, glass outline for the
    rest.
-   **A head is always on a bird** (`PortalHeadBird`, in the studio and Brad's head gallery alike),
    never a bare picture: the bird is what the guest will be on the TV.
-   **`/me`** — "Hey, Rob." under a "Your seat" eyebrow, then two cards. *Your head*: the bird on
    a heat-lit stage, a status pill (No head yet / Photo ready / Preview / Your head), take a
    selfie or pick a photo, Paint my head, then Keep this one or Try again, "Tries left 3 / 5" in
    the score face, Remove my photo, and the privacy line in plain words (the photo goes to
    Gemini and is deleted once a head is kept; the head is shown on the TV). *Your team*: a tile
    per team — the wordmark over the team's colour, the members who already picked as small
    heads on birds, and "3 of 4 seats" in the score face. The picked tile is ringed `primary`; a
    full tile is dimmed with "Full"; once picks are closed the card says "Teams are set." and the
    tiles are inert. A tap saves the pick, and the bird in the studio above repaints in that
    team's kit and in the outfit the guest built for that team's genre — a costume change. The
    members on a tile wear their outfits too (kit only: a row of Stages reads as puddles). *Your
    bird*, third: the dressed bird small on its stage beside one line in the show's voice of what
    it has on ("Battle vest, leather sleeve and Flying V." / "Bare. The silhouette's doing all the
    work."), and **Open the wardrobe**. Before a team: "Pick a team to open its wardrobe."
-   **`/me/wardrobe`** (mockup `mockups/cast/wardrobe-picker.html`; research
    `docs/research/bird-wardrobe.md` §2.5) — a page of its own so the phone's back button leaves
    it; the team's name is the eyebrow over "Dress for the parade". From the top: the stage card
    (the bird large with its photo head, idle, on its Stage, in team colour; tap it to play its
    Move; a *TV size* pill swaps it for a dark strip of the bird at 130px, blurred as from the
    couch, and 76px kit only, as in a game), the status line, and a sideways row of 🎲 **Dress
    me** (solid primary) then the team's Looks (glass, the worn one ringed). Then the rail: a tab
    per slot the genre has (no Boots on country), a `primary` dot on each filled one, sticking to
    the top of the screen over `bg` while the grid scrolls; a kit-or-showpiece line; a three-across
    grid of square tiles, **None** first, each tile the guest's own bird wearing that item, cropped
    square to the slot's region (a Top or Sleeve tile without the Prop across it), "All teams" on
    a shared item, the worn tile ringed `primary`; and, when the worn item has more than one
    style, a row of round swatches in the style's own paint. Every tap saves at once, no Save
    button; the status line names what was tapped ("Flying V.", "Top off."). Last, *Your team in
    the parade*: every teammate who has picked, dancing on a steady beat in what they wear now,
    and the line that changes reach the TV at Brad's last pull.
-   **`/admin`** — "The guest list.": the guest table (name, email, sign-in / head / team / tries
    status and its actions — invite, link, reset tries), Add a guest, the head gallery (three
    across, the style reference ringed in `primary`), and the team board: the "Picks are open /
    closed" switch above a column per team in seating order plus Unseated, each member as their
    bird plus name with a move menu (the other teams, Unseat). A guest who is not Brad gets "This
    page is Brad's." instead.
-   **`/signin`** — one card, "Email me a way in": an email field and one button, and an answer
    that reads the same whether or not the address is on the list.
-   **`/s/<token>`** is the Worker's own self-contained page, not the teaser's (it must work
    before there is a session): the wordmark and one centred `surface` card with an `ember` top
    rule over the heat-pooled `bg`, the house faces from the teaser's `/fonts`. "You're on the
    list." and a single Sign in button that POSTs; a dead link gets "That link doesn't work any
    more." and an email-me-a-new-link form; a cross-site POST gets a one-line explanation.

------------------------------------------------------------------------

## 2.3 Team-Turn Context (Host + Display)

-   **A team's name on the TV is its wordmark** wherever it is the subject:
    the briefing, the deck, the eating screen (top-right, beside the clock,
    since 2026-09-24 — it was small tracked caps) and each row of the round
    results table. The marquee is the exception by design: the name is white
    light there (ADR-0006).

-   During `EATING`, `MINIGAME_INTRO`, and `MINIGAME_PLAY`, both host and display must show:
    -   Active team name
-   Team-turn context should remain visible without scrolling and without requiring interaction.
-   Team-turn context in these phases is active-team only (no turn-progress label).
-   Display context is informational only; it must not expose host-only answer data.

## 2.4 GEO Minigame Surface Language ("Map Theatre" + "Map First")

GEO used to wear a vintage-expedition "Field Journal" costume — serif
type, gold double-rule frames, sepia tiles, a rotated polaroid, a
postmark, and reveal stats as rubber stamps — deliberately distinct from
the broadcast shell around it. It was retired on 2026-09-21: it was the
only minigame in the night dressed as something else, and on a dark TV
the sepia basemap read as a white rectangle. GEO now wears the same kit
as DRAWING, EMOJI_CHARADES, JOUST, FAPPY and SCHLONIC. Directions:
`apps/client/public/mockups/geo-display/03-map-theatre.html` and
`geo-host/02-map-first.html`.

-   **Sans typography and the house card.** No `font-serif` anywhere on
    these surfaces, no `gold` framing, no rotation, and nothing that
    reads as paper. The §0.1 scoped gold exception GEO used to hold is
    gone; `gold` appears only where every other minigame puts it — the
    marquee. Accent budget is `gold` (marquee) plus `primary` (the live
    mark, the CTA, the points tile), with `success` functional on the
    answer pin.
-   **Dark map tiles.** OSM only publishes a light basemap, so the tile
    pane is inverted and hue-rotated back (`.geo-map-dark` in
    `index.css`, applied via `client/mapTheme`). This replaces the sepia
    filter and is what makes the chart belong on the stage. A second
    tile provider was rejected: a LAN party may not be able to reach one.
    Under the tiles the map frame is `mapGround` (`#0E1419`), the
    inverted basemap's own ocean, so a tile still loading shows the map's
    dark rather than a grey hole. It is a token of its own (§0.1), used
    by the GEO charts alone — and it is the Leaflet container's own
    background too (`.geo-map-dark.leaflet-container` in `index.css`),
    because Leaflet paints that container `#ddd`, which is what a
    party with no route to the tiles would otherwise be looking at.
-   **Leaflet's own chrome never ships.** `zoomControl` is off on both
    surfaces — its white browser buttons are exactly the foreign
    furniture this language exists to remove. The tablet draws its own
    control strip instead, and the required OSM attribution is restyled
    rather than hidden.
-   **Reveal stats are stat tiles**, the shape the rest of the show uses
    for a number worth reading: an `Off by` tile and a `primary` `Points`
    tile. Not stamps, not seals, not rotated. The number and its unit are
    sized separately (`client/formatGeoDistance`).
-   **Display — "Map Theatre".** Marquee row on top (team + pending
    points, "Geo", then the meta cell: photo counter and the clock —
    GEO is one of the three games with a play timer, and on the TV that
    chip is laid out in the marquee rather than floated over its corner),
    and under it the dark chart as the arena for the *whole* turn, not
    just the reveal. The photo rides in a
    corner card bottom-left; the live status pill, then the reveal tiles
    and pin legend, ride bottom-right. The room watches the pin land
    while the table argues, and the reveal is the answer pin appearing
    and the map closing on the pair.
-   **This costs a projection.** `GeoMinigameDisplayView.currentGuess`
    carries the team's in-progress pin to the TV. It is the room's own
    input, already on the tablet in front of them — not a disclosure. The
    answer coordinates stay host-only until the guess is locked in, which
    is what the answer-safety tests pin.
-   **Host layout is a `<TakeoverCanvas>`** (§2.0B,
    `docs/takeover-layout-api.md` §5) — and GEO is where the Canvas came
    from. "Map First" was the only surface of the nine that already put
    the body full bleed with the chrome floating over it, so the layout
    was drawn from this game and generalised; migrating GEO onto it gave
    up code without giving up a pixel, holding the 1229x749 it already
    had. Every name in the slot map is one GEO invented:
    -   `counter`, read-only in the chrome row: the photo counter. The
        team chip that used to sit beside it is gone — the shell's rail
        arrives in the `rail` slot and already says the round, the sauce
        and whose turn it is.
    -   `clock`, forwarded untouched and drawing: `geoSeconds`.
    -   The body: the chart, edge to edge, with the photo card an
        absolutely-placed plate inside it. The plate is body content, not
        chrome — it is the question the host reads out, and the Canvas's
        floating slots are for the turn's chrome. An empty bank or a photo
        that has not landed yet draws a waiting note *in the body* rather
        than dropping the takeover, so the rail and the clock stay on the
        tablet through the gap.
    -   `actions`, bottom-left: the turn's one `primary` CTA with the tap
        instruction beside it.
    -   `readout`, bottom-right *above* the dock: the reveal tiles.
    -   Deleted with the migration: a hand-typed
        `bottom-[clamp(4.9rem,9vh,5.6rem)]`, a `max-w-[calc(100%-6rem)]`,
        the `pr-[clamp(9rem,15vw,12rem)]` top-right reserve, and a
        `floating = "absolute z-[1100]"` helper that had picked the corner
        dock's own band and was kept off it by a single `isolate` in a
        different file. That trap is what §2.0B's z-index scale exists to
        remove.
-   **The map frame keeps an `isolate` of its own**, one level inside the
    body. Leaflet parks its panes at z-400 and this map's control strip at
    z-1000, and without a stacking context around the frame those layers
    paint over the plate that is their sibling. It sits inside Band 0,
    where §2.0B permits a game any z-index it likes — and the layout's own
    `isolate` on the body is what keeps all of it off the shell's chrome
    and the dock, proved in pixels at the migration.
-   **Quick views stay**, restyled as house glass on the right edge with
    the zoom buttons — `World` and `Barrie`, because the night's photos
    are either around the home town or nowhere near it, and panning
    between the two by hand was the slowest part of a turn. They live in
    `leafletConstants`. The right edge and vertically centred, because
    both right-hand corners are spoken for: the chrome row runs across the
    top and the dock owns the bottom. Leaflet's attribution is shunted
    left of the dock for the same reason — a credit OSM's licence requires
    may not sit under the circle.
-   **The reveal happens on the chart the team just pinned**, on both
    surfaces — the tablet no longer swaps its map out for a verdict
    panel.
-   **One pin, the tablet's.** GEO is played on the tablet alone: the team
    argues, one hand drops the pin, the TV shows it land, and the host locks
    it in.
-   **A graticule under every chart** (`GeoGraticule`, every 30°, white at 24%,
    in a pane that takes no pointer). It is what a chart with no route to the
    OSM tiles still shows on its `mapGround` — the Leaflet container's own
    background as well as the frame's, so the bare chart is the chart's dark
    and never Leaflet's `#ddd` — and a tap on it still lands. The offline
    party's degrade path is said in one glass line on every chart, and goes
    the moment a tile loads again: the tablet's centred just under the chrome
    row, clear of the rail and the photo plate ("No map tiles on this Wi-Fi —
    tap your best guess on the grid"); the TV's a pill across the top of the arena in the
    marquee's readout type ("No map tiles tonight — the pins land on the
    grid").

## 2.5 DRAWING Minigame Surface Language ("Showtime Easel")

The DRAWING surfaces follow the "Showtime Easel" prototype direction
(`apps/client/public/mockups/drawing-host/05-easel-deck.html` and
`drawing-display/06-easel-grand.html`), rebuilt on the house tokens: an
easel silhouette under game-show marquee chrome, in the same materials
every other surface uses.

-   Materials: `surfaceAlt`/`surface` panels behind `gold` borders for
    the marquee, the prompt card and both easel frames. The mockups' wood
    gradient and brown marquee were scoped hex material colors and were
    dropped for house tokens on 2026-09-21. What carries "easel" is the
    *silhouette* — the framed board and, on the TV, the splayed legs —
    not the timber.
-   (Superseded 2026-09-23 — the TV marquee is the shared neon sign, §2.2D; what follows describes the bulb marquee it replaced.) **The brown did not stay dropped elsewhere, and DRAWING is now the
    odd one out.** GEO and EMOJI_CHARADES were restyled onto the marquee
    hours *before* this surface dropped its brown, and TRIVIA and
    SONG_GUESS were given one later still, so the marquee container
    `bg-gradient-to-b from-[#3a1d09] to-[#1a0c04]` is on seven of the
    eight TV marquees and this one is the exception. Across the minigame
    `styles.ts` files the gold-bordered card splits eighteen brown to
    four in house tokens. The reason this section used to give for
    dropping it — that it "read as a different app beside every other
    surface" — now describes DRAWING itself.
-   (Superseded 2026-09-23 — the TV marquee is the shared neon sign, §2.2D; what follows describes the bulb marquee it replaced.) **The direction is DRAWING's, and the other seven follow it.** The
    marquee's team name, its title, its bulb ring and its meta row are
    already one shared string apiece from `packages/surface`
    (`marqueeTeamName`, `marqueeTitle`, `marqueeBulbs`, `marqueeMeta`).
    The container is the one piece still copied per game, and it is
    exactly where the drift landed. It cannot be hoisted as it stands: a
    house-component path may carry no raw hex, which is why
    `RunningTotals` had to be substituted value-for-value when it moved
    into the package. And
    §0.1's scoped-material exception is for *scene* content — this
    surface's inks, JOUST's desert (§2.7), SCHLONIC's bay (§2.11) —
    where the material is the thing the room is looking at. A marquee is
    chrome, and the exception was never meant to reach it. The dusk
    desert belongs to JOUST's arena, not to the frame around every other
    game's.
    **This is written, not built:** the eighteen literals are still in
    the tree and lint does not yet see them, because
    `no-hardcoded-hex-colors-in-styles` does not gate the minigame client
    trees. Until they land, expect DRAWING's marquee to look unlike the
    rest — that is a known debt, not a design decision.
-   The chalkboard board (`#0E2624` family with a faint 30px grid) is
    the one scoped material that stays: it is the drawing content
    surface, shared pixel-for-pixel by tablet and TV, and chalk needs
    slate to read against.
-   `gold` is the marquee/framing accent (prompt card, the neon sign's
    halo and pending points per §2.2D, easel edge) — a scoped exception
    to the §0.1 "winner moments only" rule. Every minigame marquee holds
    the same exception; GEO's §2.4 once held a wider one and no longer
    does.
-   Verdict controls are `success`/`danger` tinted buttons with
    check/cross icons (host) and matching opaque reveal plaques
    (display) — functional success/danger usage per §0.1, at the same
    weight EMOJI_CHARADES uses in §2.6. The plaques are opaque: the
    held sketch stays on the board behind them.
-   **Host layout is a `<TakeoverStage>` with no deck**
    (`docs/takeover-layout-api.md` §3-§4) — and it is the case that rule
    was written around. DRAWING has the biggest body of the nine and is
    still not a `<TakeoverCanvas>`, because chrome that floats over this
    body does not cost a corner of scenery the way it does on JOUST's
    lane (§2.7) or SCHLONIC's zone (§2.11): **the board is the one body
    on the tablet the host both reads and presses, every pixel of it.**
    A floating toolbar covers the drawing, and under the layout's
    pointer rule its buttons take the pointer, so it would also put a
    live CLEAR under the artist's moving hand. Measured at 1280x800:
    full bleed would be an 1133x708 board, 78% of the tablet against the
    59% the Stage gives — the nineteen points are what the rule costs,
    and they are worth it.
-   Three rows and nothing else. The shell's mini-rail arrives in the
    layout's `rail` slot and already says the round, the sauce and whose
    turn it is, so this surface draws no rail, no identity strip and no
    team chip of its own. What it puts in the slots:
    -   `counter`, read-only in the rail row: the prompt, then the
        pending points. The prompt is not a count, but it is the turn's
        one glance-at-without-acting read, and the rail row is where it
        is free — DRAWING is one of the three games with a play clock,
        the clock chip is 48px tall, and anything shorter than that in
        that row costs the board nothing. Keep the prompt to one line;
        a wrapped prompt is paid for in board area.
    -   `clock`, forwarded untouched and drawing: `drawingSeconds`.
    -   The body: the ink palette as a vertical rail down the left, the
        board taking the rest. The empty-bank note and the transient
        result pill float over the board rather than holding rows.
    -   `actions`, the foot row: undo/clear/skip, then **Correct before
        Nope** (§4, owner decision P7 — this surface was the only one of
        the nine with the destructive verdict on the left). A bare row
        at the 44px touch target, not a panelled toolbar.
-   **The board letterboxes to 16:10 against the *height* the rows leave
    it, so every vertical pixel of chrome is worth 1.6 pixels of board
    width — and side width is free.** Measured at 1280x800: the board is
    984x615 inside a 1151px-wide slot, so the palette column and 149px
    of letterbox bar sit in slack the board was never going to use,
    while the foot row's own border and padding cost 18px of height and
    29px of width. Columns are free here; rows are not. No second
    toolbar row, no wrapped rail, no prompt card of its own.
-   No control overlaps the drawing canvas, and none of them takes a
    column of its own — the deck column this surface used to carry cost
    the board ~40% of the tablet for controls the artist presses a
    handful of times a turn.
-   The booth's own name sits at the head of the ink palette rather than
    in the rail row: §4 keeps a game's names out of the row the shell
    owns, and the palette column is the one place on this surface where
    a sign costs the board nothing.
-   Display layout: the shared neon marquee (§2.2D) — the game's name ("Drawing") as the
    kicker, the team under it, the pending points and then the clock on the
    right, the burning line beneath — (Superseded 2026-09-23 — the TV marquee is the shared neon sign, §2.2D; the rest of this bullet describes the bulb marquee it replaced.) grand bulb marquee — team on the left, the "★ Live
    Sketch ★" title centre, and the meta cell on the right holding the
    pending points and then the clock — easel with splayed legs, status
    line beneath. The clock is *in* that cell, not floated over the
    corner: this was one of only three TV surfaces whose chip ever drew,
    and it used to be anchored to the shell rather than to the marquee,
    landing on the gold border and the bulb ring.
-   Ink palette is drawing content, not UI chrome, and is exempt from
    the 2-accent budget: chalk `#F3EEE2`, plus `#F97316` (primary),
    `#EF4444` (heat), `#FBBF24` (gold), `#06B6D4` (teamB), `#84CC16`
    (teamC). Strokes render with a soft same-color glow.
-   Both canvases keep a fixed 16:10 aspect ratio (JS letterbox fit, not
    CSS `aspect-ratio`) so normalized strokes render identically on
    tablet and TV.
-   The TV canvas is read-only and answer-safe: prompt text appears only
    in the post-result reveal plaque. During the reveal the display
    holds the finished sketch on the board, dimmed, until the reveal
    window expires. The host gets the same result as a transient pill
    floated over its own board, not a row in the layout.

## 2.6 EMOJI_CHARADES Minigame Surface Language ("Stage")

The EMOJI_CHARADES surfaces follow the "Hybrid" host direction
(`apps/client/public/mockups/emoji-charades-host/04-hybrid.html`) and, since
2026-09-28, the "Stage" display: the last six emoji of the clue, big, standing
on their own under the shared neon marquee (§2.2D). It replaced the "Clue
Board" direction (`emoji-charades-display/02-clue-wall.html`), a fixed 6×5 wall
of all thirty slots that spent most of the TV on dashed empty cells. It used to sit under the bulb marquee
DRAWING built, with its container the brown gradient §2.5 recorded as debt; the
sign replaced both on 2026-09-23 and the ★ Emoji Charades ★ title lost its stars
with the bulbs.

-   **Emoji are content, not chrome.** They are full-colour unicode and
    are exempt from the §0.1 two-accent budget, exactly as DRAWING's ink
    palette is (§2.5). The chrome around them stays within budget:
    `gold` frames (marquee, subject card, the newest emoji's halo) plus
    `primary` for live data (timer, canvas caret, search focus ring).
    Got It / Skip are green/red gradient buttons — functional
    success/danger per §0.1, not decorative accents.
-   `gold` as a framing accent on these surfaces is a scoped exception to
    the §0.1 "winner moments only" rule, like DRAWING's §2.5 exception.
    Outside these surfaces the §0.1 rule stands.
-   The subject card reuses DRAWING's prompt-card treatment — serif
    italic on a `surfaceAlt` → `surface` panel inside a gold border — so
    the two minigames read as the same show.

There is **no deck picker**. The turn is dealt "People in This Room" (the
first deck in the file long enough to carry a turn) and opens on its first
subject, so no clock is spent browsing. The deck-selection screens in
`04-hybrid.html` and `02-clue-wall.html` are design history, not a surface.

A subject may be **locked to its own emoji**: the tablet's search, tabs and
catalog all disappear and the picker offers exactly the authored list under a
caption naming the subject. It is a running joke about one person in the room,
authored in content (`lockedEmojis`), and the reducer refuses anything off the
list so the bit cannot be broken from the tablet. The TV never sees it.

**Host layout is a `<TakeoverStage>` with a deck**
(`docs/takeover-layout-api.md` §3): the body is the picker (persistent search
field → category tabs → emoji grid), the deck column is subject card → Got It →
Skip → back/clear.

-   **The subject card carries the clue.** The subject is the deck's headline,
    sized by its length (4.4rem for a short name down to 1.8rem for a long
    title) and re-dealt with an entrance on every new subject; under a rule
    sits the whole clue so far with its `N / 30` count. The clue canvas that
    used to head the body lives here, so all of the body's height is catalog.
-   **Got It is a slab, Skip is a strip.** Got It (icon disc, label, hint) is
    the tap a turn is made of; Skip is half its height underneath, always there
    but never the thumb's first landing.

-   **It is a Stage because every pixel of the body is a tap target.** The
    Canvas test asks whether chrome can float over the body without covering
    something the host must read or press; over an emoji grid there is nowhere
    the answer is yes. The cells are `<button>`s in the body rather than in a
    floating row, so they would be covered and dead at once.
-   **It keeps the deck because this body does not want width.** The cells are
    `aspect-square`, so width and cell size move together: the 887px the deck
    leaves draws a whole catalog tab — forty to fifty emoji — at 83px a cell,
    while the full 1229px would blow each cell up to 118px and push a row off
    the bottom. The 330px the deck costs is width the picker would spend on
    holding less. It measures 887x689 of the tablet's 1280x800, 59.7% against
    the 58% it had, and the emoji grid inside it takes all 21px of the gain —
    reclaimed from the description paragraph and the "Clueing <team>" chip this
    surface no longer draws, because the shell's own rail arrives in the
    layout's `rail` slot and already says the round, the sauce and whose turn
    it is.
-   **The verdicts stay in the deck**, which §4 allows as readily as the foot
    row. `actions` runs full width under both columns, so putting them there
    would cost the grid ~90px of the one axis it is short in to buy width it
    has no use for.
-   `counter`, read-only in the rail row: the subjects left — the subject
    card's old third line — then the points banked this turn. `clock` draws
    here and is new on the surface: EMOJI_CHARADES is one of the three games
    with a play-phase timer and one of the two that reserved nothing for it
    (§6). The corner dock's 4.5rem is the deck's own scroll padding now, and
    the `pr-[4.5rem]` the utility row used to type is gone.
-   **The layout is chosen per `hostView.status`, not per phase** (§10): this
    is the only surface of the nine whose host view is a union on a status.
    When the turn completes the counter and the deck collapse to nothing and
    the closing panel takes the whole 1229x749 canvas — an empty slot costs no
    space, the same mechanism that lets a game with no clock pay nothing for
    one. The intro beat is a panel in the host's own control deck rather than a
    takeover, so it carries no chrome at all: the briefing line and the subject
    card, which the host needs before the first tap.
-   Search is **always visible but never permanently expensive**: it
    occupies its own row only, and the keyboard is summoned on focus,
    overlaying the grid and retracting on Done. The keyboard must never
    permanently reserve height — the control deck and the verdict buttons
    keep their full size at all times.
-   **Search reaches every emoji by name and keyword** (emojilib's ~1,900,
    loaded in its own chunk when the picker mounts): "dog", "dino", "red car".
    Whole words outrank prefixes, names outrank keywords, every word typed must
    match, and letter emoji the reducer refuses are never offered. Results
    replace the tabs while a search is live. It used to match only the tab and
    section labels, so "dog" found nothing.
-   The landing tab is **Top**, sectioned used-this-turn → charades staples.
    Frequency ranking, not alphabetical or unicode order, is what puts the
    likely next tap on the first screen.
-   Emoji cells are ≥44px touch targets per §2.1 and the grid scrolls;
    the bottom fade is the scroll affordance.

**Display layout**: the shared neon marquee (§2.2D: active team + pending
points, show title as the kicker, the turn timer as pill and burning line), the clue stage, then the
standings footer per §3.2. That third cell used to be an `aria-hidden`
`min-h-[1px]` spacer holding a column open for a chip absolutely
positioned somewhere else — a seventh idiom for the same reserve nine
surfaces were typing. The chip is laid out in the cell now, which is
where `02-clue-wall.html` always drew it (`.timer-block`).

-   **At most six emoji are on stage**, centred, with no board, grid or
    slots behind them — only a soft pool of light. The seventh pushes the
    first off the left end and Back brings it back; the status line still
    counts the whole clue (`8 / 30`).
-   **A tap pops from the centre and grows out.** The new emoji pops up huge
    in the middle of the stage over a pool of dark, holds a beat, then flies
    to the end of the row while the rest glide outward to make room. A gold
    halo marks the newest; a ring shocks out from the pop. Everything that
    leaves — pushed off, backed out, cleared — shrinks away where it stood.
-   **Size is bounded, not fixed.** One to three emoji share the largest size
    the stage's height allows; four to six step down so the row fits, and six
    are still ~260px on a 1080p TV. This revisits "emoji never scale with
    sequence length": shrink-to-fit (`01-hero-line.html`) was rejected for
    collapsing as a clue neared thirty, and a six-emoji window cannot.
-   Lengths are container-query units on the stage, so the TV and the
    sandbox's scaled frame size the row the same way.
-   Answer-safe per §2.3: the display never receives subject text outside
    the post-result reveal. The reveal is DRAWING's plaque (§2.5), not a
    full-bleed wash: a check/cross, the resolved subject in serif italic
    and a gold award readout, over a stage dimmed to 0.3.
-   **The stage holds the clue through the reveal.** The runtime empties
    the sequence in the same update that raises the verdict, so the TV
    keeps the emoji that were on it the render before, from the very render
    the verdict arrives in (one render late, the row left and came back
    popping) — otherwise the
    room loses the clue at the exact moment the answer would make sense
    of it. Same hold DRAWING keeps for its sketch, pinned to the reveal
    that caught it so a subject resolved on an empty stage never
    resurrects the last one's clue. (The prototype dimmed to 0.12 under
    an opaque wash, which erased a board it had nothing on anyway.)

## 2.7 JOUST Minigame Surface Language ("Centennial Beach at Dusk")

The JOUST (Slingshlong) surfaces put a side-on beach lane under the same
marquee chrome the drawing easel uses. It is the SAME city SCHLONIC skates
through on a summer morning (§2.11) — here from the water's edge, Kempenfelt
Bay seen from Centennial Beach — at dusk, so the two games share the city and
are still told apart from the sofa by the hour:

-   Scene materials are drawing content, not UI chrome, and are exempt
    from the 2-accent budget like the drawing inks: dusk sky
    (`#160c2a` → `#4a1f3f` → `#c2582c`), a fixed star field (`#fde7c5`, one
    seeded constellation so the tablet and the TV agree and nothing
    twinkles), the sun going down over the head of the bay (`#f9a51a`, half
    into the far treeline, with its column broken across the water in the
    same dashes SCHLONIC's morning uses), Oro's bank and treeline across the
    bay hazed to two purples (`#4a1e42` / `#2f1234`) with a few porch lights
    on it (`#ffd9a0`), the bay carrying the sky (`#8c3d48` → `#3b1c44` →
    `#241233`, glitter `#ffc46b`), the beach wet at the water's edge
    (`#b8894e`) and dry sand below the floor line (`#d3a75f` / `#ad8340`) with
    broken wind lines, and the landmarks in one silhouette (`#22102b`) with
    downtown's windows the only thing lit (`#ffcf8a`) — the twin condos'
    balcony glass holds the glow off the far bay (`#8c3d48`) rather than a lit
    room, so the pair keeps its glass edges without outshining downtown. The
    props a lane is furnished with — beach furniture, not cacti — wear the
    bright paint the real things come in (white `#f3e9d6`, Muskoka red
    `#c8433a`, canvas `#e8b23a`), because they are things a shot hits.
    Slingshot wood is `#6b4423`. The shooter is `primary` orange.
-   **The city is drawn once.** The far skyline (downtown's slabs, the stepped
    block of City Hall, a spire), the twin waterfront condos and the Spirit
    Catcher are the same `@wingnight/scenery` components SCHLONIC stands; each
    takes a palette, so the morning paints them in haze and the dusk paints
    them in silhouette. Downtown sits on the far horizon at the west end, half
    off the frame the way a skyline is. The condos really stand over the beach
    and the marina, so they are on the water's edge in front of downtown,
    drawn over the far treeline at skyline scale (`WaterfrontCondos` at 0.4):
    between downtown's tall slab and City Hall, the right tower stopping short
    of where the shot hangs on the band, and the gap between the towers
    falling where no window behind shows through, so the pair reads as a pair.
    They are backdrop like the rest — nothing on the rack's side of the post,
    nothing a shot can touch. The Spirit Catcher stands on the beach BEHIND the
    rack: a giant steel bird overlooking a rack of hens is the joke, and the
    city built its half of it first. Everything stays hazed, flat and quiet so
    a bird on a shelf still wins the eye, and every landmark is a solid sweep —
    anything finer reads as a TV aerial at TV distance. There is no second
    Spirit Catcher, and no marina: its masts stood exactly where the shooter
    and the bench are drawn, and read as wires through them.
-   **The backdrop bleeds; the world does not.** The lane is a 160×90 world
    letterboxed into whatever frame it gets, and the sky, the bay and the sand
    are painted 400 units past it on every side (`BACKDROP_BLEED`) outside the
    world clip, so a frame that is not 16:9 meets its edges with scene and
    never a seam. Everything that moves stays inside the clip.
-   **Weight and flight are drawn, not just simulated.** Every standing bird
    and every built tower casts a pool of shade on what it stands on
    (`GroundShadow`, the post's dark at 0.3) — a depth cue with no body, so
    a bird on a shelf reads as ON it. While a shot replays, the head leaves a
    fading ghost trail of its last eight frames (`JOUST_TRAIL_FRAMES`), so
    the room can read the arc of a flight that crossed the lane in under a
    second; it collapses to nothing once the shooter stops. While the band is
    being drawn, a dashed ring at the pull radius shows the room how much of
    the band is in hand — the ring is full power.
-   **The shot is the cast's schlong.** The thing on the band is drawn by
    `@wingnight/cast`'s `resolveSchlongPaths` along its own physics bodies —
    the five shaft links and the head are the spine, so every flop the
    integrator gives it is in the outline, and the glans is a cap of the
    head body's own radius, so what the room sees hit is the circle the
    integrator hit. A soft outline with a flared glans and a rim at the neck,
    a gloss up the lit side and a spot on the head, two balls off the tail,
    and a cartoon face in screen space whose pupils look where it is going
    (down the lane while it waits). It keeps `primary` orange: it is the
    team's shot, and nothing else on the beach is orange. The replay draws
    between the track's 24 Hz keyframes (`useShotReplay` is fractional), so
    the flight moves on every screen frame rather than every third one.
-   **The shot is a KIND, and the kind is a silhouette first.** A pack may
    author a loadout (`shooters` in `joust.json`): each kind carries its own
    physics profile and its own three inks, and both surfaces draw it from
    those — the Shooter's radii and link spacing are the integrator's, so a
    Log is visibly longer and fatter on the band before it has flown, and a
    Pencil is a thin quick line. Colour is second: kind inks are drawing
    content, exempt from the two-accent budget like the sand and the cacti,
    and a pack keeps them off the eight team colours because the hens in the
    lane wear those. The sample ships the Standard in `primary` orange (its
    old colour), a bark-brown Log, a violet Pencil and a rubber-red Bouncer.
    The tablet's picker (`HostJoustSurface/Loadout`) rides in the arena's sky
    at top-right the way the lane plate rides top-left — a row of the kinds
    drawn by `resolveSchlongPaths` at one shared scale, the loaded one ringed
    in `gold`, spent ones dimmed and dead — and only its buttons take the
    pointer, so a pull that starts beside it still pulls. It is hidden when
    the pack carries one kind. The TV names the loaded kind on its status line
    ("Rob is up with The Log"), replays a track as the kind that flew it, and
    draws the ghost in that kind's light ink.
-   **The lane is the room.** Every player who is not shooting stands in it
    as the very same cast bird the setup lobby wanders (§2.8) — their own
    generated head and all — and the shooting team stands behind the
    slingshot. Birds wear their own team's colour here, not a scene hex, so
    the lane reads as the other teams at a glance and the turn marker needs
    no caption. A bird felled on an earlier shot lies on its own spot at
    half opacity, still in its colours: the damage is countable at TV
    distance without reading a number.
-   **The lane is built, not lined up.** Players stand on scaffolding —
    slabs on legs — at different heights, so a flat shot ploughs the sand
    and only an arc reaches a shelf. The timber is drawn from the same
    boxes the integrator collides against: what looks like a leg IS a leg,
    and a shot that clips one stops there. What the timber is DRESSED as is
    its height (`PerchSkin`): a shelf under a points tier of rise is a dock
    on dark pilings at the water's edge, decking and cleats on top
    (`#8a6a45` / `#4f3a22`); one over it is a lifeguard tower, white timber
    (`#efe6d3`) with a low red rail (`#c8433a`) along the platform. The skin
    repaints the same legs and plank and hangs its trim off the plank's
    current ends, so it folds with the frame; the strain overlay, the
    target ring, the grit, the points tag and the rubble are untouched.
    A perch may instead NAME its landmark (`kind`: `dock`, `lifeguard-tower`,
    `queens-balcony`, `souldiers-roof`, `condo-balcony`), the way Dunlop Dash
    stands the real buildings in its course: a landmark kind hangs that
    building's façade between the shelf's own legs, behind the timber, in a
    frame built from the legs' live feet and tops — the Queen's buff brick
    and green QUEENS fascia under a white balcony rail with its small red
    flags, Souldiers' red brick, green sign band, lit window and door under
    a dark parapet, a condo's cream wall and blue-glass balcony stacks under
    a slab with a thin glass rail — so when a shot folds the tower the whole
    building shears over with it. The paints are the morning's brick, buff
    and cream darkened by the dusk (`queensBuff`, `souldiersBrick`,
    `condoCream` and kin in `palette.ts`), the windows holding downtown's
    `glass` glow, and all of it kept lower-contrast than the team colours
    so the bird on the balcony still wins the eye. Lettering only appears on
    a façade at least 30 units wide, and only on the wall under the plank,
    never where a bird stands.
    The sample lanes stand three such towers a lane, 23.7 to 37.4 units
    wide and no two lanes to the same plan, stepping up away from the
    slingshot, with a short group of players on the
    sand between each tower's own legs (in a landmark's doorway, where there
    is a façade), and one piece of beach or street furniture in front of the
    first leg. A `dock` named at tower height is drawn as a pier on tall
    pilings, and its plank carries the points tag like any other shelf.
-   **Whoever is shooting walks up, and walks off.** The bench stands in
    turn order, not roster order (`resolveBenchOrder`): whoever shoots next
    is nearest the post, then the one after, and when the next shot opens the
    shooter walks off to the far end of the line and turns their back on the
    lane while everybody else steps up a spot — so the room sees the turn go
    round the table without a caption. The line has one spot per teammate and
    fills from the far end in the order they finished, so a player who has
    walked off never moves again and the one gap is always the spot the
    shooter stepped up from. The line stands two ranks deep: seventeen
    units of sand behind the post is room for three birds shoulder to
    shoulder, and a five-player team in one rank was a pile of heads nobody
    could read a turn order off. Every second spot steps back a rank — a
    little up the beach, a little smaller, a little dimmer, drawn behind the
    rank in front (`data-joust-bench-rank`). The walk is the client's own beat
    (`useBenchWalk`, about 14 world units a second on `requestAnimationFrame`,
    the FAPPY handoff pattern): a walking bird wears the cast's `walk` pose
    and faces where it is going, a parked one wears `still` — not `idle`,
    because the bench is scenery and §8's ambient-loop rule applies to it —
    and each is wrapped in its own groove (`resolveCharacterGrooveClassName`)
    so a line stepping up together does not march. `prefers-reduced-motion`
    teleports, as the replay skips the flight. Nothing about a spot crosses
    the wire. While the band is drawn the shooter at the post reaches for it:
    the figure is drawn wingless and its wing goes on a layer of its own
    (`ArenaHen`'s `wingAimAt`, the FAPPY wing convention), turned about the
    shoulder toward the shooter's tail, and the whole bird leans back with
    the pull, up to fifteen degrees at full draw. Through the replay the
    shooter stays at the post watching. Both surfaces still name them, so the
    room knows it is their go without being told twice.
-   `<CharacterFigure>` is the cast drawing as a bare `<g>`, which is what
    lets the lane place it under its own transform. JOUST scales it by
    `CHARACTER_STAND_HEIGHT` so the bird and the physics pin are one
    creature, and stands it up from the pin's two body centres — the lean
    is the rotation, so nothing in the scene needs an angle.
-   `gold` is the marquee/framing accent (marquee border, pending points,
    the impact burst, the result plaque) — a scoped exception to the §0.1
    "winner moments only" rule, like DRAWING's §2.5.
-   **The beach stops at the arena's edge.** `#3a200d`, `#1a0e05` and
    `#0a0604` are this lane's own frame and plaque, and they leaked: the
    result plaque, the hint card and the secondary buttons on this
    surface — and the running-totals card three other games copied
    verbatim — are chrome wearing a scene colour. Hoisting that card into
    `packages/surface` forced a value-for-value substitution to
    `border-ember/20` and `from-surface to-bg`, because a house-component
    path may carry no raw hex, and the substitution is the answer to the
    question it raised: the arcade games were not agreeing on a surface
    language, they were copying one game's skin. §2.5 carries the
    direction for the rest of it.
-   **Host layout is a `<TakeoverCanvas>`** (`docs/takeover-layout-api.md` §5):
    the lane is full bleed, filling the takeover's padding box edge to edge —
    1229x749 of the tablet's 1280x800, 89.9% against the 60% the 330px control
    deck left it. The deck is gone, and so is the mini-rail strip this surface
    used to draw: the shell's own rail arrives in the layout's `rail` slot and
    already says the round, the sauce and whose turn it is. Everything the deck
    held went to a slot the layout places, and JOUST hand-types none of them:
    -   `counter`, read-only in the chrome row: shot count, the turn's shot
        chips, how many are still standing, the team's pending points.
    -   `actions`, floating bottom-left: Next shot, then the skip and reset
        escape hatches, then the hint that used to sit on a row under the lane
        costing it height.
    -   `readout`, floating bottom-right above the corner dock: the result
        plaque and the running totals.
    -   The lane name and whose go it is are the scene's own identity rather
        than chrome, so they ride in the body as a plate over the sky, and take
        no pointer — every pixel of the frame under them fires the shot.
-   Display layout: marquee (team, the game's name, shot count, how many are
    still standing, pending), the lane with the arena's own name on the venue plaque in its
    top-left corner (§2.2D), a status line beneath. The result
    plaque drops over the top of the lane only once the replay has landed,
    and names who went over rather than scoring a zone.
-   The lane is an SVG with a fixed 160×90 viewBox and `xMidYMid meet`,
    so the letterboxed scene maps identically on tablet and TV and the
    tablet's pointer math is the inverse of the same fit.
-   The replay is the game, not ambient decoration: §8's infinite-animation
    rule does not bite. `prefers-reduced-motion` skips the flight and shows
    the landing frame.

## 2.9 FAPPY Minigame Surface Language ("The Downtown Corridor")

The FAPPY (Fappy Bird) surfaces fly the cast (§2.8) over downtown Barrie at
rooftop height, under JOUST's marquee chrome (§2.7) and, on the tablet, the same
full-bleed canvas:

-   **A golden August afternoon**, so the room knows the game before a word is
    read: not SCHLONIC's pale summer morning on Dunlop Street (§2.11), not JOUST's
    purple dusk on the beach (§2.7), but a deep blue sky going to honey at the
    horizon and a high sun on the right (`FappyScene/palette.ts`). The
    obstacle is the cast's schlong (§2.7, the same `resolveSchlongPaths`
    drawing JOUST fires) standing up from the street in bubblegum pink
    (`#f9a3bc`, outlined `#8e2a52`) — the one hue downtown that is neither
    its brick nor its sky, so a row of them reads from the sofa.
    Each frame the shaft is re-bent from its balls on the street up to a head
    whose top IS the sim's `champTop`: the tip sways on a slow wave and the
    middle of the shaft follows a beat behind, so it whips rather than tilts,
    and at full stretch of its bob the shaft thins a little. A gloss up the
    lit side, veins wandering up the shaft (the cast's own, §2.8), a rim at
    the neck, a face on the head whose pupils turn to watch the bird once it
    is close. **The row is a line-up, not a fence.** Each gate is dealt one
    of three kinds by the course seed, so every screen dresses it alike:
    the bubblegum one (the staple, half the deal), a big dark one
    (`#4b2a20`, a wider shaft and a bigger head, swinging slow and heavy)
    and a slim pale one (`#f4e3d3`, quick and twitchy). The head's top is
    the sim's `champTop` whatever the build, so a kind is a look and never
    an advantage; the drawn head stays inside the gate's column, which is
    the hitbox. **It jiggles.** Besides the idle sway, a champ whips in the
    wake of a bird that has just gone past — a damped ring in the ticks
    since the sim counted the gate, each kind at its own weight — and the
    balls squash and stretch with it and breathe a little on their own.
    **Some of them spit.** About two in five are spitters, on a beat of
    their own: over the last twenty-odd ticks of it the head hinges open at
    the rim, the eyes going back with it over a dark wet cavity — that is
    the tell — and on the beat an off-white glob leaves the neck, thrown up
    and towards the bird, and falls on its own gravity while the head snaps
    shut with a gulp down the shaft. A glob that lands is not a crash: it is
    spent, the bird is shoved down harder than an eagle shoves it, the scene
    kicks sideways, and goo rides the bird's face and drips off over the
    next second. The beat, the arc and the hit are the sim's, so the tablet,
    the server and the TV agree on every glob; only the open head and the
    goo are the renderer's. Over some gates a bald eagle
    (dark brown, white head and tail, `#f9a51a` beak and talons) hangs in
    the sky as the thing to duck under, its feathered wings beating on the
    shoulders (bump one and it tumbles off, gone for the leg). **Behind the
    corridor, the city** (`@wingnight/scenery`, in FAPPY's own palette):
    across Kempenfelt Bay the skyline — downtown's slabs, City Hall and its
    spire, the twin cream condos with blue down their corners — slides at a
    fifth of the scroll; in front of it Dunlop Street, its brick fronts with
    the Queen's Hotel among them (standing just past the start roof, so every
    leg opens on it), slides at nearly half; the bay shows down the side
    streets between them, and the sun and the water stand still. Both bands
    are hazed toward the horizon and kept to middling values, so every champ,
    eagle and glob is lighter or darker than anything behind it: the city is
    where you are, never what you look at. Each band is its own SVG, a tile
    drawn twice and slid by the scroll modulo the tile as a composited
    transform, so a leg of any length never runs off its end and the city is
    never repainted in flight. **The cliffs are rooftops**, on exactly the
    sim's geometry — straight faces at the start roof's end, at the landing
    x and at the plateau's end. Each leg takes off from a red-brick block on
    the left (a rooftop unit and a vent stack well behind the bird) and lands
    on a buff one on the right, where the next player's bird stands facing
    the flyer (a gold pennant on the last leg); pale concrete coping along
    each roofline is the roof, windows down each face make it a building, and
    a gold dashed strip along the landing roof says where to come down. Past
    the plateau a tall concrete office tower, ribbon glass and piers kept
    quiet behind the two birds, closes the sky. Under the floor line, a kerb
    and asphalt. Drawing content, exempt from the two-accent budget like the
    JOUST arena.
-   The bird is the leg's player's own cast hen — their costume head, their
    team's accent and apparel — so who is flying is visible from the sofa.
    A leg nobody is rostered for flies the drawn hen in the team colour.
    **The wing beats.** The hen is drawn without its wing (in the cast's
    `fly` pose, legs tucked; the waiter on the cliff stands in `idle`) and the
    cast's `<CharacterWing>` sits on a layer over it, turned about the shoulder
    each frame: one wingbeat per tap, read straight off the physics (a flap
    sets the velocity, so the ticks since the last tap are in it), a wing
    held out on a glide, folded on a perch.
-   The scene is a 16:9 box letterboxed with container units, world units
    mapped with one custom property, so tablet and TV draw the same world.
    The gate layer is an SVG in world units; the bird is an HTML box moved by
    a transform on its wrapper, so the costume head's halo filter is
    rasterised once and composited, never recomputed per frame — which is
    also why the wing is a separate layer and not a moving part of the hen.
-   The relay clock is the scoreboard: mono, tabular, `text` under par,
    `gold` past it, `heat` in the last fifteen seconds, in the display marquee
    and, on the tablet, as the last chip of the takeover's chrome row. It is
    FAPPY's own clock, not the shell's — this minigame's `timerKey` is null, so
    the layout's `clock` slot is empty and takes no width, and a relay clock is
    a count the host reads without acting on it, which is what `counter` is for.
-   **Two beats the sim never sees**, both short because the clock runs
    through them and both the same for every team. *The handoff* (1.4 s): the
    bird lands next to the one waiting, squashes and settles with a puff of
    dust, the waiter hops twice with its wing up (stepping towards the wall on
    the first hop if the landing came down close, so the two stand side by
    side and never one over the other — the plateau is 56 units wide and the
    waiter stands at 78% of it for the same reason), and a callout drops over
    the corridor — on the tablet "Hand it to *Caitlin*", on the TV *Caitlin*
    in serif italic with "You're up — grab the tablet" — while the status
    lines say the same. The tablet ignores taps for the whole beat, so the
    finger that just landed cannot launch the next player's bird. Then the
    corridor wipes: the next leg slides in from the right. *A crash* (0.55 s):
    the bird goes over where it hit, sinks a little, a puff of dust and a
    sideways kick on the scene that dies out; taps are ignored so a player
    mashing through sees that they crashed. The TV replays a few ticks behind
    the tablet, so it holds a finished leg a little longer than the tablet
    does and finishes the flight it has before it switches: the room always
    sees the landing and the crash, never a cut to the next start.
-   **Host layout is a `<TakeoverCanvas>`** (`docs/takeover-layout-api.md` §5),
    the same one JOUST takes in §2.7: the corridor is full bleed and is still
    the whole flap surface (no scroll, no zoom), filling the takeover's padding
    box edge to edge — 1229x749 of the tablet's 1280x800, 89.9% against the 59%
    the 330px control deck left it, and the 16:9 scene inside it goes from
    887x499 to 1225x689. The deck is gone, and so is the mini-rail strip this
    surface used to draw: the shell's own rail arrives in the layout's `rail`
    slot and already says the round, the sauce and whose turn it is. Everything
    the deck held went to a slot the layout places, and FAPPY hand-types none
    of them:
    -   `counter`, read-only in the chrome row: the leg count, who is flying,
        the leg chips (which now carry the crash count the deck's card used to
        repeat in words), the gates cleared, and the relay clock last.
    -   `actions`, floating bottom-left: the skip and reset escape hatches,
        then the hint that used to sit on a row under the corridor costing it
        28px of height.
    -   `readout`, floating bottom-right above the corner dock: the finish card
        and the running totals with the par line under them.
    -   Who is flying stays a chip rather than becoming a plate over the scene
        the way JOUST's lane name does: the bird is pinned at 20% of the
        scene's width, and a plate on the top-left sky would sit in its flight
        path.
-   Display: marquee (team, "Fappy Bird", leg, gates, clock), the corridor, a
    status line; the plaque drops once the relay is through or the limit has
    caught the team.
-   The flight is the game: §8's infinite-animation rule does not bite.
    `prefers-reduced-motion` on the display shows the landing frame only.

## 2.10 RECREATE Minigame Surface Language ("Forgery Studio")

The RECREATE surfaces are a gallery back room: the TV hangs a doctored party
photo (the target), the team on the tablet writes the prompt they think made
it, and the forger — the image model — paints their version next to it.

-   The picture is never the referee. Points come from the host ticking the
    target's secret ingredients against the prompt as read aloud, so the
    surfaces keep the pictures and the appraisal visually separate: matte
    frames up top, the grading bench underneath (TV) or beside them (tablet).
-   Frames are matte and dark (`surface` border and mat, on a `surfaceAlt`
    wall) — the art is the party's own photos, so the frame stays out of
    their way. A photo that does not fill its frame is matted, not
    letterboxed. The forgery's frame holds a pulsing "Painting…" while the
    model works and a plain-words reason when it bails; the frame is never
    empty and never spins forever.
-   `primary` is the studio's accent (title, the one button to press, the
    points seal); `success` is the tick, and functional only. That is the
    two-accent budget; no gold, heat or team tokens inside these surfaces.
-   Secrets stage in, never out: while the team writes, the TV shows only the
    target and "ingredients sealed"; the prompt and one chip per ingredient
    appear the moment it is sent, each named only as the host ticks it (an
    unticked chip is a dashed `?` until the lock, because the team can still
    be sent back to rewrite); the authored prompt only once the score is
    locked. In PASS_AND_PLAY the tablet is in the team's hands, so the
    checklist is absent from the host view too until the prompt is in.
-   **Host layout is a `<TakeoverStage>` with no deck**
    (`docs/takeover-layout-api.md` §3, §4): the body is a photograph beside
    either the prompt the team is typing or the prompt the host reads aloud
    while ticking ingredients, so there is no corner a floating chip could take
    that is not a word or a tap target — and the grading bench is the wider of
    the two columns, not a sidebar, so the 330px deck §3 pencilled in could
    never have held it. Gone with the layout: the studio-title header strip and
    its `pr-[clamp(9rem,15vw,12rem)]` reserve for a clock RECREATE has never
    had, the team line the shell's mini-rail already says, this surface's own
    `p-5` inside the shell's gutter, and the `w-[calc(100%-4.5rem)]` T1.8
    hand-typed onto "Next target". The body is 1229x622 of the tablet's
    1280x800 — 74.7% against the 33% the old content-height stack painted, the
    worst share of the nine.
    -   `counter`, read-only in the rail row: "Target n of m", the one thing
        worth keeping off the header strip. It was the only turn counter in the
        nine sitting top-right by hand; now it is top-right because that is
        where the slot is.
    -   The body, on all three beats: pictures left, bench right, 2fr/3fr.
        Writing — the target (and the original, if the pack carries one) |
        the composer, a textarea that takes the column's height. Judging — the
        target and the forgery | the bench: their prompt in a quote block,
        ingredient toggles at ≥56px, the running tally. Scored — the same two
        pictures, now full size | the points seal and the real prompt, centred
        in the column that used to stand empty.
    -   `actions`, the foot row: one beat-ender per beat, always in the same
        place. "Send to the forger" while they write, "Lock in the score" with
        "let them rewrite" as the redo hatch beside it while the host grades,
        "Next target" — or the turn-complete note — once it is scored. RECREATE
        is the only game with three primaries, and they are three beats of one
        turn rather than three buttons at once. The row's dock gutter is the
        layout's.
-   Display: masthead, two frames (target | original while writing, target |
    forgery after), the appraisal under a hairline: title, their prompt in
    italics, sealed `?` chips that turn into named `success` chips as the
    host ticks, the misses unsealed with the points seal and the real prompt
    on lock.
-   **RECREATE wears the shared neon marquee since 2026-09-23** (§2.2D), with
    its name ("Forgery Studio", the game's `displayName`) as the kicker and the appraisal office's subtitle in the
    readout slot; the masthead below is what it hung before. It was the one
    display without a bulb marquee, and that was the
    gallery reading rather than an omission: the other eight wear a game-show
    frame, and a back room hangs a masthead. The clock slot sits at the end of
    that masthead and draws nothing — `timerKey: null` — so the rule runs the
    full width of the wall. It used to stop 18rem short of it, holding space
    for a chip this game has never had.

## 2.11 SCHLONIC Minigame Surface Language ("Dunlop Street Zone")

The SCHLONIC surfaces are the one place in the night that is supposed to look
like a 16-bit platformer, and they look like nothing else in the show on
purpose: a bright summer morning on Dunlop Street, downtown Barrie, with the
bay at the bottom of the hill, so the room knows which game it is watching
from the sofa before a word is read — and, because everyone on that sofa is
from Barrie, knows which street it is watching.

-   **The hen is the hero, and the street is Barrie's.** The runner is the
    player's own bird (§2.8) — team colour, their generated head, their team's
    apparel, the same character that parades in the lobby and flies FAPPY's
    corridor. Everything standing in its way is Dunlop Street as it is on a
    Saturday: the crowd to be jumped and the furniture to be landed on
    (below). The schlongs were the first furnishing (2026-09-19 to 09-28) and
    were retired on 2026-09-29: the room never learned that "pink with a face"
    meant "land on it", and a joke the sofa has to be taught is not a joke.
    FAPPY keeps its schlongs.
-   **One street, one leg each.** The course is one street of `runsPerTurn`
    legs laid end to end from the one seed, and each rider takes a leg of it:
    Souldiers' door is the first leg's start line, the Queen's patio the last
    leg's post, and a middle leg's post is the next rider's line on the same
    sidewalk. The strip over the TV's arena draws the whole street with a tick
    at every handoff. The ghost on any leg is the OTHER team's rider on that
    stretch — the turn to beat is a finished turn's whole set of leg logs,
    carried through round memory and never updated mid-turn — so nobody ever
    races a teammate who ran a different piece of the same street.
-   **The zone is the city's own main street.** The runner skates Dunlop
    Street's near sidewalk, east into the morning sun, from the door of
    Souldiers Skate Shop to the Queen's Hotel patio, and the backdrop is five
    banks scrolling at their own share of the zone: clouds and gulls; Oro's
    treeline across the water; the bay at the bottom of the hill with
    downtown's slabs, City Hall, the spire and the twin condos at the foot of
    Bayfield standing on its near edge (cream towers with blue glass corners,
    one pair to every other cluster, because two pairs on one screen read as
    four); the fronts across the road — `Storefronts` in runs of two to four
    with a cross street between each, which is where the bay shows through,
    and Crossover's pole sign stood exactly once, ahead of the runner a
    little before the middle of the zone, so it is gone off the back of the
    picture before the Queen's comes up; and the road's yellow centre line.
    Under them the still bands: the water, downtown's slope down to it
    (`#a8c8b2`), the far sidewalk and the asphalt. Every bank is hazed, flat
    and quiet — the fronts' own brick is mixed toward the sky
    (`streetBrick` `#b88c83`, not the set pieces' `#a8523d`) and Crossover's
    only half as much, because its parody (HENS HENS HENS, FREE WINGS THURS)
    is the joke and has to read. It is a backdrop, and a pink one with a face
    still has to win the eye. Each bank is only as wide as the zone's own
    length needs (`bandWidth`), so a long zone never outruns its skyline and a
    short one does not pay for scenery it never reaches. The landmarks live
    in `@wingnight/scenery` as bare `<g>` components taking a palette, because
    JOUST and FAPPY stand the same city at dusk (§2.7, §2.9); this scene only
    says what colour the morning makes them.
-   **The start and the finish are buildings.** The two set pieces stand in
    the zone itself, not in a bank (`SchlonicScene/SetPieces`): they scroll
    with the ground, stand on it behind the sidewalk's lip and behind every
    piece of kit, and are the only buildings drawn near (Souldiers at 0.8, the
    Queen's at 0.9) and at full strength — which is how the room knows the
    start and the finish before the strip says so. Souldiers stands so its
    door (`resolveSouldiersDoorX`) is under the runner on the start line: the
    hen rolls out of the skate shop. The Queen's stands so the middle of its
    patio (`resolveQueensPatioX`) is the post, and the post is restyled for
    it (`GoalPost`): a chequered finish line painted across the sidewalk and a
    Sonic signpost — a chequered disc in the hotel's green rim — on a short
    post between the two patio umbrellas, sized to stand under the green
    fascia rather than up through the BAR lettered on it.
-   **The holes are the Dunlop Street dig.** Every pit is a road-construction
    trench: the dark shaft under it stays dark (the road behind used to show
    through the gap and a hole read as a grey pillar standing in the ground),
    every cut shows the ground's layers the way a real dig does, and an
    orange-and-white barrel stands on each lip — the near one with a flasher —
    with a sawhorse closing the sidewalk on the near side (`Ground/Roadworks`).
    It is dressing, not kit: it stands on solid ground either side, never over
    the gap (nothing across a trench may read as a bridge), behind the lip the
    runner rides, and the sawhorse stays away wherever kit stands, so the
    finale's springboard is never dressed over. Barrel orange (`#e8581c`) is a
    road-works orange, redder and deeper than a wing's sauce, and its white
    bands are what say "barrel" rather than "another wing".
-   **Failure is a punchline, not a verdict** (principles §8, §9). A run that
    ends badly plays the demand that beat it to its conclusion on the wall,
    inside the wipeout beat and before any card goes up
    (`SchlonicScene/punchlineTimeline`, painted by `usePunchline`). *Into the
    roadworks*: the hen and its board drop down the trench — the rider is
    clipped at the trench's lip, so it goes INTO the dig rather than in front
    of it — a cloud of dust boils up out of the trench's mouth with a spit of
    gravel (`SchlonicScene/Dust`), and the hen peeks back up over the near lip,
    head and chest out, shaking its head. Then a raccoon in an orange hard hat
    (`SchlonicScene/Raccoon`: grey fur, a pale snout, the black mask with a
    bright eye in it and a ringed tail, stood up on its back legs at about the
    hen's size) climbs out up the far wall hugging the handful to its chest —
    one to three wings drawn, by the size of what the trench took, read off
    the tick before the fall because the terminal frame holds none — hops onto
    the far lip, chitters at the hen, and runs off down the sidewalk out of
    the right of the picture. It lives in the dig; of course it does. The
    hard hat is a safety orange `#ff6f0f`, redder than a wing, so the haul
    still reads against it; its tail hangs down into the trench while it
    climbs, out of the hen's face. *Wiped out*: the empty-handed hit knocks
    the hen flat on its back, the board rolls on up the sidewalk without it,
    and the wings it dropped roll down to a goose (`ZoneProps/Crowd/Goose`)
    that waddles in from the edge of the picture ahead of the hen, gulps once
    per wing into its bill and swells at the burp. The crowd that did the
    hitting stays where it is. Each surface paints the joke through its own camera; the TV sounds
    it from the SCHLONIC board (`thud`, `chitter`, one `chomp` per wing,
    `burp`) as its beat reaches each moment. The TV's card waits
    `PUNCHLINE_MS` into the hold, and the handoff ding waits with it, so the
    room laughs before it reads; the wipeout beat is the joke plus the card's
    old reading time (`WIPEOUT_BEAT_MS`), which is why it outlasts the post.
    The tablet's "Hand it to" callout is not held: the holder has a tablet to
    pass. The plaque says "Into the roadworks!" for a fall and "Wiped out!"
    for a wipeout — the picture does the joke. Wipeouts are rare in practice:
    the floor wing lines mean a runner is almost never hit empty-handed.
-   Scene materials are their own (`packages/minigames/schlonic/.../palette.ts`):
    a sky that runs `#0b6fd4` to `#cfeaf7`, the bay `#2f8fc4` between a deep
    `#2b6ea6` and a shallow `#63b8de`, asphalt `#5b6068` under a `#f2c94c`
    centre line, and the ground itself a concrete sidewalk `#cdc8bd` in 8-unit
    slabs (joints `#9c968a`, square to the screen like the checker, so a slope
    reads as a ramp of slabs) with a sunlit lip `#efebe2` along its top, over
    a band of red-brick pavers, over the subgrade `#5a3126`. The pavers are
    Green Hill's checkerboard kept on purpose — it is what makes the ground
    read 16-bit before anything moves, and the brick is what makes it read as
    downtown: a band (`CHECKER_DEPTH`) of 5-unit squares in `#b9523b` and
    `#8e3a2a` with `#5c2518` mortar between them and round the band's edge,
    square to the screen on a slope the way the original's are, its rows laid
    from the band's top edge so the flat shows two whole rows.
    Wings are `#f5902b` on a `#fff1d6` bone.
    Drawing content, not UI
    chrome — exempt from the two-accent budget the way the JOUST arena and the
    drawing inks are. On the tablet the letterbox bars around the 16:9 world
    are near-black (`#0d1f14`): they are outside the world, and painting them
    sky-blue made the street read as floating. The wall has no bars at all — its
    camera fills the arena (below).
-   **One question, told apart at speed: is it flat on top?** Everything on
    the sidewalk is one of two things, and the room tells them apart the way
    anyone who has watched a skate video does. *Flat on top* is furniture, and
    you land on it and grind: the handrail (`ZoneProps/Rail`, 16.5 up, the
    hard one), a park bench (9 up, slats on iron ends, no backrest — a back
    would stand up over the line the board rides), a concrete planter ledge
    (6 up, the hedge showing BEHIND the lip, lower than it) and a parked
    sedan's roof (13.5 up, silver so it is not the rail's steel). Every one is
    a one-way ledge to the sim (`SCHLONIC_RIDE_ONS`); the drawing is what
    tells the room how high the landing is. *Not flat* is the crowd, and you
    jump it — it hurts however you arrive, from above included: a dome tent
    (red, bluer and deeper than a wing's sauce, with a tarp and a pylon), a
    sleeper in a grey hoodie on the pavers, the crust punk slouched against
    the wall with a tallboy, the roadie wheeling a bass cab, the show-goer
    weaving out of the Queen's with a can, and the goose. The people are
    birds — the cast's own figure, a crow in black or a pigeon in grey
    (`Crowd/CrowdBird`) — because everything in the game is the cast and a
    human stood next to a chicken on a skateboard would be the odd one out.
    Three of them move: a triangle-wave sway across their spot on the tick
    (`resolveSchlonicHazardX`, `SCHLONIC_HAZARDS`), slow for the cab, fast
    for the goose, widest for the drunk, which is where the timing lives now
    that nothing is stomped. The kicker ramp (`ZoneProps/Kicker`, plywood on a
    timber frame) is the third thing and asks nothing: roll into it and it
    throws you at the high line. The strip marks the crowd as a dark dot and
    the kicker as a wedge; it does not say who, only where.
-   **The collectible is the one thing out there that is not street.** It is
    a sauced party wing — a fat orange lobe on a pale bone, the night's own
    name picked up off the floor by a chicken, and nobody asks where they came
    from. That it shares no outline with the furniture or the crowd is the
    point and not a detail: "grab this" separates from "land on that" and
    "jump that" by being a different shape entirely. Every wing in a zone is drawn identically — a collectible line
    reads as a line because the eye stops resolving it after the first one —
    and the drawing is sized off the sim's own `wingRadius`, so what the room
    reaches for is the hitbox rather than a guess at it.
-   **The hen is on a skateboard.** The runner is the cast figure in its
    `ride` pose (§2.8) — both feet flat on one line, knees bent, wings out for
    balance — standing on a board drawn in the figure's own units
    (`SchlonicScene/Skateboard`), so the deck's top is the stance's `deckY` and
    a truck sits under each foot (`backFootX`/`frontFootX`). The board is a
    deck with a kicktail and a nose turned up past the feet (the upturned ends
    are what make a plank read as a skateboard from the sofa), black grip
    `#26272b` over a maple edge `#e3b774`, pale trucks, cream wheels, all edged
    near-black `#1c1714` so it holds on the pale sidewalk; its underside is the
    team's own colour with a white flash, and only the kickflip shows it. The
    board lifts the hen off the ground by its own depth, so the wheels, not
    the soles, are on the sidewalk. On the ground the rider rolls, leaning
    with the slope (`resolveRunnerSlope`), with a small knock every time the
    wheels cross one of the sidewalk's slab joints — a board rolls, it does
    not bob. The hen and the board are two groups (`SchlonicScene/Rider`),
    because in a bail one leaves the other behind; the ghost is the same
    `Rider` at half strength, placed by the same rule
    (`riderPlacement/resolveRiderPlacement`), so it ollies, grinds and bails
    exactly as its run did.
-   **The press forgives, and the air has one verb.** A press within six
    ticks of the feet leaving a surface — off a rail's end, over a trench's
    lip — still jumps (the coyote window, `coyoteTicks`), and a press within
    eight ticks of the feet coming down fires the tick after they do (the jump
    buffer, `jumpBufferTicks`): a tap a hair early or late is not a tap
    wasted, which is the difference between a runner that feels fair and one
    that feels like it cheats. The arc itself is heavier coming down than
    going up (`fallGravityShare` 1.6): the same height, less hang, a landing
    that lands. A tap tops out about 17 up (the handrail's landing) and a full
    hold about 30 (the high line's), far enough apart to be a choice. And a
    press in the air with real clearance under it slams the rider straight
    down (`slamVelocity`): stomp onto a bench or a car's roof, or drop short
    of a goose. Close to the surface the same press is a buffered jump, so a
    tap just before landing means "jump when I land" and never "drop". The
    wall sounds the slam as a falling whoosh and the landing as the ordinary
    clack.
-   **Airborne is a kickflip, and still the rule.** The moment the feet leave
    the ground the hen tucks a little over the board (`AIR_TUCK`, never the old
    full ball), pitches nose up on the way up and nose down coming down, and
    the board flips once about its long axis under its feet, dropping a
    little clear of the soles at the top. The flip comes off the vertical
    speed, not a clock: a tap leaves the ground at the jump velocity and lands
    at its mirror, so one ollie is exactly one flip and the board is level on
    every landing; a springboard throws harder, so the board holds level until
    the climb slows to a jump's and flips over the top. A side view of a board
    turning over is drawn as the two things a side view can see — its edge,
    squashing as it turns, and its flat face opening up as the edge closes,
    the team-coloured underside first, then the grip. Anything airborne still
    pops a badnik it lands on. `resolveRunnerPose` is a pure function of the
    frame (the tuck is the only eased value), so the tablet and the TV flip
    the same board on the same tick with nothing synchronised.
-   **Rails are grinds.** A rail (`ZoneProps/Rail`) is a long straight
    galvanised handrail — pale steel `#aab5bf` with a sunlit top `#f4f8fb` and
    a near-black edge `#1f262c` — on three posts from the sidewalk up to the
    rail's top, its ends turned down past the level run the way a real
    handrail's are. The level top is exactly the line the sim catches a
    falling board on, and the tube hangs from it so its top edge is that line.
    No post stands at the far end: the thorn bed waits under it, and a post
    in the thorns would read as part of them. It is the only long straight
    line in the zone and the only grey kit, so it reads as metal to land on,
    never as one more pink thing to avoid. On it (`frame.grindingRail`) the
    rider drops onto its trucks — the hanger rides the bar with the wheels
    either side of it — tilts nose up about the back truck (a 5-0, the grind
    that reads side on), and sparks fly back off the back truck: short
    white-hot, yellow and orange streaks redrawn every frame from how far along
    the zone the rider is, so they flicker alike on both screens
    (`SchlonicScene/Sparks`). The runner group publishes
    `data-schlonic-grinding` beside `data-schlonic-grounded`, and
    `data-schlonic-board-roll` and `data-schlonic-bailing` with them.
-   **A hit is a bail.** For the sim's mercy window after a hit the board
    squirts out from under the hen and rolls ahead up the sidewalk, bouncing
    once and flipping as it goes, while the hen tumbles over once, tucked, and
    flashes; the board slows, the hen catches it up, and steps back on as the
    window closes. All of it is a picture of the frame's own `hits` and tick,
    so both screens bail together, and none of it changes the sim.
-   **Wings are the score and the health bar at the same time.** That is the
    whole design, so the tally is the one number both surfaces put in their
    chrome, in `gold`: the tablet's takeover `counter` and the TV's marquee.
    It is two figures, because the view only knows what a run *banked* once
    the server has refereed it: the big one is what the bird is holding right
    now, written straight into the chrome by the paint loop sixty times a
    second (`paintWingTally`), and the smaller pair beside it is what the team
    has banked against par. Before that split the chrome read `0 / 210` for
    the whole seventeen seconds that mattered. A hit flashes the bird for the
    sim's own mercy window and bursts a handful of wings out of it, tumbling
    as they go; the burst is decoration, and none of it can be caught back.
-   The zone is generated once per seed and scrolled with a transform, never
    rebuilt. Wings and popped badniks are hidden through refs as they are
    taken — a zone carries a couple of hundred of them and the loop runs at
    60fps — and nothing in the scene is React-driven per frame, which is what
    keeps a costume head's halo filter rasterised once.
-   The whole zone is the jump surface (no scroll, no zoom, no text selection):
    down jumps, and holding climbs higher. On the tablet it is the whole of
    it — there is no chrome drawn inside the zone at all, and how to jump is
    said once, in the hint on the line, rather than as a legend chip beside a
    hint that said the same thing.
-   The display runs a few ticks behind the tablet, so it holds a finished run
    a little longer than the tablet does and finishes the run it has before it
    switches: the room always sees the post or the hole, never a cut to the
    next start line.
-   **The wall sees further down the street than the tablet.** The scene draws
    the one world through a camera per surface (`SchlonicScene/camera`): the
    tablet keeps the sim's own 16:9 box with the runner 46 units in, and the TV
    fills its whole arena edge to edge with a camera widened to the arena's
    aspect, the runner pulled nearer the left edge, and a little more sky and
    ground than the box — about two and a quarter seconds of street ahead of
    the hen at top speed against the tablet's one and a half. That is the
    game's information asymmetry (`docs/minigame-design-principles.md` §3): a
    hazard is on the wall before it is on the tablet, so the couch is the
    runner's lookout and "JUMP!" is the whole team's job, not the holder's.
    The still bands (bay, hillside, far sidewalk, road) cover any camera; the scrolling banks
    are sized off the camera's width the same way they are off the zone's
    length, and the ground runs a camera past the post.
-   **The zone strip.** Between the marquee and the arena the wall hangs the
    zone as one line (`ZoneTrack`), in FAPPY's pace-track shape and at its
    size, so the two twitch games read as one picture: the run start to post,
    every hazard marked in the scene's own materials and the shape the zone
    tells it by (a crimson bar for a thorn bed, a pink dot for a badnik, the
    pad's red-on-white ring for a springboard), every grind rail a thin steel
    bar raised over the line for the rail's whole length (kit to aim for, so it
    stands off the line rather than sitting on it), every trench a gap in the
    line, the post a gold tick, this turn's finished runs pinned in the team's colour
    where they ended, and the live runner's own head riding the rail. Wings are
    not on it: it is a map of what can go wrong, not of what there is to
    collect. The static marks are laid out once per zone as custom properties
    written on mount; the live pin is one property the mirror's loop writes
    on the root beside the wing tally (`trackMarks/paintZoneTrack`), so nothing
    on the strip re-renders per frame.
-   **The ghost: the round's best run, raced live.** The cleared run that
    banked the most wings so far — any team's — crosses from turn to turn as
    the plugin's round memory (`selectRoundMemory` → `initialize({ roundMemory })`,
    `docs/minigame-authoring-guide.md` §3) and both surfaces replay its input
    log on the live run's own clock, tick for tick: the best run's own bird
    (`SchlonicScene/Ghost`), at half strength, behind the runner, its name over
    its head, wherever its replay has got to — ahead, behind, or off the
    picture; the same figure as a second pin on the strip, under the runner's;
    and its wings in both chromes as the number "to beat", dimmer than the
    team's gold because it is the target and not the score. The ghost is fixed
    when a run is taken up, so a run that sets the new best does not restart
    its own replay, and it is hidden on the line, where two hens on one spot
    are a smudge. This is what turns "how far does it get" into a race the
    room can watch: the round's leader is on the wall, not in a sum.
-   **Juice (§8 of the principles): the wall sounds, flinches and counts.**
    The TV has a soundboard (`audio/`, a table of voices for the house synth
    in `@wingnight/audio`): a ring-style chime per wing that climbs with the
    handful, the board's own voice — the tail's knock on an ollie, a duller
    clack of four wheels landing, a steel clank onto a rail, a bright scrape
    sounded every few units along it so the ticks run into one grind, and the
    rail ringing on as the board leaves it — a boing off a springboard, a pop
    for a badnik, a scatter for a hit, a whistle down a trench, three notes
    down for a wipeout, the punchlines' own thud, chitter, chomps and burp
    (above), an act-clear fanfare at the post, a tick per wing counted into
    the bank, and the handoff and finish stings the arcade games share. A
    bailing hen has no board under it, so it makes no board noises. The pack's
    recorded takes stand in for a cue's synthesis where they exist
    (`resolveSchlonicTakes` keeps only the takes of cues the board still has,
    so the bay's old `splash` and `squawk` takes are left undecoded). The mirror announces
    what changed between frames (`mirrorEvents`) and the surface's sound hook
    decides what that means; the tablet stays silent, the TV is the speaker.
    A hit stops BOTH loops' clocks for `HIT_PAUSE_MS` (the sim never knows —
    a tick is a tick) and jolts the scene's box opposite the impact
    (`SchlonicScene/shake`, Web Animations so two hits a second apart both
    flinch). At the post the in-hand figure counts down as the banked figure
    counts up, a tick each, over `BANK_COUNT_MS` inside the cleared beat, and
    up to a dozen wings fly off the bird into the banked figure over the stage
    (`WingFlight`, thrown by `flyWings`). All of it is best-effort: no audio
    context, no Web Animations, a headless run — silence and stillness, never
    an exception.
-   **Greed pays, and the finale is loud.** A wing on the high line — hung
    `highLineAbove` or more over the ground, where only speed, a held jump or a
    springboard reaches — is worth two (`SchlonicProp.worth`), drawn bigger by
    `highLineWingScale` and reached at that size, so what the room sees is what
    the bird hits. Par is set where the floor alone cannot make it (120 of the
    default zone's 165; a bot that hops every hazard on the floor and never
    takes a hit banks about 107, and the springboards hand it most of that),
    which is what turns the hill lines from decoration into the decision the
    game is built on. Every zone ends the same way: the chunk before the last is the finale
    (`world/index.ts`), a springboard, then a hole wider than a tap clears, then
    the post — with the biggest arc of the zone hung in the spring's flight at
    double worth and a low line under it for whoever jumps the hole off the
    lip. The wall plays a riser as the runner crosses into the last two chunks
    (`resolveSchlonicFinaleX`), so the last ten seconds are the loudest thing
    in the run rather than the coast they used to be.
-   **Host layout is a `<TakeoverCanvas>`** (`docs/takeover-layout-api.md` §5),
    the same one JOUST takes in §2.7 and FAPPY in §2.9: the zone is full bleed
    and is still the whole jump surface, filling the takeover's padding box edge
    to edge — 1229x749 of the tablet's 1280x800, 89.9% against the 59% the 330px
    control deck left it, and the 16:9 world inside it goes from 883x497 to
    1225x689. The deck is gone, and so is the mini-rail strip this surface used
    to draw: the shell's own rail arrives in the layout's `rail` slot and already
    says the round, the sauce and whose turn it is. Everything the deck held went
    to a slot the layout places, and SCHLONIC hand-types none of them — and
    the chrome is kept to what a run needs, because the bottom-right corner is
    where the ground band scrolls in and anything floating there hides the
    next hazard until it is under the hen:
    -   `counter`, read-only in the chrome row: one chip with the run count and
        who is running it, and the wing tally — still gold and mono, because it
        is the score and the health bar at once.
    -   `actions`, floating bottom-left: the skip and reset escape hatches and
        one hint, on the line only. A running bird's holder is not reading, and
        the handoff is announced by the callout over the zone, so neither beat
        gets a sentence here.
    -   `readout`, floating bottom-right above the corner dock: the run list
        while a run's ending is on screen, and the zone-clear card, the run
        list and the running totals once the team is through. Empty while a
        run is live.
    -   Who is running stays a chip rather than becoming a plate over the scene
        the way JOUST's lane name does, and for a sharper version of FAPPY's
        reason: the hen is pinned at 46 of the world's 160 units — 28.75%, 353px
        into a 1229px canvas — and a held jump is worth ~27 of the world's 90
        units while a springboard is worth ~81, so it crosses the top-left sky on
        any decent bounce.
-   Display: marquee (team, the game's name, and a meta cell holding the
    run, the wings in hand and the wings banked), the zone with "Dunlop Street Zone" on the
    venue plaque centred over its sky (§2.2D), a status line; one
    plaque over the beat — after the punchline, when the run went wrong — how the run ended and, under a rule, who takes the
    tablet next — and the points plaque once the team is through. One card,
    not an outcome plaque with a name card stacked over it and the status
    line saying the name a third time: the status line only says who just
    finished. A skipped run has no ending to announce, so its card is the next
    name alone, and it is never called a wipeout. **The meta cell is a row,
    not a reserve.** It used to carry 268.8px of `padding-right` against a
    clock this game never draws, which squeezed its readout onto three lines
    and made the marquee 145.1px tall; laid out rather than reserved it is
    87.5px, and the 57.6px went back to the zone on every turn. JOUST and
    FAPPY were paying the same on the same row.
-   The Spirit Catcher, the marina and Allandale Station left this zone when
    it moved uptown (2026-09-28); they still stand in `@wingnight/scenery`
    for JOUST's beach, and the bay and the gull left the fall's punchline for
    the trench and the raccoon.
-   The run is the game: §8's infinite-animation rule does not bite.
    `prefers-reduced-motion` on the display shows how the run ended, without
    the running.

## 2.12 TRIVIA Minigame Surface Language ("Question Card")

TRIVIA has no scene, no arena and no artwork: the whole surface is one question
set as large as a 1080p TV will carry, under the marquee the rest of the show
wears. Its language is what it refuses to draw.

-   **The question is the surface.** It is `clamp(2.8rem,6.5vw,8rem)`, black
    weight, balanced across at most 22ch, with a short `primary` rule under it
    and nothing else on the stage. At 1920 the 22ch cap is never the binding
    constraint — the line box is, so the question is width-bound rather than
    height-bound and re-centres into whatever height the marquee leaves instead
    of shrinking or truncating.
-   **It wears the shared neon marquee** (§2.2D; before 2026-09-23 the grand bulb
    marquee of §2.5, the one DRAWING built, as the rest of this bullet describes): the team
    on the left, "Trivia" as the show title in the centre, the turn's remaining
    questions on the right, and the dotted bulb ring inset inside the gold
    border. **Eight of the nine displays wear a marquee** — RECREATE is the
    ninth and hangs its own masthead instead (§2.10) — and this was the seventh
    to get one. It takes its four class strings (`marqueeTeamName`,
    `marqueeTitle`, `marqueeBulbs`, `marqueeMeta`) from `packages/surface`'s
    `styleTokens` rather than copying them, which is what stopped three earlier
    surfaces losing the ring. Only the container is still per-game, and §2.5
    records where its colour is going.
-   **The team is named once.** The surface used to caption the question with
    "On the clock: MOLTEN METAL" in small grey caps; the marquee's left cell is
    where the other displays say it, so the caption went with the marquee's
    arrival rather than living alongside it. A fact the room can read twice on
    one canvas is the duplication these migrations exist to remove.
-   **The budget is the clock.** TRIVIA is host-paced and dropped its unenforced
    timer (2026-09-20), so the TV has no clock to run down: the questions
    remaining in the marquee's right cell are the room's only sign of how much
    turn is left. At zero the cell changes words to "Turn complete" *and*
    changes colour to `primary`, because at TV distance a wording change alone
    is not an event. The last question stays on the wall under it — it is
    nobody's to answer, and clearing it would leave the room staring at nothing.
-   **A question with choices** (SPEC.md "Mini-Game Content") puts them under the question as
    a row of lettered glass tiles, unmarked, and the question steps down a size
    (`questionWithChoices`) so both fit a 1080p stage. The team calls its pick
    out loud; nothing on the TV marks the answer. The tablet's card lists the
    choices under the answer, the answer ticked (`ChoiceKey`), and the host
    rules with CORRECT or INCORRECT as on any question.
-   The TV's counter is not the tablet's. The host's counter is operational
    ("3 questions left" — what is still his to run); the TV's is the room's
    ("3 questions to go"). SCHLONIC splits the same counter the same way, and
    each surface's `copy.ts` owns its own words.
-   **Host layout is a `<TakeoverStage>` with no deck, and TRIVIA was the first
    of the nine to take it** — it is the game the anatomy was proved on, not a
    late adopter. Far from nothing changing on the tablet, this was the largest
    single gain of the project: the question card used to sit at its own
    content height in a centred column with 355px of dead air, the second-worst
    canvas share of the nine, and it now fills the body slot (`flex-[3]`
    question over `flex-[2]` answer) at roughly four-fifths of the tablet.
    -   `counter`, read-only in the rail row: the questions still to run. It
        disappears once the turn is spent, because the turn-complete panel
        already says so and "0 questions left" beside it says it twice.
    -   `clock`, forwarded and drawing nothing: TRIVIA is host-paced and
        `timerKey: null`, and an unfilled slot costs no width.
    -   The body: the question card, edge to edge.
    -   `actions`, the foot row: **CORRECT before INCORRECT**, and moving them
        out of the body is what fixed a live bug rather than a preference.
        INCORRECT was the last flow child of a body with no reserve, so with a
        question long enough to push the card down it landed under the corner
        dock's circle and the dock took the press. The layout gives this row the
        gutter as right padding, so the geometry cannot come back.
    -   Deleted with the migration: the team chip and the meta block the rail
        now says, and the `resolveActiveTeamName` copy every one of the nine
        carried.

## 2.13 SONG_GUESS Minigame Surface Language ("Lounge Set")

SONG_GUESS is the one game where the thing to attend to is not on the screen at
all — the TV is the speaker, and the room should be listening rather than
reading. Its surface is deliberately near-empty, and its job is to say who is up,
what they are listening to and where in the set they are, without ever drawing
the eye off the song.

-   **It wears the shared neon marquee** (§2.2D; before 2026-09-23 the grand bulb
    marquee of §2.5, as the rest of this bullet describes): the team on the left, "Who's
    That Song" as the show title in the centre, "Song 2 of 4" on the right, and
    the dotted bulb ring inset inside the gold border. Eighth and last of the
    eight TV surfaces that wear one; RECREATE is the ninth display and hangs a
    masthead instead (§2.10).
-   **It is the surface that never said whose turn it was.** Until the marquee
    landed, SONG_GUESS was the only one of the nine displays that never rendered
    `activeTeamName` — §2.3 asks both surfaces to carry the active team through
    `MINIGAME_PLAY`, and this one quietly did not. The marquee's left cell is the
    fix, and it stays up through the reveal and through the screen that closes
    the set, so the room always knows whose set just ended.
-   **The show's name was written and never shown.** "Who's That Song" existed
    in `copy.ts` and painted only on the intro screen. It is the marquee title
    now, and it is one string: the intro heading and the marquee read the same
    `title`, because it is one name — and since 2026-09-24 that string is the game's shared
    `displayName`, the one every other surface reads too.
-   **The counter was already the marquee, unframed.** "SONG 1 OF 3" rendered in
    `text-gold`, extrabold, at `tracking-[0.34em]` — the marquee title's exact
    tracking, weight and colour, floating above the prompt with no frame around
    it. It is the marquee's counter cell now rather than a second thing in the
    marquee's clothes, which also means the reveal and the set's last screen
    carry it for the first time.
-   **Scores never go on this surface.** The display view carries the turn's
    pending points and the TV shows none of them: "Scores go up at the end of
    the round" is the copy, the deck (§2.2C) is where a number belongs, and a
    `+N` on the wall mid-set would turn a listening game into a scoreboard.
-   The body under the marquee stays a single centred line — "🎵 Listen
    closely…", then "Lock in your answers", then the answer — in the serif
    italic that is this game's own voice, with a five-bar `primary` equalizer
    that animates only while the clip is actually playing. The equalizer is a
    motif, not analysis: the TV shows that something is playing, it does not
    read the waveform.
-   `gold` is the framing accent (marquee border, the counter, the revealed
    title) — the same scoped exception to §0.1 that DRAWING's §2.5 and JOUST's
    §2.7 take.
-   **Host layout is a `<TakeoverStage>` with no deck.** It migrated with the
    arcade games rather than with the panels, and it is the surface that showed
    the two choices are separate axes: it refused the Canvas *and* dropped its
    deck in the same change.
    -   **Canvas refused on the shape of the slots, not on size.** A Canvas has
        exactly two floating slots and both sit on the bottom edge, each bounded
        at `calc(100%-4.5rem)`. This turn needs nine tap targets — play/pause,
        replay, skip, reveal, title ✓✗, artist ✓✗, next — plus a totals panel,
        and there is nowhere on one edge to put them. §2.0B is also explicit
        that no bottom-right slot for a *control* exists at all.
    -   **The deck went because keeping it could not have won.** The old column
        was 330px against a 887px body that held about 190px of content — most
        of the "console" was black. And a deck-keeping Stage arrives at a
        *worse* share than the surface started with, because the shell's rail
        is 33px where the game's own strip was 20px. Dropping it took the body
        from 887x717 to 1229x592, roughly 62% of the tablet to 71%.
    -   `counter`, read-only in the rail row: the song counter, then the points
        banked this turn. `clock` is forwarded and draws nothing — SONG_GUESS is
        `timerKey: null` — which is what retired this file's hand-typed
        `pr-[clamp(9rem,15vw,12rem)]` reserve for a chip that never came.
    -   The body: the answer card, with `RunningTotals` beside it as an
        `<aside>`. It is read-only, so it is body content rather than chrome —
        the body is everything the host reads, and this pane is all that
        survives of the deck.
    -   `actions`, the foot row: the transport, the reveal, the two scoring
        pairs and next. `SongScoringDeck` is `SongScoringPad` now, because it is
        no longer in a deck.
    -   **The clip plays from the TV, and that is why the tablet could be
        rebuilt around it.** The single `<audio>` node lives on the display
        surface with its `src` absolute on the server origin; the host's
        transport only dispatches actions. No arrangement of host slots can
        restart a song.

## 2.14 BRAWL Minigame Surface Language ("Streets of Barrie")

The BRAWL (Streets of Barrie) surfaces are the one place in the night that is a
beat 'em up, and the only one that is after dark: the active team's cast (§2.8)
is on a Barrie street at night **all at once**, each hen steered from her own
player's phone, and the street belongs to the geese. The TV is the one picture
and the only speaker; a phone is a gamepad and draws no street.
Spec: `docs/minigames/brawl-crew-spec.md`.

-   **A street after dark, and it is Barrie's.** The fourth time of day the
    night draws — not Dunlop Dash's pale summer morning on Dunlop Street
    (§2.11), FAPPY's golden afternoon over the same rooftops (§2.9), or
    Slingshlong's purple dusk on the beach (§2.7), but the lamps lit. The course
    is three settings, one per block: **Dunlop Street** (Souldiers Skate Shop
    behind the start, a row of fronts across the far sidewalk with their panes
    lit warm from inside and their awnings kept red, the Queen's Hotel at the
    way out), then **the waterfront** (the twin condos, the bay with the lamps
    and the moon laid on it in short glints, a boardwalk rail), then
    **Centennial Beach**, which every block past the third repeats, ending at
    the Spirit Catcher. All of it is `@wingnight/scenery`, the same landmarks
    the other three games stand in the daylight, handed a night palette: the
    `--bn-*` custom properties on the scene's root (`CrewScene/palette.ts`,
    `CrewScene/styles.ts`), because the scenery takes its colours as
    presentation attributes and a class cannot reach one. The backdrop is hazed
    and kept to middling values the way §2.9's is, so every goose, gull and hen
    is lighter or darker than anything behind it: the city is where you are,
    never what you look at. Drawing content, exempt from the two-accent budget
    like the other arenas.
-   **The ground is a band, not a line.** The window is 192 × 108 world units
    and the walkable street is a band 32 deep along its bottom third: a figure
    at depth `z` stands with its feet at `70 + z`. On Dunlop the band is the
    road itself — the crew fights down the middle of the street, between the
    two kerbs, the yellow line down its middle; on the waterfront it is the
    boardwalk's planks, on the beach the sand. Figures are drawn **back of the
    band first**, hens and goons in one order (`CrewScene/drawOrder`), each on a
    shadow at its own foot — the only depth cue a flat brawler gets — and a
    figure is drawn over another only once it is clearly nearer the camera, so
    a goose lined up on its hen's own line never flickers past her. Nothing is
    scaled by depth: the sim's boxes are one size, and so are the drawings. A
    flier's shadow stays on its line whatever height it is at, because a gull
    nobody can place in depth is unfair.
-   **A hazard is the whole depth of the band.** A shove into one is decided
    left to right only, so each is drawn across the band from back to front:
    Dunlop's is the **Queen's patio** spilled into the road (a deck of boards,
    the iron railing along its back and a run of posts down each side), the
    waterfront's is a **gap in the boardwalk** with black water, a pale lip and
    a piling at each corner, the beach's is the **concrete walk to the plinth**,
    a slab with a lit lip and a dark front face. They are street: drawn under
    the fight, never in front of a figure. A dunked goon gets a ring of water
    or dust on its own line (`DunkSplash`), a dropped wing lies on the line it
    fell on, and the way out is a chalk line across the whole band with
    chevrons on three of its lines.
-   **Five hens in one colour are told apart by ring, name and head.** Every
    hen is her player's own cast hen — costume head, team colour, genre
    silhouette — stood in a **ring of her slot's colour** with her **name over
    her head** in the same colour, in the score face with a dark edge so it
    reads over lit panes and over water. The slot colours
    (`CREW_SLOT_COLOURS`) are the scene's only literals, and the same colour is
    the ring on the street, the ring round her chip in the sign, the dot beside
    her name on the ready plate and the strip across the top of her own phone.
    She **pecks** leaning into the strike from the press until the beak's box
    closes (the commit the room can see), **hurts** when a goon lands and
    flickers through her mercy window, lies **ko** on her back where she fell
    with "— DOWN" on her name, and a **revive ring** closes round her while a
    teammate stands over her; a hen whose pad went quiet **sits**, dimmed to
    40%, "· zzz". No new cast pose was needed.
-   **The goons are Barrie's own**, unchanged from the relay: the goose, the
    gull that cruises and dives, the raccoon that charges, the swan (white, a
    head taller, a two-part S of a neck; faced it stalks, and it hisses the
    moment its hen turns away), the helmet goose (its cage down over its bill;
    it flips the cage up to honk, and a peck off the cage bursts a gold clank)
    and the boss, a goose with twice the neck. A goon you put down falls with
    stars and is gone. Their palette is its own table of class names
    (`CrewScene/Goons/palette.ts`).
-   **The phone is a pad and nothing else** (`PadBrawlSurface`, `CrewPad`). One
    button while the block is on the line — **STEP OUT** — and then two thumbs:
    the left half is a floating eight-way stick (wherever the thumb lands is
    its centre), the right half pecks, on touch and while held. A strip of the
    player's slot colour across the top carries her hearts; a veil says
    **DOWN — shout for a teammate** while she is down. No scene, no sound: her
    eyes are on the TV.
-   **The telegraph is the thing the TV reads, and the asymmetry is
    attention.** A goon gets onto its hen's line from a standoff, stops, faces
    her and honks — a beat of half a second — and only then lunges along that
    line. Everyone is looking at the same wall now, so nothing is hidden by a
    camera; what the room has that a player has not is the whole picture. Five
    players each watch one bird in a dozen figures, and the goose winding up
    behind a hen is in plain sight of everyone except, usually, the one player
    it is for. A surface may never hide a telegraph behind chrome.
-   **Three endings the sim never sees**, all client-only, the same for every
    team, each played over the block's last frame on the screen's own clock
    (`CrewScene/beatTimeline`, `beats/`) and each ending on the hens, never a
    hard cut. *Block clear* (2 s): every hen still up walks over the chalk line
    and hops, one after another down the slots. *The bay* (2.4 s, the longest,
    because it is the joke): every hen is down, so two geese swoop in on each
    of them and carry the lot off the top of the frame, a beat apart, and
    Kempenfelt Bay splashes at the bottom of it for each one. *The bell*
    (1.6 s): the block's own clock ran out, a boxing bell swings over the
    street and the hens slump. All three fit inside the server's two-and-a-half
    second hold before a crew thumb may start the next block. *GO ▶* is not
    timed: a blinking arrow in screen space at the window's right edge whenever
    the camera is unlocked. The fight never pauses for a hit: the picture
    flinches instead (a heart lost is a small throw, a hen going down a big
    one), drawn over a sim that keeps going. An ending a screen never saw
    happen — a wall reloaded during the hold — is drawn already over.
-   **Three layers, because one of them moves.** The sky and the block's own
    street are each drawn once and then only ever slid by a CSS transform, a
    compositor move that paints nothing; the figures are the one layer that
    repaints. Nothing in the scene is React-driven per frame: it subscribes to
    the street (`useCrewFrame`) and writes each frame onto the DOM through refs
    (`CrewScene/scenePainter`), every hen's poses are mounted once and shown by
    `display`, and React renders the figure layer only when a goon's picture
    changes or two figures cross in depth. Chrome that sits over the street is
    a dark plate and **never a backdrop blur** — a blur over a picture that
    moves every frame is blurred again every frame, which is what made the
    lobby's parade stutter — and an entrance animation is filled backwards so
    it holds no effect over the street once it has played.
-   **Host layout is a `<TakeoverCanvas>`** (`docs/takeover-layout-api.md` §5).
    In a crew's fight the tablet is the host's **monitor**: the same street,
    the whole window (`contain`, with more street either side rather than
    bars), silent, and none of the wall's extras. When the block is the
    tablet's own — a turn locked to the tablet, nobody stepped out, the teaser
    — the two thumbs are laid over the street and this screen plays the one
    hen. `rail` and `clock` are the shell's and nothing in the game types a
    z-index, an `isolate` or a dock gutter.
    -   `counter`, read-only in the chrome row: "Block 1 of 3", the worth
        banked over the street's whole worth, who is out while a block is on
        the line, and the turn to beat.
    -   `actions`, bottom-left: **Start the fight** (or **Play it on this
        tablet** with nobody out), Skip block and Reset turn, then one line
        saying who the host is waiting on — empty while a block runs.
    -   `readout`, bottom-right above the dock, **only once the team is
        through**: the finish card, the turn's awards and `RunningTotals`.
-   **Display: the sign with the crew in it, the street, and four plates.**
    The marquee is the house neon sign (§2.2D) with the game's name as its
    kicker. Its readout carries the **crew strip** — a chip a hen: her head in
    a ring of her slot's colour, her name, her hearts in heat, and a gold star
    she keeps while the wave has not touched her (the clean-wave bonus is hers
    to lose); greyed with "Down!" when she is down, dimmed when she sat out,
    and a player who never stepped out has no chip — then "Block 1 of 3", the
    worth banked over the street's whole worth in gold, and the turn to beat.
    The strip is in the sign so it costs the street nothing. The street under
    it fills the arena (`cover`: a wide arena gives up sky from the top, never
    street from the bottom). Over its sky sits the **wave meter**: one pip per
    goon in the wave in hand, grouped by the edge it steps in from with ◀ and
    ▶ at the two ends, heavier for the raccoon, the swan and the helmet goose
    and heaviest for the boss, each waiting (a dashed ring), in (solid) or down
    (gold), and GO ▶ in the strip once the wave is clear. The kit is furnished
    for the crew that stepped out and the count is right there, so there is no
    hidden modifier; a crew of five's wave is seventeen pips and is drawn at
    two thirds. It folds away for an ending. The **ready plate** hangs in the
    same place while a block is on the line: "3 of 5 on the street", every
    player on the team by name beside a dot in her slot's colour or an empty
    ring, and who starts it — the room watches the team assemble. Each ending's
    **callout** hangs low over the pavement on a dark pool, in Playfair italic:
    *Block clear!* under the street's name, *Into the bay!* in heat, *Time!* —
    and under it where the street goes next and that the first thumb starts
    it. The finish is the house `<ResultPlaque>` (§2.2E), silent because the
    last beat has already rung, held back until that beat has played, with the
    **turn's awards** under its rule: *Most geese*, *Most revives*, *Most often
    carried*, each a head, a name in the show's voice and the number in gold.
    An award nobody scored on, or that the whole crew shares, is not given. A
    status line under the stage says who the room is waiting on, and through
    the fight it is the one verb line: "Left thumb walks · right thumb pecks ·
    stand over a fallen friend". There is no standings board on the wall
    mid-turn.
-   **Sound is the wall's.** Every cue is rung on the TV from the frame it is
    drawing (`useCrewSounds`, `audio/`): a peck and its landing, a clank off a
    helmet, a honk (lower and longer for the boss) or a swan's hiss as a goon
    starts its telegraph, a hit, a goon down, a dunk (a splash into the bay, a
    clatter over the railing), a wing eaten, **a hen going down** (a falling
    whistle and a thump — the one sound a teammate has to hear) and **a hen
    getting up** (four notes climbing), the clean-wave sting, GO, and each
    ending. A screen is handed the same event in dozens of frames, so an event
    is rung once (`crewEvents`). The tablet is silent beside a TV and sounds
    only when it is the whole game.

### 2.14A The finale: the back room at Crossover's

A turn's last block is one of two finales, dealt when the turn starts
(`docs/minigames/brawl-crew-spec.md` §5). The beach is the street above. The
other is **the back room at Crossover's**: somebody the pack names — the repo
calls him **the sleeper**, and never anything else — is asleep on the couch in
the back, his wallet is the clock, and the crew carries him out to a cab. A
pack that names nobody never draws this room. It is still a block of BRAWL:
the same band, the same two thumbs, the same three outcomes, and everything
above holds unless a line here says otherwise.

-   **The one interior in the night, and it is one building end to end.** The
    block is drawn once and slid like any street (`Backdrop/BackRoom`), and
    its walls stand on the block's own windows, so the crew walks the building
    in the order it is built: the **front lot** (dark red brick under a pale
    coping, an orange fascia over steel doors, the pole sign), the **floor**
    (violet tube lights across a black ceiling, the stage under a canopy of
    red and amber bulbs with two house hens dancing on it, then the pool room
    under a wall of TVs), the **back room** (a bead curtain, a pink neon that
    says "private", and the red couch), the **rear** (kegs, the rota, a steel
    door under a lit EXIT), the **patio** and the lot behind it, where the cab
    waits across the way-out line, facing the way it leaves. Indoors is still
    the night palette: every colour is a `--bn-*` property on the scene's
    root, and where the building sits between two house tokens it is mixed
    from them with `color-mix` (the tubes from blue and pink, the pool rails
    from lime and gold, the brick from red and hearth). No literal colour was
    added. The hazard is the **pool tables**, the whole depth of the band like
    every other.
-   **The sleeper is a hen, and he is the only thing in the room that is
    carried.** His own cast hen — his costume head and his team's colour when
    he is on tonight's roster, a bare hen under the pack's name when he is
    not — in the cast's `ko` pose, in the one depth-sorted layer with the
    fight, under his name and "· zzz". The **ring that closes round a downed
    hen closes round him** while a hen stands over him: the lift is the
    revive's picture, so it needs no teaching. Across a hen's back he is drawn
    from her paint, a step in front of her, so whatever moves her moves him.
    No chrome is ever laid over him: he is the objective.
-   **The house is told from the street by colour, and by nothing else.**
    Everyone who works there is a figure the night already has, with its
    palette swapped (`CrewScene/housePalette`), so no new silhouette has to be
    learnt mid-fight. The **two dancers** on him are the cast's hen in the
    house's pink, dancing the cast's own jig until he is lifted, then walking
    and pecking from the same slot; they carry no ring and no name, which is
    how they are told from the crew. The **staff** who come to put him back
    are the Barrie goose in a black coat with a red back. The **bouncer** is
    the boss in a black T-shirt, under the same red eye and gold chain, and a
    goose in the room's waves is floor staff: the street's goose in a **red
    bow tie**. The raccoon, the gull, the swan and the helmet goose come in as
    the street draws them.
-   **His wallet is the clock, and it is in the sign.** BRAWL has no engine
    timer, so the marquee's clock slot (§2.2D) is empty on the street; in the
    room it holds his wallet for the whole block, the ready beat included, so
    the room sees it full before it starts. **A note for each bill** — green
    while he has it, a dashed outline once it has gone — and what is left in
    dollars, in the score face in gold. The note that is next **burns down from its
    top edge** through its own song, so something on the clock is always
    moving; when the song ends it **lifts off the sign and drops away**
    (`bill-fly`), once. The **track under the sign** is lit by the same clock,
    in the house clock line's own look. Under the **last bill** the note, the
    dollars and the track go to `heat`, the track pulses and the dollars grow:
    the loudest thing on the wall in the last seconds. Nothing of it hangs
    over the street, and it is redrawn at most twice a second, never per
    frame. A phone shows none of it. The tablet reads the dollars out as one
    more `counter` in its rail, beside the worth, with no notes.
-   **The strip says who has him.** The carrier's chip is lit gold from behind
    and reads **"Has him"** where her name was — her head and her slot's ring
    still find her — so the room knows whose back to watch. Down and sat-out
    still win the chip.
-   **The ready plate names him.** At the room's door it gains one line — who
    is asleep in the back room, and to get him out before his wallet is
    empty — on a phones turn and a tablet's alike. It is the block's one new
    rule, read before the clock starts. Through the block the status line is
    the room's own: "Get him out the back before his money's gone · stand over
    him to lift him · a peck puts him down".
-   **Three endings of the room's own**, each 2.4 s, client-only and inside
    the server's hold like the street's, each called in Playfair italic over
    the floor. *He's in the cab!*, with what is still in his wallet: the crew
    walks on over the line, he is slid off his carrier's back into the back
    seat, and the cab pulls away up the lot with his name over its roof.
    *Wallet's empty!* — "Tucked back in, pockets inside out": the bell, and two
    of the staff hoist him from wherever he was and carry him back the way he
    came. *Out with the bins!* — "And he slept through the lot": the bay's
    punchline indoors, two of the staff to each downed hen, carried out toward
    the back door slot by slot while he lies where he was left. The staff in
    an ending are the bay's own two geese in the house's colours, and the cab
    is one group of the street's drawing, slid for a second and parked again.
-   **The turn's card is titled for the room** — *Got him out!* (*Got him out
    clean!* at full worth) or *He's still in there* — and two awards join the
    street's three under its rule: **The mule**, who carried him furthest
    toward the door, in metres, and **Butterfingers**, who dropped him most.
    Like the others, neither is given when nobody scored or the whole crew
    tied.
-   **Four sounds, all the wall's.** A **till** for each bill that leaves his
    wallet; a **snore** whenever he comes off a hen's back, by her own peck, a
    hit or the staff's tug; the **cab**'s door, two toots and its engine,
    timed to the picture, when he is out; and the **bins** — a scuffle, then
    lids and cans — for a wipe. The room's bell is the street's. They are
    synthesised like the rest of the board, and a recorded take in the pack
    replaces one the same way (`assets/sfx/brawl/till-1.mp3`).

## 2.15 MOUNT Minigame Surface Language ("Mount Your Hens")

The MOUNT (Mount Your Hens) surfaces are the night's one game about vertigo:
the cast (§2.8) climbs a single pile, a climb each, and every hen stays where
it stopped, so by the last team the thing on the wall is the whole room stuck
to itself. Spec: `docs/minigames/mount-your-hens-spec.md`.

-   **The waterfront at dusk, and it is Barrie's.** The fifth time of day the
    night draws, between JOUST's purple dusk and Streets of Barrie's lamps: the
    house dark running down into the hearth's warm glass and a last band of
    orange at the horizon (screen space, so the sky stays put while the camera
    climbs), the bay out to its far shore, the Spirit Catcher hazed on it from
    `@wingnight/scenery`, and the boardwalk the climb starts from. The plinth
    and the goose are drawn over the sim's own shapes, so every edge a beak can
    hook is where it looks. All of it on the house tokens through the `--mt-*`
    custom properties on the scene's root (`MountScene/palette.ts`); no hex.
    The backdrop stays dark and middling so every hen, in its team colour, is
    the brightest thing on it. Drawing content, exempt from the two-accent
    budget like the other arenas.
-   **Every hen is the player's own, as a ragdoll.** The climber and every hen
    on the pile are `CharacterRagdollFigure`, wearing the player's head, team
    colour and genre silhouette; the sim hands over nine particles and the
    client turns them into the cast's part transforms (`ragdollTransforms`,
    the only place angles are made). The goose is a prop, drawn in this
    package: grey-brown body, black neck with a warm rim so it holds against
    the dusk, white chinstrap, the house goose's orange bill. Stuck hens are
    memoised on the pile's key and never redraw during a climb.
-   **The line is the score colour.** The high line is dashed gold across the
    whole world at the pile's line, with the holder's name and its height in
    hens ("2.2 hens up") in the score face at the crown that set it — the
    goose's head until somebody beats it, so the head on the line is the
    holder's real one. Heights are said to people in hens, one decimal.
-   **The arena is the controller, and the limbs are the handles.** The whole
    body is the pointer area; a finger takes the nearest free limb tip within
    `touchRadius` (about 75 CSS px on the tablet), so the four rings at the
    tips — quiet while a limb hangs, orange while a finger holds it, gold
    dashes while it is let go and looking for a hold, green once it has one —
    are signs, never targets to find to the pixel. Two thumbs can hold two
    limbs. The close-up follows the torso and **freezes while any finger is
    down**, so a finger held still stays put in the world and a haul ends.
    A fall blinks the hen while it is set upright and drops every finger's
    hold. The boardwalk shows 26 units under the floor so a standing hen's feet
    clear the bottom-left buttons.
-   **Host layout is a `<TakeoverCanvas>`** (`docs/takeover-layout-api.md` §5),
    the climb full bleed. `rail` and `clock` are the shell's (`timerKey` is
    null, so `clock` takes no width), and nothing in the game types a z-index,
    an `isolate` or a dock gutter.
    -   `counter`, read-only: "Climb 1 of 3" and whose, the climb's clock (the
        score face, heat in its last ten seconds), and the line's holder and
        height in gold.
    -   `actions`, bottom-left: Skip climb and Reset turn, then the hint that
        says whose climb it is — empty while a climb runs. Skip is disabled
        through a beat.
    -   `readout`, bottom-right above the dock, only during a climb's ending or
        once the team is through: the finish card, the climb list (mounted, or
        how far of the way) and `RunningTotals`.
    -   When the line is above the close-up a gold pill on the top edge, under
        the chrome row, says how far: "▲ Line 1.1 hens up".
-   **Display: the sign over the whole pile.** The house neon sign (§2.2D),
    the game's name as kicker, carrying the climb and whose hands, the climb's
    clock (the house last-ten treatment: larger, in heat, and the `time`
    whistle at nought), the line's holder and height, and the points so far in
    gold. Under it the pile through the room's fit-all camera — the pile's
    bounds, the start stance, the climber and the line, margin 20, never
    shorter than 220 units — so the room sees the holds the climber cannot and
    calls them (spec §3). The climb is the tablet's log re-run twelve ticks
    behind (`useMountMirror`). Endings hang low over the boardwalk in Playfair
    italic: *Mounted!* in gold with the points in Barlow Condensed beside it,
    *Stuck!* with how far of the way, and *Hand it to Caitlin*; the finish is
    the house `<ResultPlaque>` ("2 of 3 mounted"), silent. No standings
    mid-turn.
-   **Three beats the sim never sees**, client-only. *The mount* (2 s): the
    line rides up to the crown and the climber's name lands on it, the sting.
    *Stuck* (1.6 s): the clock ran out and the hen stays exactly where it is,
    the whistle. *The fall* is the sim's own 0.75 s recovery: a thud, the
    picture flinches, the hen blinks at the start. Every beat ends on the pile.

## 2.16 BORDEN Minigame Surface Language ("Base Borden")

The BORDEN (Base Borden) surfaces are the teaser's run-and-gun: two hens of the
cast (§2.8) at a time run a stretch of an army base, spraying hot sauce from the
beak, and the base shoots back. It is played online on wingnight.tv, each player
on her own phone and every phone drawing the whole base; it is not in the night.
Spec: `docs/minigames/base-borden-spec.md`.

-   **A base at night, in three settings.** One per stretch: **the fences**
    (chain link and watchtowers), **the motor pool** (olive trucks), and **the
    parade square** (flagpoles and a stand), under a far skyline that moves at
    a third of the camera's speed, with the main gate at the stretch's end. One
    SVG, viewBox 160×90 (the sim's own units), `xMidYMax meet`, so the ground
    sits on the bottom of every screen. All of it on the house tokens through
    the `--bb-*` custom properties on the scene's root
    (`BordenScene/palette.ts`); no hex. Drawing content, exempt from the
    two-accent budget like the other arenas.
-   **Every hen is the player's own, and she never stops spraying.** Each hen is
    `CharacterFigure` with the player's head, team colour and genre silhouette,
    a ring in her slot colour and her name on a tag, posed off the frame
    (`henArt`: down is `ko`, a hit `hurt`, airborne `fly`, stick down `duck`,
    moving `walk`). The cast's sauce stream leaves her beak at the stick's
    angle, mild or hot, and a hen that cannot be hit flickers.
-   **Everything that shoots says so first.** Turrets and the tank flash a "!"
    and light the barrel before they fire, a turret's barrel follows the
    nearest hen, and every shot flies level, so the answer is always jump a low
    one or duck a high one. The motor-pool goose and the drill sergeant are
    Barrie's goose from Streets of Barrie (`GooseFigure`), the sergeant as its
    boss with a megaphone tipped to the level of the coming shout.
-   **The phone is the picture and the pad at once** (`CrewPhoneBordenSurface`),
    landscape. The base fills the screen, Streets of Barrie's `CrewPad` lies
    over it (a floating eight-way stick on the left half, jump on a press of the
    right half), and a corner tag carries her hearts and her hot bottle
    (`SPREAD`, `LONG`, `PUDDLE`). Veils say **DOWN** with *shout for your
    partner to stand over you*, and a player whose pair is not running is told
    which stretch is hers ("Your pair runs stretch 2. Watch this one.").
    Every phone is its own speaker on the house cues and buzzes on its own
    hen's hits where it can.
-   **Party surfaces, for the sandbox.** The tablet is a `TakeoverCanvas` over
    the base (Start, Skip stretch, Reset turn, the pad on the tablet's own
    stretch, *Out the main gate* at the end), and the TV is the house neon sign
    (§2.2D) over the base, so `/dev/minigame/borden` plays the game on one
    device.

## 2.8 Cast (shared character system)

Every rostered player has a little hen that recurs across the show.
The drawing lives in `@wingnight/cast` — its own package, so the
minigames can draw the cast too and there is exactly one hen in the repo —
and the look resolves from the player *name* (`resolvePlayerAppearance`), so
Brad is the same character every night regardless of roster order. The
candidates that lost to it are kept in `apps/client/public/mockups/cast/`,
and `mockups/cast/rig.html` is the shipped drawing taken apart: its parts,
pivots and every pose as a filmstrip.

The package also owns the other recurring character, the schlong that JOUST
fires, FAPPY stands in a row and SCHLONIC furnishes a hill with:
`resolveSchlongPaths` draws one along any spine (physics bodies, or a bend a
surface made) and `resolveSchlongFace` puts the face on it, so the three games
are one creature and none has a copy that can drift.

The package exports the bird two ways: `<Character>` for a page, which wraps
it in its own `<svg>`, and `<CharacterFigure>` for a surface that has an SVG
already and wants to place the bird in it (JOUST's lane, §2.7). It also owns
the `teamA`–`teamH` class table, so a team's bird, its standings dot and its
row edge all come off one table and can never drift onto different hues.

Which of the eight a team gets is the theme's call, not the cast's:
`resolveTeamThemeById` (docs/team-identity.md) weighs the genre kit, an
authored `color` and the cross-team collision pass, and every surface — TV and
host tablet alike — reads the resulting map. The cast keeps a bare id hash for
the one case with no seating list in reach, painting a bird
(`resolveCharacterFillClassName`); it is deliberately not exported otherwise,
because a surface that reached for it painted the host tablet in colours the
TV disagreed with.

-   **One colour per bird.** The whole silhouette (tail, body, wing, neck,
    head, comb) is the player's team accent (`teamA`–`teamH`, via
    `resolveCharacterFillClassName`, so it matches that team's standings dot);
    unassigned players are `mutedWarm`. Faces are two white eyes, the JOUST
    convention (§2.7); beak (two mandibles), wattle and legs are `primary`,
    outlined in `bg` so they hold on an orange team. The face, the beak and
    the wattle belong to the drawn head alone; a costume head wears none of
    them. A 2-unit `bg` stroke
    separates the silhouette from the flame glow. The one shade the bird gets
    is that same ink at a fifth (`fill-bg/20`) in a crescent along the belly,
    so the body reads as round and no second hue is spent; the far leg is the
    near one at 70%, so two legs read as one behind the other.
-   **It is a rig, not a picture.** The hen is six parts drawn back to
    front — tail, far leg, body, near leg, wing, head with its neck — and
    each is wrapped on its own pivot (`CHARACTER_PIVOTS`: tail root, hips,
    shoulder, neck base) so a pose is a rotation per part and never a redraw.
    The figure takes a `pose` (`CHARACTER_POSES`): `still` (the default, and
    what a surface that drives the parts itself asks for), `idle` (breathing,
    the tail with it, a double peck every four seconds), `walk` (legs ±30°
    about the hips half a stride apart, a bob on every footfall, the head
    nodding against it, the tail swaying, the wing tucking), `fly` (both
    legs tucked back, no loop), `dance` (the player's own move — bounce,
    headbang, flap or shuffle, seeded off the name like the body — as two
    states of its parts that a `data-beat` toggle on a `group/beat` ancestor
    transitions between, so it is on the room's beat and not on a clock) and
    `ride` (the skate stance SCHLONIC stands on its board, §2.11: both feet
    flat on one line fore and aft, the legs redrawn bent and everything above
    the knees sunk by the shape's own crouch, the wing held out and the head
    up; static, because a surface riding the bird along a zone moves the whole
    figure — `CHARACTER_RIDE_STANCE` says where the feet and the deck are, so a
    surface can lay a board exactly under them), and BRAWL's three (§2.14):
    `peck` (the head and neck thrust forward and down past the beak's own
    line, the wing swept back, the back leg driving — the commit a room sees
    before a goon does), `hurt` (the head thrown back, the wing flung up, the
    legs splayed fore and aft as the bird skids) and `ko` (flat on its back,
    the head along the street, the wing limp, the feet in the air). All three
    are static, like `fly` and `ride`: the sim says which one a frame is and
    the surface swaps the pose rather than waiting on a loop. They also use the
    **stance layer**: a `<g data-character-stance>` wrapped around the whole
    figure, turning it as one about its foot (`CHARACTER_STANCE_PIVOT`) — the
    peck leans into the strike, the hurt rocks back on its heels, the ko rolls
    over and is lifted so its back lies on the line its feet were on — which no
    part turning about its own pivot can say, because the parts are siblings
    and a leaning body would leave its head behind. A pose without a stance
    (`styles.stances`) is not wrapped at all, so every other pose draws the
    markup it always did.
    A dancing bird moves on TWO clocks: the beat, and a **jig** under it —
    quick feet at a tempo of its own, a hop, a tail or a wing going its own
    way (`danceJigs` next to the figure, `cast-jig-*` keyframes). Each part is
    wrapped twice for it, because one element carries one transform and the
    beat is already using the inner one. The beats are `cast-*` keyframes in the
    client's `index.css`; which part carries which beat in which pose is the
    `poses` table next to the figure. Every beat is `motion-safe`: a room that
    asked for less motion gets the bird standing still. The wing is drawn with
    three feather tips on its trailing edge and hangs from the shoulder at the
    front of the body, so a flap about `CHARACTER_PIVOTS.wing` lifts the tip.
-   Character fills are **content, not chrome**: like the DRAWING inks (§2.5)
    they are exempt from the §0.1 two-accent budget, and using team tokens as
    a character's identity colour is an identity use like the standings dot,
    not a timer/status/CTA use. No skin tones, no new colours.
-   Silhouette first: three bodies, three combs and two tails, and a neck so
    the head has somewhere to be; no detail below the illustration spec's 3%
    floor. Names are never lettered under a character on the TV.
-   **Costume head.** An `avatarSrc` on the player is worn as the bird's own
    head, and worn **bare**: the image replaces the drawn head circle and
    eyes, and nothing else of the chicken's head is drawn — no comb planted
    in the player's hair, no beak or wattle poking out from behind a cheek,
    and no prop across the face (see *Team apparel*). A generated head
    already has its own hat, glasses and beard, and a second set fighting
    them reads as two heads on one neck. Everything below the chin is still
    entirely a bird, which is where the joke lives. It is a
    **bobblehead** (44 tall on a 72-tall bird): at party distance the face is
    the identity, and a coin-sized one reads as "a face" rather than whose.
    A filter dilates the image's alpha into a `bg` halo, the stroke an image
    cannot take. The contract is that `avatarSrc` is a head with a real alpha
    silhouette — hair, beard, chin, nothing below — which is what
    `pnpm import:avatars` writes: it generates on a magenta key, flood-fills
    the key out from the border (so the dark line art inside the face
    survives) and crops to what is left. The head file itself lives in the
    night pack (`~/wing-night-content/local/assets/avatars/`), not in the
    client's `public/`, and `avatarSrc` names it pack-relative
    (`avatars/rob.png`). The server serves it at
    `/content-assets/<path>` and `resolveContentAssetSrc` addresses it against
    the server origin — the TV is a different origin, so a root-relative head
    URL 404s there. Until that origin resolves (one paint), the bird wears its
    drawn head rather than nothing. A photo or a boxed sprite in that
    field renders as a rectangle on a neck, on purpose. The one palette
    departure is flat skin and hair tints, which a face needs.
-   **Genre carriers.** A team's `genre` (`teams.json` in the night pack) is
    stated ONCE, and which way depends on the genre. Most are carried by the
    bird's own SHAPE (`resolveTeamSilhouette`): metal, punk and rock are
    `spiky` (jagged comb, pointed tail, cut feather edges, a dorsal ridge),
    country is `broody` (settled low, belly near the floor, legs all but
    gone) and disco is `preener` (tall and chesty, a high sickle tail). The
    three sit on one axis — spiky at one end, squat at the other — so a new
    genre is placed on it rather than drawn from scratch. Pop is the ORIGIN of
    that axis, not a point on it: "smooth, round, upright" describes the stock
    bird, so pop carries itself in motion instead (`TeamTheme.dance` — pop is
    the team whose birds bounce) and keeps the star shades for a player with
    no generated head. A team is never both shaped and dressed; the two are
    the same statement a few units apart and the prop wins an argument nobody
    wanted. A genre with neither keeps the stock bird, whose body, comb and
    tail come from the player's own name hash.

    Shape beats a prop because of arithmetic: one bird is 76px on a 1080p TV,
    a prop is a few pixels of that, and anything that crosses a player's
    photographed face is dropped outright — which used to leave the pop and
    country teams wearing nothing at all on a real night. A silhouette has
    neither problem. The shapes may change freely but `CHARACTER_BOX`,
    `CHARACTER_FOOT`, `CHARACTER_HEAD_CENTRE` and `CHARACTER_PIVOTS` may not:
    JOUST stands the bird on a physics pin and FAPPY beats its wing on its own
    layer. Two shapes carry a silhouette and neither is the obvious one — the
    TAIL does most of the work (the only organ with no head, leg, wing or
    photograph competing for its space), and the BELLY LINE is the leg dial,
    since the hip pivot and the foot are fixed but dropping the belly from
    y=56 to y=68 swings visible orange from 15 units to 3. `spiky` is the one
    place the house line style bends: its outline is mitered, because a 2-unit
    round join blunts a point by a unit and at 76px a unit is the whole point.

-   **Team apparel.** What is left of props after the silhouettes: `hat`,
    `shades` and `medallion`, drawn from the palette the bird already has
    (`text`, `bg`, the team colour) and placed off the head's anchors
    (`Character/geometry`). Only pop's shades are mapped to a genre today; the
    other two are drawings kept in the vocabulary, not assignments. `collar`
    was deleted on 2026-09-21 — a dark band slung under a chin with studs on
    it read as a necklace rather than as metal, and metal is shaped now.
    Three rules hold for any prop added later. A prop that sits ON the head —
    the hat and the shades — is dropped on a costume head, so a genre carried
    only by one of those reads by colour alone. A prop must fit INSIDE the
    body at the anchor it hangs from: `head.cx` is the HEAD's centre, not the
    chest's, and the silhouette's right edge at the shoulder line is only
    x≈59 against a prop reaching x≈69, which is why disco's old lapels hung
    off the bird's edge into the background. And no pointed light shape goes
    near the beak, whichever way the points face and whatever is behind them:
    that is a mouth full of teeth from across a room. The rule is a radius,
    not a colour — within ~16 units of the head centre, a point reads as a
    tooth.

-   **Lobby parade.** On SETUP the cast parades at the foot of the stage
    (`SetupStageBody/CastParade`), `z-1` behind the lobby content and above
    the flame, exactly as the embers do. Two teams at a time: one walks in
    from the left edge and one from the right (the cast's `walk`, each bird
    facing the way it goes), they dance facing each other for fourteen
    seconds, walk back out their own edges, and the next pair walks in. An
    odd last team dances alone; players seated nowhere yet parade as a group
    of their own in `mutedWarm`, so nobody is missing while the host seats
    the room. Nothing fades: a bird is on the floor or off the edge, and the
    walk on and off IS the group's transform transition (`resolveParadeFrame`
    is the pure timeline; its beats and the transition length are one number
    in two places). Once a pair is on the floor every bird also bounces off its
    feet on a layer of its own inside the mirror (`cast-jive`, the bird's own
    period and phase, pivot on the floor) over a pool of shade that stays on the
    floor while it does (§2.2C), so the huddle jostles instead of
    standing in a row; walking on and off, that layer is still. A team is a huddle — birds overlap a little — so six fit a
    half of the floor. A bird stands ~12vh tall (about 130px at 1080p): the
    head is the identity and the costume head is a bobblehead, so anything
    shorter turns faces back into coins. The intro and host lineups
    (`TeamLineup`) stand in `idle`; JOUST's rack stands `still`.
-   **No two birds are the same bird.** A floor where every hen lands the beat
    on the same millisecond with the same feet reads as a chorus line, not as a
    party, so each one carries a **groove**: its footwork tempo and phase, its
    bounce period and phase, and how late it lands the beat
    (`resolveCharacterGroove`, eight CSS custom properties). They are three
    short tables drawn independently off three bit ranges of the player's name
    hash — a hundred-odd grooves out of fourteen lines, and stable, so Brad
    dances Brad's dance night after night and reordering the roster reshuffles
    nothing. Custom properties inherit, so a surface hangs the groove on
    whatever it wraps a bird in and every part of the drawing reads it; the
    cast's own shorthands carry house fallbacks, so an ungrooved bird still
    walks and dances properly. The walk reads them too — a team arriving
    together does not drum its feet in unison.
-   **The dance is on the beat.** The display taps its one `<audio>` with a
    Web Audio analyser (`DisplayBoard/useBeatClock`): the low band's energy
    against its own last two-thirds of a second picks out the kicks
    (`createBeatClock`, pure and tested), and every kick flips `data-beat` on
    the display root (`group/beat`). A dancing bird's parts answer that
    through a CSS transition, so the room's own music is what moves them and
    the whole floor lands each step within a beat of each other — every bird on
    the same kick, none of them on the same millisecond. Before the room has
    tapped, or when the host pauses, a 120 BPM metronome keeps it alive; the real
    beat takes back over the moment it is heard. For the analyser to hear
    anything the server sends `Access-Control-Allow-Origin` on its media
    routes and the element is `crossOrigin="anonymous"` — without both, the
    graph is tainted and the ROOM goes silent, not just the birds. The tapped
    element is never released: it can be tapped once, and its sound only
    reaches the speaker through the graph. It is §8 ambient motion:
    `prefers-reduced-motion` parks the first pair on the floor and stops the
    clock.

------------------------------------------------------------------------

# 3) Layout System

## 3.1 Grid Strategy

Display: - 12-column grid - Generous padding (p-10 typical)

Host: - 4--6 column responsive grid - p-4 (mobile) / p-6 (tablet)

Maintain 8px spacing rhythm.

------------------------------------------------------------------------

## 3.2 No-Scroll Display Layout Pattern

Root: - min-h-\[100dvh\] - flex flex-col - overflow-hidden

Main: - flex-1 min-h-0 - Centered content - Stage-local context row (round + phase) when needed

Footer: - Standings snapshot, drawn as the deck (§2.2C) - fixed height for the
night, so the stage above never reflows

------------------------------------------------------------------------

## 3.3 Radius scale

Three steps and a pill (2026-09-24): `rounded-md` / `rounded-xl` for a
control (a shell control is `md`, a takeover control `xl`), `rounded-2xl` for
a panel or card, `rounded-full` for a pill or dot. No arbitrary radii — the
`[1.75rem]`, `[1.25rem]` and `[1.1rem]` a few games had grown are gone. A
shape that is not a box (an oval glow, a timer tip) is not on the scale.

------------------------------------------------------------------------

# 4) Typography

Display: - Round headline: text-5xl to text-7xl - Timer: text-7xl or
larger - Use tabular numerals for timers - Keep supporting
copy concise and scan-friendly

Faces by role (since 2026-09-24), all bundled under `apps/client/public/fonts`
and preloaded by the TV, so the Mac and the Android tablet draw the same
letters. `font-mono` and `font-serif` are gone: they were never bundled and fell
back to whatever the system had — SF Mono's slashed zero in the eating clock and
every deck score, New York on the Mac and Noto Serif on the tablet.

-   **`font-score`** — Barlow Condensed 800. Every clock, score and point: the
    eating clock, the deck, the marquee's pending points and figures, the
    result plaque's points. Condensed, plain zero. Its figures are tabular only
    with `tabular-nums`, so `font-score` is never written without it.
-   **`font-voice`** — Playfair Display 700 italic. A line spoken to the room:
    an answer revealed, a name called up to take the tablet, a game's title
    card. That role is the licence, and it is why JOUST's and SCHLONIC's intro
    titles and handoff names keep it; a label (JOUST's host lane plate) is not
    a voice and is the house sans.
-   The house sans for everything else; the marquee's `font-marquee-*` pair
    (§2.2D) and the genre faces (`docs/team-identity.md`) as they were.

Host: - Section titles: text-xl to text-2xl - Interactive rows: text-lg+

Labels (since 2026-09-24): small caps labels come from the design system's
tokens rather than being hand-typed — `takeoverLabel` on the tablet (0.7rem
floor), the marquee's readout and `stageStatusLine` on the TV. A TV size is
always a `clamp()` (no fixed `text-6xl`), and a label's clamp tops out at or
above ~1.2rem so it reaches §4.1's minimums at 4K.

## 4.1 4K Display Baseline (TV-First)

-   For 4K display routes, treat these as practical minimums:
    -   Section titles: ~36px+
    -   Step labels / phase labels: ~22px+
    -   Card titles: ~24px+
    -   Supporting card metadata: ~18px+
-   Use `clamp(min, viewport-scaling, max)` for display typography and key media sizes.
-   The 4K baseline should drive sizing decisions; lower resolutions should scale down without clipping or overlap.

------------------------------------------------------------------------

# 5) Emotional Phase Guidelines

## MINIGAME_INTRO

-   Bold
-   Dramatic
-   High contrast
-   primary accent allowed
-   Opens the round as well as the turn, so the first briefing of a round
    carries the weight the round intro screen used to

## EATING

-   Timer in primary (orange)
-   Under 10 seconds: subtle heat pulse using heat token
-   Background remains dark

## MINIGAME_PLAY

-   Clear active team highlight
-   Minimal distractions
-   Focused layout
-   **The last ten seconds are the largest, loudest thing on the TV.** For a clock-paced
    game (GEO, DRAWING, EMOJI_CHARADES) the marquee's digits pill (§2.2D) turns to `heat`
    and grows to more than twice its size — past the team's name, the bare seconds ("9",
    never "00:09") beating once on every tick — while the TV's speaker ticks each second and
    sounds a buzzer at zero, where the pill reads TIME! in the same grown tube. It grows in
    place, in the marquee's meta cell: no overlay, no reflow of the game under it, nothing
    new for a game to reserve against. Reduced motion drops the beat, never the size, the
    colour or the sound. Host-paced games have no clock and get none of this. Mockup:
    `apps/client/public/mockups/minigame-marquee/09-last-ten-seconds.html`.

## FINAL_RESULTS

-   Winning team highlighted with gold
-   A tie at the top crowns nobody: sudden death decides the champion, so
    the deck reads "Tied" on the level bays (never "Winner" on all of them)
    and the stage names each contender in its own wordmark under "It's a
    Tie" in `primary` — not `heat`, which is urgency, and not `gold`, which
    waits for the champion.
-   Optional subtle celebration effect
-   No rainbow or multi-color explosion

------------------------------------------------------------------------

# 6) Components (Preferred Patterns)

Buttons: - One dominant primary action per screen - Secondary actions
grouped

Cards: - surface or surfaceAlt background - Subtle borders only (no
heavy outlines)

Standings: - Sorted top-to-bottom - Leader indicated via accent border
or subtle glow - No excessive decoration

Timer Component: - Accepts `endsAt` - Renders remaining - Uses large
typography - Visual escalation only when necessary

------------------------------------------------------------------------

# 7) Accessibility & Ergonomics

-   High contrast ratios
-   Large click targets
-   Clear labels with icons when appropriate
-   Never rely on color alone for state

------------------------------------------------------------------------

# 8) Motion & Feedback

Use motion sparingly.

Allowed: - Subtle fade transitions between phases - Light pulse for low
timer - Small highlight animation when scores update - Subtle low-frequency
ambient motion on setup/idle display surfaces when it improves perceived
liveliness and avoids distraction
-   Display surfaces with ambient motion must provide a reduced-motion fallback (`prefers-reduced-motion`) that disables non-essential infinite animations.

Avoid: - Constant motion - Background animations - Long transitions

One of each (2026-09-24):
-   **Phase entrance.** Every TV stage mounts inside one wrapper keyed by
    stage mode and fades in with `stage-enter` (400ms, ease-out). Eating,
    round results and the minigame takeover used to cut hard while the other
    stages chose 500, 600 or 700ms; the stages' own staged beats still play
    inside the fade.
-   **Urgency.** A clock in its last seconds throbs with `heatpulse` (a 4%
    scale beat) on the TV and the tablet alike; the host's timers used to
    blink their opacity instead. Both keyframes live in
    `packages/surface/src/keyframes.css`.
-   **Scene beats.** FAPPY and SCHLONIC share `scene-enter` and
    `scene-callout`; they were byte-identical pairs, one per game.
-   A staggered animation folds its delay into the shorthand
    (`[animation:pulse_2s_…_0.3s_infinite]`): a separate `animation-delay`
    next to `animate-*` is overwritten, which had DRAWING's four sparks
    pulsing in lockstep.

------------------------------------------------------------------------

# 9) Non-Goals (MVP)

-   No advanced theming system
-   No light mode
-   No elaborate onboarding UI
-   No player mobile UI beyond the party phone (§2.2H) and the pre-party guest portal (§2.2I)
-   No complex animation system

------------------------------------------------------------------------

End goal: A dramatic, warm, game-show style interface that is readable
from across a room and controlled confidently from a tablet.
