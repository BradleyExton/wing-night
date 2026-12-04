# DESIGN.md

The visual system for Wing Night: the theme, the surface rules and the look of every screen the
night draws — the host tablet, the TV, guests' phones and each minigame. If it is not defined
here, it is not part of the MVP visual system.

Three things live elsewhere, and this file points at them rather than repeating them:

-   **How a game plays and scores** — its spec under `docs/minigames/`.
-   **Why a decision was made and what it replaced** — `docs/adr/`.
-   **How the takeover layouts are derived, with the arithmetic** — `docs/takeover-layout-api.md`.

## Contents

-   [0) Visual Theme](#0-visual-theme-mvp) — 0.1 colour tokens
-   [1) Design Goals](#1-design-goals) — 1.1 non-goals
-   [2) Shell Surfaces](#2-shell-surfaces)
    -   2.1 Host tablet — 2.1.1 shell anatomy · 2.1.2 takeover anatomy · 2.1.3 setup lineup
        board (proposed)
    -   2.2 TV display — 2.2.1 setup lobby · 2.2.2 the deck · 2.2.3 now-playing pill ·
        2.2.4 minigame marquee · 2.2.5 result plaque
    -   2.3 Phones — 2.3.1 player phone and the TV's join card · 2.3.2 guest portal
-   [3) Layout System](#3-layout-system) — 3.1 grid · 3.2 no-scroll display · 3.3 radius scale
-   [4) Typography](#4-typography) — 4.1 4K baseline
-   [5) Emotional Phase Guidelines](#5-emotional-phase-guidelines) — 5.1 EATING · 5.2 MINIGAME_INTRO ·
    5.3 MINIGAME_PLAY · 5.4 FINAL_RESULTS
-   [6) Components](#6-components-preferred-patterns)
-   [7) Accessibility & Ergonomics](#7-accessibility--ergonomics)
-   [8) Motion & Feedback](#8-motion--feedback)
-   [9) Cast](#9-cast-shared-character-system) — 9.1 the bird · 9.2 rig and poses ·
    9.3 costume head · 9.4 genre carriers · 9.5 outfits · 9.6 team apparel · 9.7 lobby parade ·
    9.8 the schlong
-   [10) Minigame Surfaces](#10-minigame-surfaces) — 10.1 TRIVIA · 10.2 GEO · 10.3 DRAWING ·
    10.4 EMOJI_CHARADES · 10.5 SONG_GUESS · 10.6 RECREATE · 10.7 JOUST · 10.8 FAPPY ·
    10.9 SCHLONIC · 10.10 MOUNT · 10.11 BRAWL · 10.12 BORDEN

------------------------------------------------------------------------

# 0) Visual Theme (MVP)

Theme name: **Spicy Broadcast**

Intent:

-   Game-show drama
-   Warm heat energy
-   High-contrast TV readability
-   Competitive but not neon arcade
-   Bold, simple, glanceable

The theme must feel intense and exciting while remaining readable from across a room.

No additional colors may be introduced without updating this document.

## 0.1 Canonical Color Tokens

These are semantic tokens, not raw Tailwind colors.

| Token | Value | Role |
|---|---|---|
| `bg` | `#121212` | The page; the darkest thing the show paints |
| `surface` | `#1C1C1C` | Cards and panels |
| `surfaceAlt` | `#242424` | The lighter panel step |
| `text` | `#FFFFFF` | |
| `muted` | `#A3A3A3` | Label text |
| `mutedWarm` | `#B3A89A` | Label text on the flame-lit stages |
| `mutedWarmDim` | `#6B6157` | The dimmer step of the same |
| `ember` | `#FFB35A` | The hearth's hot rim |
| `glow` | `#FFD6AA` | The hearth's light along a lit face |
| `glowHot` | `#FFECD6` | The near-white nosing where that light is strongest |
| `hearthGlass` | `#2E1609` | The lobby's warm glass |
| `shade` | `#000000` | The dark half of light |
| `mapGround` | `#0E1419` | GEO's chart ground (§10.2) |
| `primary` | `#F97316` | Burnt orange; the default emphasis |
| `heat` | `#EF4444` | Intense red; urgency |
| `success` | `#22C55E` | Functional only |
| `danger` | `#DC2626` | Functional only |
| `gold` | `#FBBF24` | Winners and points |
| `wardrobeGold` | `#D4A72C` | The cast's outfit gold, never the winner's |
| `teamA` | `#F97316` | |
| `teamB` | `#06B6D4` | |
| `teamC` | `#84CC16` | |
| `teamD` | `#D9DEE6` | Chrome |
| `teamE` | `#D98324` | |
| `teamF` | `#14B8A6` | |
| `teamG` | `#60A5FA` | |
| `teamH` | `#EC4899` | |

Rules:

-   Never use more than 2 accent colors on a single screen.
-   `primary` (orange) is the default emphasis color.
-   `heat` (red) is reserved for urgency or escalation. A decorative glow is `ember`, never
    `heat`.
-   `gold` is reserved for winner moments or celebration.
-   `success` / `danger` are functional only, never decorative.

**Where gold is allowed.** The deck's leader lip and leader score (§2.2.2), final results, the
marquee's neon sign and pending points (§2.2.4), and points won — `revealPoints`, the rail's
pending chip, the running totals — because points are the turn's celebration. A game that frames
with gold says so in its own section (§10). Gold is never on a button, a selected state, a hover,
a label or a card's frame: emphasis and selection are `primary`, and the override confirmation is
`danger`, since every question it asks throws room state away.

**The warm set is material, not accent**, and counts against no accent budget:

-   `mutedWarm` / `mutedWarmDim` are `muted`'s counterparts for label text on the flame-lit
    stages, where a cool grey reads wrong against the orange.
-   `ember` is the hearth's hot rim: a hairline along a lit edge, the deck's routed joint, a
    card's top rule.
-   `glow` and `glowHot` are the hearth's light as the deck and the lobby glass catch it: `glow`
    the wash along a lit face, `glowHot` the near-white nosing where it is strongest. Light only
    — a sheen, a wash, an inset highlight — never a fill or a text colour.
-   `hearthGlass` is the lobby's warm glass (round cards, the now-playing and status pills), laid
    over the flame at high alpha so the fire reads through.
-   `shade` is pure black for the dark half of light: drop shadows, vignettes, scrims. Never a
    surface — `bg` is the darkest thing the show paints.
-   `wardrobeGold` is what a bird's outfit paints when a guest picks an item's gold style
    (§9.5). It is duller than `gold` on purpose, so a gold Flying V never reads as the room's
    winner colour. Only outfit items and the wardrobe's gold swatch use it.

**Alpha.** A token colour that needs an alpha inside an arbitrary value is written
`theme(colors.gold/35%)`, never `rgba(251,191,36,0.35)`. Lint enforces it:
`no-hardcoded-hex-colors-in-styles` rejects hex, `rgb()`, `rgba()` and `hsl()` in every house
`styles.ts` (minigame packages included) and in the design system's `styleTokens`.

**Scene art is the one licensed exception.** A scene's own world — JOUST's dusk sky and sand
(§10.7), the corridor's afternoon (§10.8), the zone's street (§10.9), the easel's chalkboard
(§10.3) — is not chrome and has no token. It lives in the scene's `palette.ts`, or, where it has
to be a Tailwind class string, in a `styles.ts` export named `scene*` (`sceneDusk`, `sceneZone`,
`sceneBoard`), which the rule exempts by name so the licence is visible at the declaration.
Chrome — frames, plaques, buttons, labels — never borrows a scene colour: its border is
`ember/20` and its fill `surface` → `bg`.

**Team accents:**

-   `teamA` through `teamH` are identity accents for team cards and standings rows only (left
    border + small dot), and for a team's own bird (§9.1).
-   Team tokens must not be used for timers, status states, CTA buttons, or winner celebrations.
-   An accent must stay clear of the reserved semantics above as well as of the other accents: a
    team the room reads as `gold` looks like it is winning and one it reads as `heat` looks like
    a warning (`docs/team-identity.md`, "Colour", has the distances). `teamD` is chrome rather
    than a hue, which is metal's own palette and the one accent that can never collide with
    one. `teamA` is still `primary` exactly; it is the known remaining overlap.

------------------------------------------------------------------------

# 1) Design Goals

**Party-first**

-   Maximize glanceability.
-   Large typography.
-   Clear state transitions.
-   Avoid visual clutter.

**Two distinct surfaces**

-   Host UI (tablet-first, touch friendly)
-   Display UI (TV-first, spectator-first)

End goal: a dramatic, warm, game-show style interface that is readable from across a room and
controlled confidently from a tablet.

## 1.1 Non-Goals (MVP)

-   No advanced theming system
-   No light mode
-   No elaborate onboarding UI
-   No player mobile UI beyond the party phone (§2.3.1) and the pre-party guest portal (§2.3.2)
-   No complex animation system

------------------------------------------------------------------------
# 2) Shell Surfaces

Three devices draw the night: the host's tablet (§2.1), the TV (§2.2) and guests' phones (§2.3).

**Team-turn context** is the one rule the tablet and the TV share:

-   During `EATING`, `MINIGAME_INTRO` and `MINIGAME_PLAY`, both must show the active team's name,
    visible without scrolling and without requiring interaction.
-   It is active-team only (no turn-progress label).
-   **A team's name on the TV is its wordmark** wherever it is the subject: the briefing, the
    deck, the eating screen (top-right, beside the clock) and each row of the round results
    table. The marquee is the exception by design: the name is white light there (ADR-0006).
-   Display context is informational only; it must not expose host-only answer data.

## 2.1 Host Tablet

-   The host tablet is a **16:10 Android tablet, ~1280×800, held in landscape**. That is the size
    a host surface is designed and checked at — not desktop width, which hides the failures.
-   Touch targets ≥ 44x44 CSS px
-   Primary actions always visible — except during `MINIGAME_PLAY`, where they live one tap deep
    in the corner dock (§2.1.1)
-   Avoid dense tables
-   Prefer cards and large rows
-   No hover-only interactions
-   Primary action uses `primary` token
-   A device refused the host seat (no host control token, or a rotated one) gets
    `HostSeatLocked` instead of the host shell: calm, not an error — the root page's backdrop at
    1280×800, "Host seat locked", one instruction to scan the laptop's QR and a "scanned before?"
    hint, no button, because the fix is a scan. Mockup:
    `apps/client/public/mockups/host-seat-locked/`.

### 2.1.1 Shell Anatomy

The Host shell is a single-canvas tablet controller, and every phase composes the same pieces.
Future Host surfaces reuse this language instead of inventing parallel shapes. The utility
classes live in `packages/surface/src/styleTokens/index.ts`, imported as `@wingnight/surface` — a
package, so that a minigame, which may not import `apps/client` (`AGENTS.md` §3.1), can obey the
rule that tells it to use them (`AGENTS.md` §16).

-   **Mini-rail** — the top strip of every stage hero. A tiny inline rail showing round number,
    sauce, minigame, and the active-team color pill — the same four on every phase, with "No game
    yet" holding the game slot before a round exists. The rail is data, not navigation. The pill
    is the team's own colour — border and wash mixed from the team's `--tint` — not `primary`
    for every team with only the dot changing.
-   **Stage hero** — left ~65% of the canvas. Dramatic eyebrow + headline + meta, or a live datum
    like a timer or score. One eyebrow, never a stack of kickers, and one headline pattern: a
    white lead with the phrase that matters last, in `primary` — "Build the **lineup.**", "In the
    lead: **Molten Metal**", "Up next: **Schlonic**". Subtle radial-gradient glow backdrop.
    Phases pick their own glow variant (default vs eating).
-   **Control deck** — right ~35% of the canvas. Vertical stack of deck-groups: small uppercase
    group head + tappable rows + inline create form. No card chrome — rows are separated by 1px
    dividers, not borders.
-   **CTA + heat strip** — full-bleed bottom row of the viewport. Primary action button always
    visible per §2.1, on every phase the host drives. A heat-color shimmer strip sits across the
    top of the bar to add energy without competing with the button.
-   **Override entry** — a `⋯ Overrides` button lives at the foot of the deck. It opens the
    floating override dock. Override actions are never inline in the deck flow — they're an
    escape hatch, not a primary path.
-   **Takeover** — during `MINIGAME_PLAY`, the deck collapses and the minigame package owns the
    canvas; the minigame's own surface owns the "we're done" trigger. Read that narrowly: the
    shell stops drawing the *deck*, not the room's context. §2.1.2 is what it means in full.
-   **Corner dock** — the takeover is the one phase where the tablet leaves the host's hands, so
    the CTA bar and the overrides entry both collapse into a single quiet circle in the
    bottom-right corner. Tapping it reveals the phase's primary action and `Overrides` as
    labelled pills over a scrim; tapping the scrim, the circle or `Escape` puts them away. Two
    taps, not one — a player's thumb resting on the canvas can't end their own turn. While
    collapsed the circle carries the same `heat` dot the overrides entry does, so a turn that
    needs review still reaches the host. The dock layers above anything the minigame draws, so a
    ~4.5rem gutter stays clear at that corner. A minigame never types that reserve itself: the
    takeover layouts apply it (§2.1.2).

### 2.1.2 Takeover Anatomy (`MINIGAME_PLAY`)

During a takeover **the shell stops rendering the control deck. It does not stop rendering the
room's context.** Every game's host surface is one of two shared layouts from `packages/surface`,
so the turn counter, the primary advance and the verdicts sit in the same places in every game
and a host never relearns the tablet between them. The full contract, with the arithmetic, is
`docs/takeover-layout-api.md`; ADR-0005 records the decision, what it replaced and what was
measured.

-   **The shell owns** the mini-rail (round, sauce, minigame, the active team's name and its real
    colour), the play clock, and the corner dock. It also owns the bottom-right gutter and the
    z-index budget, because both are properties of the canvas rather than of any game.
-   **The game owns** the body, and the turn's own counts and controls — in the slots below, and
    nowhere else.
-   **A game never computes the active team name.** `activeTeamName` on
    `MinigameHostRendererProps` is authoritative: the shell resolves it once with the rail's own
    precedence (`selectHeaderContext` — the turn's team, else the round's), so the string on the
    props and the string in the rail are the same string. A surface must not render the name as
    chrome — the rail says it, and saying it twice on one canvas is the duplication this anatomy
    exists to end — but a sentence that needs the name may still use it.

#### The two layouts, and how to choose

`packages/surface` exports two named layouts, never one with a `fullBleed` flag (ADR-0002
guardrail 2): `<TakeoverStage>` for panels, `<TakeoverCanvas>` for a full-bleed body with the
chrome floating over it. A game changes layout by changing which component it renders, which
shows up in a diff as the structural change it is.

**The rule is about covering, not about size.** Use a Canvas when chrome can float over the body
without hiding something the host must read or press; use a Stage when it cannot. The mechanical
test is whether the body's meaning is spread evenly across it or concentrated in one place. A
map, an arena, a corridor and a zone are spread — a chip in one corner costs a corner of scenery.
A question, a pair of picture frames, an emoji grid and a song console are concentrated — a chip
over them covers a word.

Two cases show the rule is not "biggest body wins":

-   **DRAWING has the largest body of any Stage game and is still a Stage.** A floating `actions`
    row there is five buttons over the picture the TV is mirroring, dead to ink under the pointer
    rule below, with CLEAR under the artist's moving hand (§10.3).
-   **SONG_GUESS refused the Canvas on the shape of the slots.** A Canvas has exactly two floating
    slots, both on the bottom edge, and nine tap targets plus a totals panel do not fit on one
    edge. It is a Stage, and it has no deck — layout and deck are separate axes (§10.5).

Today: Stage for TRIVIA, DRAWING, EMOJI_CHARADES, SONG_GUESS and RECREATE; Canvas for GEO, JOUST,
FAPPY, SCHLONIC, MOUNT, BRAWL and BORDEN.

#### `<TakeoverStage>` — the slots

Three rows: a rail row, a main row of body plus an optional deck column, an optional actions row
at the foot.

-   **`rail` (shell).** `<HostMiniRail />`, forwarded untouched. A game never draws a rail of its
    own, and never wraps this slot in a second `<header>`, `<nav>` or other landmark: the rail is
    the only `<header>` on the host carrying round/sauce/team text, and the e2e suite locates it
    that way.
-   **`counter` (game, read-only).** The turn's live counts, right of the rail and left of the
    clock: "Photo 2 of 3", "Shot 2 of 5", "+3 pending". **No tap targets** — the rail row is
    read-only, and a control there sits beside the clock, which is exactly where a host will not
    look for it. It may not repeat the team name or the minigame name.
-   **`clock` (shell).** `<TakeoverTimerChip />`, which renders nothing when the room has no
    timer — nine of the twelve minigames carry `timerKey: null`.
-   **`children` — the body (game).** Everything the host reads. It may **not** hold a control
    that reaches the bottom-right corner: the last flow child of a body with no reserve lands
    under the dock, and the dock takes the press.
-   **`deck` (game, optional).** A `clamp(230px,28vw,330px)` scrolling right column. It has
    exactly one call site, EMOJI_CHARADES, whose picker cells are `aspect-square`, so widening
    the body makes it hold *less* (§10.4).
-   **`actions` (game, optional).** The foot row, full width under both body and deck.
    Everything that ends a beat. **The positive verdict comes first.**

#### `<TakeoverCanvas>` — the slots

One body filling the takeover's padding box, with the chrome floating over it. `rail`, `counter`,
`clock` and `children` carry the same rules; the row floats instead of sitting above. Two more
slots, both floating along the bottom edge:

-   **`actions` (game, optional), bottom-left.** The turn's one or two controls and the hint that
    explains them. Bottom-left is the one corner where a control is neither under the dock nor
    over the pin a team just placed, and a hint here costs the arena no height at all.
-   **`readout` (game, optional), bottom-right, *above* the dock.** The turn's numbers, where the
    host's eye already is after a result: distance and points, the last shot's score,
    `RunningTotals`.

**There is no bottom-right slot for a control.** That corner belongs to the dock, and the only
two things it does are end the turn and open overrides. A game that wants a button there has
misunderstood the phase — the tablet is in the players' hands.

A Canvas body may not float its own chrome (if a chip belongs on the canvas it belongs in a
slot), may not take the gutter itself, and may not set `isolate` on itself. The layout has all
three.

#### The corner budget

The bottom-right budget is **4.5rem** (72px). At 1280x800 the dock's 48px circle intrudes 42.4px
into the body's content box, so 72px clears it by about 30px, which is right for a thumb.

One number, five applications, all of them in the layouts: Stage gives it to `actions` as right
padding and to `deck` as bottom padding inside its own scroll container; Canvas gives it to
`actions` as a max-width and to `readout` as both a bottom offset and a max-width. A reserve is
taken *inline*, never as a full-width bottom band — a band pushes up every child of a flex column
and costs vertical space on games that have none to spare, while an inline reserve costs width in
one row and nothing anywhere else.

**There is no top-right reserve.** The clock is the last item of a flex row, not an overlay: **an
unfilled slot takes no width; a filled one pushes the `counter` left.** Nothing in that row is
wrapped in a box of its own, because an empty wrapper would still cost a gap. The TV's marquee
lays its clock out the same way (§2.2.4).

**`packages/surface` deliberately exports no dock-gutter token**, and a test asserts no export
matches `/gutter|dock|reserve/i`: handing out the value is an invitation to hand-type another
reserve. The same reasoning keeps `URGENT_THRESHOLD_SECONDS` unexported from
`apps/client/src/utils/timerUrgency/`, which ships two predicates instead.

#### The z-index scale

-   **Band 0 — the game's interior.** The body slot is `relative isolate`, so it is a stacking
    context. Inside it a game may use **any** z-index it likes, including the z-400/z-1000
    Leaflet assigns itself, and none of it escapes.
-   **Band 1 — the game's floating chrome, `z-10`.** The Canvas's `actions` and `readout`.
    Applied by the layout to the slot wrapper; a game never writes it.
-   **Band 2 — the shell's chrome, `z-20`.** The rail row, `counter` and `clock`, so a game with
    a lot to say can never bury the round number or the clock.
-   **Band 3 — the shell's controls, `z-[1100]`, reserved.** `HostTakeoverDock`, rendered outside
    the layout, above anything a minigame can raise.

Bands 1 and 2 are local — the layout root isolates too — so these two small numbers cannot
collide with anything else the app stacks. **The mechanism is the isolation, not an agreement
about numbers**: a game is sandboxed by geometry, which is why it may be careless inside its body
and must not reach for a number outside it (proved in pixels on GEO's Leaflet map; ADR-0005,
guardrail 4).

**`position: fixed` is banned anywhere in the takeover.** The dev sandbox renders the host shell
inside a CSS-scaled device frame, and a transformed ancestor captures fixed positioning — so a
fixed element pins to the frame rather than to the tablet, and the surface looks right everywhere
except where it is judged. The corner dock is `absolute` for this reason and says so in its own
styles.

#### Pointer events belong to controls, not to children

The Canvas's three floating rows are `pointer-events-none` so they never eat a thumb aimed at the
body, and each hands the pointer back with
`[&_:is(button,a,input,select,textarea)]:pointer-events-auto` — **to controls, not to every
child.** A hint sentence in `actions` must not kill taps on a body that is itself the button
(FAPPY's corridor, SCHLONIC's zone), and a game cannot opt a sentence out from inside the slot,
so the narrow selector belongs to the layout.

**It fails safe the right way round**: a forgotten class on a sentence costs one tap target,
while a button is live for being a button. The read-only rows — `counter`, `clock` and `readout`,
where no control is allowed — take no pointer at all.

#### Takeover controls

One of each, as tokens in `packages/surface` (`@wingnight/surface`), used by every game:

-   **`takeoverPrimary`** — the beat-ender: Lock it in, Next shot, Reveal, Next photo. Flat
    `primary` with `bg` text, the shell CTA bar's colour, and the arcade's hard drop edge kept as
    the one flourish: the edge is `primary` at half strength over `shade` (a darker orange, not a
    new colour) and it closes up when pressed. Never a gold button: `gold` is the winner's
    colour.
-   **`takeoverSecondary`** — Skip, Reset turn, Pause, Undo. Glass (`bg/85`, blurred) with a
    hairline, so it reads over a dusk sky and a board alike. Hover is `primary`, never `gold`.
-   **`verdictButtonSuccess` / `verdictButtonDanger`** + **`verdictIcon`** — a ruling. Always an
    icon AND a label (✓ Correct, ✗ Nope; ✓ Hit, ✗ Miss), never colour alone (§7); positive
    first. A one-shot verdict is tinted; a toggle that holds its ruling (SONG_GUESS's pad) sets
    `aria-pressed` and fills solid — the attribute variant outranks the tint without depending
    on stylesheet order, so there is no "selected" token.
-   **They carry skin, focus and disabled state, never size.** One focus ring (`primary`, offset
    on `bg`), one disabled look (`opacity-40`), a 44px floor (`min-h-11`, 48/56px on the
    secondary/primary). A game places a control with `h-*`, `w-*` or `flex-*` — TRIVIA's 76–96px
    rulings, EMOJI's 76px cards, DRAWING's 44px toolbar — which never contend with the token's
    `min-h` the way a second `min-h-*` class would.
-   **Not a verdict: RECREATE's ingredient ticks.** They are a checklist the host works down,
    left-aligned sentences with a tick mark, not a ruling on the turn; their checked state
    already speaks the verdict's colours, and they keep their own style.

#### Takeover labels and rail counters

-   **`takeoverLabel` / `takeoverLabelAccent`** — the small-caps kicker over a block of a game's
    own canvas ("Tonight's prompt", "Runs", "Answer (host only)"). One size (0.7rem — the floor
    on a tablet at arm's length), one tracking, `muted` or `primary`; never `gold`.
-   **`railCounter` / `railCounterOverlay`** — the `counter` slot's chip, solid on a Stage and
    glass over a Canvas scene, sentence case in every game. Colourless: a game adds `text-muted`
    for a count or `text-gold` for pending points, so two colours never contend on one element.

#### What gets shared

The house rule is ADR-0002's: three or more call sites with identical semantics, no
behaviour-switch props, no multi-flag configuration objects. **Share the thing that would drift
dangerously, refuse the thing that merely looks alike.** `RunningTotals` is shared because copies
of a scoring panel will eventually disagree about a number; an arena frame that looks like
another arena frame will not hurt anybody.

Three abstractions were measured against that bar and refused; do not rebuild them without new
evidence (ADR-0005, "What Was Measured and Refused"):

-   **One history strip** for `ShotHistory`, `RelayLineup` and `RunHistory`: three call sites
    but three shapes, so one component needs the configuration object the ADR forbids.
-   **A shared arena frame**: JOUST and FAPPY share theirs by descent and SCHLONIC's is different
    on purpose (§10.9), and the frames carry each game's pointer handlers and `data-*-arena`
    hooks.
-   **One timer chip for the tablet and the TV**: the host's `TakeoverTimerChip` exists to
    isolate a 4 Hz tick from the arena, the easel and the zone, and both chips already format
    their seconds through one function. The urgency threshold was the real duplication, and that
    is what is shared.

#### What does not change at this phase

-   Escape hatches are never removed: the host can always skip, redo and override score
    (`AGENTS.md` §11). They live behind the corner dock here, not on the canvas.
-   New host controls go through the override surface, not inline chrome (`SPEC.md`, "Host
    Override Access"). A minigame's `actions` row is the turn's controls, not the room's.
-   Touch targets stay ≥ 44x44 CSS px (§2.1), including in `actions`, where the gutter has
    already taken 72px of the row's width.
-   **The host drives every phase. Nothing auto-advances**, and no minigame ends its own turn on
    a clock.
-   The layouts never branch on phase. They take elements and place them; a game computes its
    slot contents however its own view type requires — `phase` for most, `hostView.status` for
    EMOJI_CHARADES — and passes nothing for a slot it has nothing for this beat. A slot left
    unfilled collapses to no space at all, which is what makes both the clock and the deck work.

### 2.1.3 Setup Lineup Board (proposed — mockup only)

Direction under review, not built: `apps/client/public/mockups/host/04-lineup.html`. It applies
to SETUP alone; every other host phase keeps the stage/deck split of §2.1.1.

-   **The split is for phases with a live datum.** EATING's hero holds a 16rem timer and earns
    its 65%. SETUP's hero holds one sentence, so on SETUP the split leaves the hero mostly empty
    (about 505px of dead canvas under its last line at 1280×800) while the deck beside it scrolls
    2.6 screens with the music controls at the bottom. SETUP gives the whole canvas to a team
    board instead.
-   **One column per team, drawn as the TV draws it** — genre wordmark in its own face and
    treatment, emblem as a watermark, the team's identity accent along the top edge. A team
    accent on a team column is the identity use §0.1 allows (the same use as a standings row), so
    four teams may carry four accents; `primary` stays the CTA's and the held-player state's.
-   **Rosters are the real heads, not text.** Each player is a tile carrying the generated avatar
    the lobby cast already wears, with a pool of shadow under it for the same reason the parade
    has one (§2.2.2). A player with no imported head falls back to initials rather than a hole.
-   **Every tile on the board is one size.** Rows are sized off the fullest roster, not each
    team's own, or a team of two gets faces twice the size of a team of five and the board stops
    reading as one lineup. A short column shows its empty seats.
-   **Assignment is tap-a-face-then-tap-a-column**, never a per-player × per-team chip matrix —
    that is 80 controls for a 20-person room, for an assignment the content pack has usually
    already made. Unassigned players wait in a tray that collapses to zero height when it is
    empty, which is the normal state on a night the pack seated.
-   The hero's copy demotes to the top rail, and the music controls move up beside it — on SETUP
    the lobby playlist is a primary control, not something to scroll past twenty players to
    reach.
-   Degrades to ~6 teams before names start truncating; 3–4 teams is the tuned case.

## 2.2 TV Display

-   Never vertically scroll
-   Must fill viewport (`min-h-[100dvh]`)
-   Root: flex column layout (§3.2)
-   Primary display target is a 4K TV (typically 65-75") viewed from across a living room
-   No global fixed header block on display
-   Footer standings remains fixed (§2.2.2)
-   Main area flexible but no overflow
-   **The stage is full-bleed.** Every stage but the fallback paints its own frame — the hearth's
    flame, a team's genre texture, a minigame's ember gradient or arena — and carries whatever
    padding its own content needs, so `StageSurface`'s canvas adds no inset. An inset there shows
    the page's `bg` around the show on three sides while the deck below runs edge to edge, which
    reads as a border around the play area. The fallback is the one stage that keeps one,
    because it is a page rather than a show.
-   Extremely high contrast
-   Read-only surface
-   Phase/round orientation should be lightweight and rendered inside stage surfaces
-   Typography and key visual surfaces must use fluid scaling (`clamp`) so 4K remains legible
    while 1080p/720p still fit (§4.1)
-   Avoid tiny informational text on display surfaces; critical game context should remain
    readable at distance

### 2.2.1 Setup Lobby ("Hearth")

The SETUP stage is the screen the room looks at longest, so it is the one display surface that
spends its motion budget. Built direction: the "Turbulent" hearth
(`apps/client/public/mockups/setup/03-volcano.html`), polished.

-   One flame, sized by height and anchored to the floor, so the whole silhouette shows on a
    1080p panel and a 4K one alike. Four gradient layers (`heat` → `primary` → `gold`/`ember` →
    `text`) flicker on separate clocks; the edges are SVG turbulence. Embers and a few white-hot
    sparks rise through it.
-   The frame is finished, not flat: a breathing heat bloom under the flame, a vignette and a top
    fade so the wordmark sits in shadow, and a film-grain overlay that keeps the big soft
    gradients from banding on a large panel.
-   The wordmark carries the light: white with a warm foot via `background-clip: text`, with an
    ember band that sweeps through every few seconds. Its glow is a `drop-shadow` on a wrapper,
    never a `text-shadow` (which shows straight through clipped text).
-   The lobby is full-bleed: the flame, vignette and cast are the frame, so the stage carries no
    inset of its own — as no stage does (§2.2). Anything that reads as a border around the hearth
    is a bug.
-   Three bands, top to bottom: the wordmark, the lineup, and a floor the cast owns. The floor is
    reserved space (`SetupStageBody` padding matched to the `CastParade` strip), so the birds
    never walk behind the cards (§9.7).
-   Round cards are warm glass: a hairline `ember` rule along the top edge, a faint glow pooling
    under it, the game's symbol embossed in the bottom-right corner (`RoundGlyph`), and three
    tiers of type — one eyebrow line (the round number as a small `primary` `font-score` tag,
    then its label), the sauce as the headline, the mini-game as a pill. Open slots keep the same
    footprint but go dashed and dim: an embossed round number where the symbol would be, no
    `primary` anywhere on them, and the instruction is a sentence-case footnote under the dash.
-   The room's status ("Waiting for teams") is a pill in the top-left corner, the twin of the
    now-playing pill in the top-right (§2.2.3): same insets, same glass, same badge. The two read
    as one top line and the centre of the screen belongs to the wordmark and the lineup.
-   Entrance choreography on mount only: eyebrow → wordmark → cards in reading order → the corner
    status pill, ~1s end to end. Everything infinite honours `prefers-reduced-motion` per §8.
-   Accent budget: `primary` plus the flame's own gradient. `gold` appears only inside the flame
    and the wordmark's sweep, never as UI chrome.

### 2.2.2 The Deck (standings footer)

The fixed standings band (§3.2) is not chrome. It is the front edge of a stage, and the lobby cast
walks and dances on it (§9.7) — so it is drawn as a physical slab rather than as a bar across the
bottom of the screen. `DisplayBoard/StandingsSurface`; the slab's layers are `DeckChrome`, one
team's panel of it is a `StandingBay`.

-   **It is flat gradients standing in for geometry.** Nothing is drawn in perspective. Back to
    front: the hearth's `wash` pooling on the face, one `sheen` across the whole band, the
    `tread` (the deck's top surface, an unbroken strip over every bay because the top of a stage
    is one plane however the face below it is panelled), the `nosing` (a hard bright line
    immediately over a hard shadow — this is what reads as a *thickness*, and without it the
    tread is only a lighter stripe), the `lip` as a specular sweep hottest under the flame, and
    a shaded `plinth` foot.
-   **The sheen is load-bearing.** One light direction crossing every panel joint is what makes
    four tinted rectangles read as ONE slab. Remove it and the bays go back to being four cards.
-   **The joints are routed, not drawn.** The band's own background shows through the 1px grid
    gaps, so it *is* the seam: a warm hairline at the lip falling to black at the foot, against
    the dark inset edge each bay carries down its own sides. Light line between two dark ones is
    how a deck panel meets a deck panel.
-   **The chrome never paints outside its own box.** The footer sits above the stage in the
    display's stacking order, so a layer reaching up past the deck line would be drawn OVER the
    cast — the birds would be behind the platform they are standing on. The floor they stand on
    belongs to the stage (`SetupStageBody` `floor`) and meets the deck's tread at the boundary.
-   **The lobby floor is lit for one reason: shade.** It runs dark where it recedes and warms
    into a sill at the deck line, because a black pool under a bird on black is no pool at all.
    Every bird in the parade carries one (`CastParade` `shadow`), hung outside its bounce layer
    so a hop lifts the bird off a shadow that stays put, and shrinking and fading on the bird's
    own jive clock (`cast-jive-shadow` answers `cast-jive` frame for frame — change one, change
    the other). This is JOUST's `GroundShadow` trade (§10.7): no body, no data, and the
    difference between a row standing on a stage and a strip of stickers.
-   **A bay's height is fixed for the night.** The name box always reserves two lines, so every
    bay's rank label lands on the same line across the whole deck and a team renaming itself
    cannot reflow the stage above.
-   **The leader's stretch of lip runs gold**, clipped to its own bay, so the platform itself
    says who is ahead before the score does. Gold here is a winner accent per §0.1, not
    decoration.
-   Accent budget: the team tint on the face (an identity use, like the standings dot) plus the
    hearth's `primary` wash. The deck's own material is warm neutral, never a team colour.

### 2.2.3 Now-Playing Pill

A pill in the top-right corner of the display (`NowPlayingSurface`), shown only on the phases
that own music: SETUP's lobby playlist, EATING's eating playlist, MINIGAME_INTRO's team anthem,
and the leader's anthem on ROUND_RESULTS and FINAL_RESULTS. (The mockups in
`apps/client/public/mockups/now-playing/` show an earlier full-bleed row above the standings;
the pill is what shipped.)

-   Music runs underneath whatever the stage is doing, so it gets the quietest corner rather
    than a band of its own. The pill balances the brand cluster in the top-left and shares that
    header's insets, so the two read as one top line. It is warm glass like the setup cards
    (§2.2.1): a `primary` hairline, `hearthGlass` fading to `bg`, a soft `primary` glow. A label
    ("Now playing", "Paused", "<Team> anthem") sits over the track title in one column.
-   State is carried by a four-bar equalizer in `primary` inside a round lit badge, which
    animates only while the music is actually playing. Paused is the same pill gone cold: the
    glow and warm fill drop out, the bars freeze, the text drops to `mutedWarm`. The bars run on
    different periods rather than shared delays so they never fall into lockstep. It honours
    `prefers-reduced-motion`.
-   No transport glyphs, ever. The display is a read-only surface (§2.2) — pause and skip live
    on the host tablet, and a pause icon on the TV would imply something the room can press.
-   Track titles are derived from the filename, never authored: `01-hot-in-herre.mp3` renders as
    "Hot In Herre". Only the first letter of each word is touched, so `TNT` survives as `TNT`.
-   The lobby playlist keeps its pill through a host pause, because a playlist is a standing
    thing. An anthem is a one-shot: the pill leaves with the music rather than sitting frozen as
    though paused.
-   Music never hard-cuts. A track fades in over about a second when it starts and fades out
    just under a second before it stops or is swapped (`musicVolumeRamp`), under the host's
    master volume. A returning track picks up where it faded out (`musicPositionMemory`, kept on
    the TV), so a seven-minute anthem is heard across a night rather than its first thirty
    seconds four times; a track that finished starts from the top.

### 2.2.4 Minigame Marquee ("Neon Heat Line")

The strip across the top of every minigame on the TV — the show's name, the team whose turn it
is, the turn's readout and the room's clock. One component, `<NeonMarquee>` from
`packages/surface`, worn by every display surface. ADR-0006 records the pick (direction 07 of
`apps/client/public/mockups/minigame-marquee/`) and the seven refusals.

-   **No box.** No border, no background, no bulb ring. The stage's own material shows through
    and the marquee is made of light: a small neon-tube kicker naming the show (Monoton,
    `font-marquee-title`, white core with a `gold` halo, and the whole sign dips for a frame
    every few seconds — `signflicker`, stepped, because a tube cuts rather than fades), and under
    it the team's name large in white light (Anton, `font-marquee-name`). Both faces are by ROLE,
    the same on every game whatever the team's genre face is; the TV preloads them with the
    roster's.
-   **The clock is a line.** Under the whole row runs a glass track; the shell's
    `MinigameTimerLine` lights it from the left and the lit length burns down as the turn runs,
    `gold` at the live end through `primary` to `heat`, with a white-hot tip. Time is space: the
    room reads the line, and the digits in the neon pill at the row's right (`MinigameTimerChip`,
    white light in a `primary` tube) are the footnote — until the last ten seconds (§5.3). A
    host-paced game gets the dark track alone — the rule under the sign — and the clock and its
    line are two slots on the display props (`clock`, `clockLine`), both `null` together, both
    costing nothing absent.
-   **The kicker is the game's one name.** `title` is always `displayName` from the game's
    shared definition (`MINIGAME_DEFINITIONS`, next to `slug`) — the same field the host rail,
    the host briefing headline, the lobby card and the TV's "playing" line read, so a game has
    one name on every screen. A venue is not a title: JOUST's arena name and SCHLONIC's "Dunlop
    Street Zone" hang on a small plaque in the scene (`venuePlaque`, `bg-bg/70`, uppercase,
    clamp-sized) — top-left on the beach, top-centre over the zone's sky because the zone
    letterboxes — never on the sign. The enum key (`EMOJI_CHARADES`) is an identifier and never
    reaches a screen.
-   **Slots, not styling.** A game passes what the marquee *says*: `title`, `teamName`, `pending`
    (lit `gold` beside the name), `readout` (the turn's counts, right of centre, read-only, the
    same rule as the host rail's `counter`). It never passes a class string, which is what makes
    the component shareable: nothing about its look is a prop.
-   **The sign sets the readout's type.** `pending` is a number and the sign words it — "+3
    pending" on every game. The readout is plain text in one label type (`mutedWarm` caps,
    clamp-sized), and every game counts in it the same way ("Target 1 / 2"). A live number that
    must read bigger than its label — FAPPY's relay clock and stake, SCHLONIC's wings — wears
    the `readoutFigure` token and chooses only its colour.
-   **Under the stage, one status line**: `stageStatusLine`, `primary` caps clamped to §4.1's
    22px at 4K.
-   **Accent budget.** `gold` for the sign and the pending points (the marquee's standing
    exception to §0.1), `primary` and `heat` on the clock only. The team's own colour does not
    reach the marquee; the name in white light is the team. Flooding the bar with the team's
    colour was refused for making the chrome look like identity.
-   A `<div>`, never a `<header>`: `page.locator("header")` is the e2e suite's strict handle on
    the host rail, and the sandbox draws both surfaces on one page.

### 2.2.5 Result Plaque

The card a minigame puts on the TV when something is decided — a shot lands, a relay finishes, a
run ends, an answer is revealed, a forgery is appraised, a pin is measured. One component,
`<ResultPlaque>` from `packages/surface`, worn by every display surface but TRIVIA's and
BORDEN's. Where a game's section (§10) describes a result card, it describes what the card
SAYS; how it looks is this section.

-   **Content, never a class string** — the `NeonMarquee` rule (§2.2.4). `tone` (`hit` / `miss`
    / `neutral`), an optional `kicker` ("The answer was", "Off by"), the `title`, an optional
    `detail` line, the `points` it banked and a `pointsCaption` (the team, the unit), and
    `children` for whatever follows on the same card under a hairline (SCHLONIC's who-is-next).
-   **The game places it.** Where the card sits (over the top of the lane, centred over the
    board, in the map's corner) and the `data-*` hook the e2e reads stay on the game's own
    wrapper. The card hangs `data-result-plaque` with its tone.
-   **Tone is shape and words, not colour alone (§7).** A hit carries ✓ and a `success` rim, a
    miss ✗ and a `danger` rim, neutral (a split ruling, a finish that scored nothing) neither. A
    miss says so in the kicker too: "Nope — the answer was", "Skipped — the answer was".
-   **Points are `revealPoints`**, one face in every game (`font-score`), in `gold` — points won
    are the turn's celebration, the same gold the marquee lights pending points in.
-   **Opaque**, `surface` → `bg`: a held sketch or a scene sits behind it, and a translucent
    card lets strokes cut through the words.
-   **One entrance**, `plaque-enter` (a 320ms rise that settles), nothing under reduced motion.
    A game does not give its result card an entrance of its own.
-   **Never a stamp.** A rotated rubber stamp or seal was refused for GEO's reveal and again for
    RECREATE's; a result goes on this card.
-   **TRIVIA has no TV verdict.** The host judges every answer aloud (CORRECT/INCORRECT) and
    the display has no field to hang a plaque on; putting one up is a projection change for
    `recordAttempt`'s ruling, and stays in `BACKLOG.md`. BORDEN draws no plaque either (§10.12).

## 2.3 Phones

Two phone surfaces, one language: the Hearth without its flame — `bg` with the fire's heat
pooling at the foot, warm-glass cards with an `ember` hairline, one accent (`primary`),
`mutedWarm` caps for labels, Playfair italic for the show's one sentence. A face is always a bird
from the cast (§9), never a bare photo.

### 2.3.1 The Player Phone and the TV's Join Card

A guest's phone on the party Wi-Fi (`/play`, SPEC.md "Player phones"), held upright at 390×844.
`PlayerPhone` and its cards. The phone is quiet on purpose: no sound (the TV is the room's only
speaker), no flame, no countdown. A seated face is a bird in its team's colour, an unseated one
in the cast's warm neutral, as the lobby parade draws them.

-   **Join and idle** (mockup: `apps/client/public/mockups/player-phone/`, frames 1–4). The face
    picker ("Tap your face.", a three-across grid of birds, a taken face greyed with "Taken", the
    room's "5 of 12 in" up top); the idle card once a face is claimed (the bird big, the name,
    the team or "Not on a team yet", "Eyes on the TV", and "This isn't me" asking one confirming
    tap); "Face freed" when the host frees it; and "Scan the code on the TV" when the phone has
    no current join token. Teams are never picked here.
-   **The contestant** (mockup: `apps/client/public/mockups/contestant-phone/`, frames 1–8). The
    phone whose arcade leg it is turns sideways (844×390) and draws the game's own host surface
    with `seat="contestant"` inside `PhoneGameFrame` — no hatches, no running totals, no sound;
    the only chrome is a rail chip ("Caitlin's leg"). Held upright it shows the frame's rotate
    card. The leg landing in its hand gets a one-beat handoff hold over the scene ("Alex is
    through — Your leg"), pointer-events none so the first tap still reaches the game. Every
    other teammate gets a card and never the game: "Grab your phone" on the briefing, "You're
    next", "Watch the TV", or "Grab the tablet" when the leg is the tablet's. On the tablet,
    `ContestantPhoneMonitor` mirrors the TV inside the takeover Stage (§2.1.2) with Take it
    back, the game's skip and Reset turn in the actions row, and a drop banner over the mirror
    when the phone falls off the Wi-Fi; `DeviceModeSurface` is the deck's Tablet | Phones group.
-   **The TV's join card** (`PlayerJoinCard`, SETUP only). The QR the phones scan, in the lobby's
    top-left corner where the status pill sits (§2.2.1), in the same warm glass and reveal. A
    card rather than a pill because a QR must read from the couch (about 220px at 1080p), lying
    on its side in the strip beside the wordmark: the code on a white plate with its own quiet
    zone, then "Join on your phone", "Scan, then tap your face" and the "n of m in" count in
    `primary`. Every width is in `vw` so it keeps clear of the wordmark at any panel size. Only
    the laptop's display holds the join token, so a display opened anywhere else draws no card.

### 2.3.2 Guest Portal (wingnight.tv, pre-party)

The signed-in pages on wingnight.tv (SPEC.md "Before the party"), drawn by the teaser's front end
(`PortalShell`, `PortalProfile`, `PortalAdmin`, `PortalSignIn`) over the portal Worker's API.
Mockup: `apps/client/public/mockups/guest-portal/`. Phone portrait first (390 wide) and allowed
to scroll: it is a form a guest fills in, not a show, so §2.2's no-scroll rule is the TV's, not
its.

-   **The Hearth, without the show.** Every section is a warm-glass card with an `ember`
    hairline along its top (the teaser landing's card). Numbers are Barlow Condensed. No flame,
    no parade, no countdown: the motion budget stays on the landing. Buttons are the house flat
    primary with an edge — solid `primary` for the one next thing, glass outline for the rest.
-   **A head is always on a bird** (`PortalHeadBird`, in the studio and Brad's head gallery
    alike), never a bare picture: the bird is what the guest will be on the TV.
-   **`/me`** — "Hey, Rob." under a "Your seat" eyebrow, then three cards. *Your head*: the bird
    on a heat-lit stage, a status pill (No head yet / Photo ready / Preview / Your head), take a
    selfie or pick a photo, Paint my head, then Keep this one or Try again, "Tries left 3 / 5" in
    the score face, Remove my photo, and the privacy line in plain words (the photo goes to
    Gemini and is deleted once a head is kept; the head is shown on the TV). *Your team*: a tile
    per team — the wordmark over the team's colour, the members who already picked as small
    heads on birds, and "3 of 4 seats" in the score face. The picked tile is ringed `primary`; a
    full tile is dimmed with "Full"; once picks are closed the card says "Teams are set." and the
    tiles are inert. A tap saves the pick, and the bird in the studio above repaints in that
    team's kit and in the outfit the guest built for that team's genre — a costume change. The
    members on a tile wear their outfits too (kit only: a row of Stages reads as puddles). *Your
    bird*: the dressed bird small on its stage beside one line in the show's voice of what it
    has on ("Battle vest, leather sleeve and Flying V." / "Bare. The silhouette's doing all the
    work."), and **Open the wardrobe**. Before a team: "Pick a team to open its wardrobe."
-   **`/me/wardrobe`** (mockup `mockups/cast/wardrobe-picker.html`; research
    `docs/research/bird-wardrobe.md` §2.5) — a page of its own so the phone's back button leaves
    it; the team's name is the eyebrow over "Dress for the parade". From the top: the stage card
    (the bird large with its photo head, idle, on its Stage, in team colour; tap it to play its
    Move; a *TV size* pill swaps it for a dark strip of the bird at 130px, blurred as from the
    couch, and 76px kit only, as in a game), the status line, and a sideways row of 🎲 **Dress
    me** (solid primary) then the team's Looks (glass, the worn one ringed). Then the rail: a tab
    per slot the genre has (no Boots on country), a `primary` dot on each filled one, sticking to
    the top of the screen over `bg` while the grid scrolls; a kit-or-showpiece line; a
    three-across grid of square tiles, **None** first, each tile the guest's own bird wearing
    that item, cropped square to the slot's region (a Top or Sleeve tile without the Prop across
    it), "All teams" on a shared item, the worn tile ringed `primary`; and, when the worn item
    has more than one style, a row of round swatches in the style's own paint. Every tap saves at
    once, no Save button; the status line names what was tapped ("Flying V.", "Top off."). Last,
    *Your team in the parade*: every teammate who has picked, dancing on a steady beat in what
    they wear now, and the line that changes reach the TV at Brad's last pull.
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

# 3) Layout System

## 3.1 Grid Strategy

There is no shared column grid. The host's anatomy is §2.1.1 (§2.1.2 during a takeover), the TV's
is §2.2 and §3.2, and each surface lays itself out inside those.

Maintain 8px spacing rhythm.

## 3.2 No-Scroll Display Layout Pattern

-   **Root:** `min-h-[100dvh]`, `flex flex-col`, `overflow-hidden`
-   **Main:** `flex-1 min-h-0`, centered content, a stage-local context row (round + phase) when
    needed
-   **Footer:** the standings snapshot, drawn as the deck (§2.2.2) — fixed height for the night,
    so the stage above never reflows

## 3.3 Radius Scale

Three steps and a pill: `rounded-md` / `rounded-xl` for a control (a shell control is `md`, a
takeover control `xl`), `rounded-2xl` for a panel or card, `rounded-full` for a pill or dot. No
arbitrary radii (`rounded-[1.75rem]` and the like). A shape that is not a box (an oval glow, a
timer tip) is not on the scale.

------------------------------------------------------------------------

# 4) Typography

Display: no fixed `text-*` steps. A TV size is a `clamp()` set against §4.1's minimums, and every
clock and score is `font-score` with `tabular-nums` (below). Keep supporting copy concise and
scan-friendly.

Faces by role, all bundled under `apps/client/public/fonts` and preloaded by the TV, so the Mac
and the Android tablet draw the same letters. There is no `font-mono` and no `font-serif`: an
unbundled face falls back to whatever the system has, which differs between the Mac and the
tablet.

-   **`font-score`** — Barlow Condensed 800. Every clock, score and point: the eating clock, the
    deck, the marquee's pending points and figures, the result plaque's points. Condensed, plain
    zero. Its figures are tabular only with `tabular-nums`, so `font-score` is never written
    without it.
-   **`font-voice`** — Playfair Display 700 italic. A line spoken to the room: an answer
    revealed, a name called up to take the tablet, a game's title card. That role is the
    licence, and it is why JOUST's and SCHLONIC's intro titles and handoff names keep it; a label
    (JOUST's host lane plate) is not a voice and is the house sans.
-   The house sans for everything else; the marquee's `font-marquee-*` pair (§2.2.4) and the
    genre faces (`docs/team-identity.md`) as they are.

Host:

-   Section titles: `text-xl` to `text-2xl`
-   Interactive rows: `text-lg`+

Labels: small caps labels come from the design system's tokens rather than being hand-typed —
`takeoverLabel` on the tablet (0.7rem floor), the marquee's readout and `stageStatusLine` on the
TV. A TV size is always a `clamp()` (no fixed `text-6xl`), and a label's clamp tops out at or
above ~1.2rem so it reaches §4.1's minimums at 4K.

## 4.1 4K Display Baseline (TV-First)

-   For 4K display routes, treat these as practical minimums:
    -   Section titles: ~36px+
    -   Step labels / phase labels: ~22px+
    -   Card titles: ~24px+
    -   Supporting card metadata: ~18px+
-   Use `clamp(min, viewport-scaling, max)` for display typography and key media sizes.
-   The 4K baseline should drive sizing decisions; lower resolutions should scale down without
    clipping or overlap.

------------------------------------------------------------------------

# 5) Emotional Phase Guidelines

In the order the night runs them.

## 5.1 EATING

-   The timer must be the most visually dominant element on the TV.
-   Timer in `primary` (orange)
-   Under 10 seconds: subtle heat pulse using the `heat` token (§8)
-   Background remains dark

## 5.2 MINIGAME_INTRO

-   Bold
-   Dramatic
-   High contrast
-   `primary` accent allowed
-   Opens the round as well as the turn, so the first briefing of a round carries the weight of a
    round opener. There is no separate round-intro screen.

## 5.3 MINIGAME_PLAY

-   Clear active team highlight
-   Minimal distractions
-   Focused layout
-   **The last ten seconds are the largest, loudest thing on the TV.** For a clock-paced game
    (GEO, DRAWING, EMOJI_CHARADES) the marquee's line turns `heat` and pulses, and its digits
    pill (§2.2.4) turns to `heat` and grows to more than twice its size — past the team's name,
    the bare seconds ("9", never "00:09") beating once on every tick — while the TV's speaker
    ticks each second and sounds a buzzer at zero, where the line is out and the pill reads TIME!
    in the same grown tube. It grows in place, in the marquee's meta cell: no overlay, no reflow
    of the game under it, nothing new for a game to reserve against. Reduced motion drops the
    beat, never the size, the colour or the sound. Host-paced games have no clock and get none
    of this. Mockup: `apps/client/public/mockups/minigame-marquee/09-last-ten-seconds.html`.

## 5.4 FINAL_RESULTS

-   Winning team highlighted with `gold`
-   A tie at the top crowns nobody: sudden death decides the champion, so the deck reads "Tied"
    on the level bays (never "Winner" on all of them) and the stage names each contender in its
    own wordmark under "It's a Tie" in `primary` — not `heat`, which is urgency, and not `gold`,
    which waits for the champion.
-   Optional subtle celebration effect
-   No rainbow or multi-color explosion

------------------------------------------------------------------------

# 6) Components (Preferred Patterns)

-   **Buttons:** one dominant primary action per screen; secondary actions grouped. On a
    takeover they are the shared tokens (§2.1.2, "Takeover controls").
-   **Cards:** `surface` or `surfaceAlt` background; subtle borders only (no heavy outlines).
-   **Standings:** the deck (§2.2.2).
-   **Clocks:** the marquee's clock slot on the TV (§2.2.4) and the takeover's `clock` slot on
    the tablet (§2.1.2). Escalation is §5.3's last ten seconds and §8's `heatpulse`.
-   **Results:** the result plaque (§2.2.5).

------------------------------------------------------------------------

# 7) Accessibility & Ergonomics

-   High contrast ratios
-   Large click targets
-   Clear labels with icons when appropriate
-   Never rely on color alone for state

------------------------------------------------------------------------

# 8) Motion & Feedback

Use motion sparingly.

Allowed:

-   Subtle fade transitions between phases
-   Light pulse for low timer
-   Small highlight animation when scores update
-   Subtle low-frequency ambient motion on setup/idle display surfaces when it improves
    perceived liveliness and avoids distraction
-   Display surfaces with ambient motion must provide a reduced-motion fallback
    (`prefers-reduced-motion`) that disables non-essential infinite animations.

Avoid:

-   Constant motion
-   Background animations
-   Long transitions

A game's play — a flight, a run, a replay — is the game, not ambient decoration, so the
infinite-animation rule does not bite there; under `prefers-reduced-motion` a display shows how
it ended without the motion (§10).

One of each:

-   **Phase entrance.** Every TV stage mounts inside one wrapper keyed by stage mode and fades in
    with `stage-enter` (400ms, ease-out). No stage cuts hard and none picks its own duration; a
    stage's own staged beats still play inside the fade.
-   **Urgency.** A clock in its last seconds throbs with `heatpulse` (a 4% scale beat) on the TV
    and the tablet alike — a scale beat, never an opacity blink. Both keyframes live in
    `packages/surface/src/keyframes.css`.
-   **Scene beats.** FAPPY and SCHLONIC share `scene-enter` and `scene-callout`.
-   A staggered animation folds its delay into the shorthand
    (`[animation:pulse_2s_…_0.3s_infinite]`): a separate `animation-delay` next to `animate-*` is
    overwritten, which leaves the staggered pieces pulsing in lockstep.

------------------------------------------------------------------------

# 9) Cast (shared character system)

Every rostered player has a little hen that recurs across the show: in the lobby parade, in the
lineups, on phones and as the figure in every arcade game. The drawing lives in `@wingnight/cast`
— its own package, so the minigames can draw the cast too and there is exactly one hen in the
repo — and the look resolves from the player *name* (`resolvePlayerAppearance`), so Brad is the
same character every night regardless of roster order. The candidates that lost to it are kept in
`apps/client/public/mockups/cast/`, and `mockups/cast/rig.html` is the shipped drawing taken
apart: its parts, pivots and every pose as a filmstrip.

The package exports the bird two ways: `<Character>` for a page, which wraps it in its own
`<svg>`, and `<CharacterFigure>` for a surface that has an SVG already and wants to place the
bird in it as a bare `<g>` under its own transform (JOUST's lane, §10.7). It also owns the
`teamA`–`teamH` class table, so a team's bird, its standings dot and its row edge all come off
one table and can never drift onto different hues.

Which of the eight colours a team gets is the theme's call, not the cast's: `resolveTeamThemeById`
(`docs/team-identity.md`) weighs the genre kit, an authored `color` and the cross-team collision
pass, and every surface — TV and host tablet alike — reads the resulting map. The cast keeps a
bare id hash for the one case with no seating list in reach, painting a bird
(`resolveCharacterFillClassName`); it is deliberately not exported otherwise, because a surface
that reaches for it paints the host tablet in colours the TV disagrees with.

## 9.1 The Bird

-   **One colour per bird.** The whole silhouette (tail, body, wing, neck, head, comb) is the
    player's team accent (`teamA`–`teamH`, so it matches that team's standings dot); unassigned
    players are `mutedWarm`. Faces are two white eyes; beak (two mandibles), wattle and legs are
    `primary`, outlined in `bg` so they hold on an orange team. The face, the beak and the wattle
    belong to the drawn head alone; a costume head wears none of them (§9.3). A 2-unit `bg`
    stroke separates the silhouette from the flame glow. The one shade the bird gets is that
    same ink at a fifth (`fill-bg/20`) in a crescent along the belly, so the body reads as round
    and no second hue is spent; the far leg is the near one at 70%, so two legs read as one
    behind the other.
-   **Character fills are content, not chrome.** Like the DRAWING inks (§10.3) they are exempt
    from the §0.1 two-accent budget, and using team tokens as a character's identity colour is
    an identity use like the standings dot, not a timer/status/CTA use. No skin tones, no new
    colours.
-   **Silhouette first.** Three bodies, three combs and two tails, and a neck so the head has
    somewhere to be; no detail below the illustration spec's 3% floor. Names are never lettered
    under a character on the TV.

## 9.2 Rig and Poses

**It is a rig, not a picture.** The hen is six parts drawn back to front — tail, far leg, body,
near leg, wing, head with its neck — and each is wrapped on its own pivot (`CHARACTER_PIVOTS`:
tail root, hips, shoulder, neck base) so a pose is a rotation per part and never a redraw. The
figure takes a `pose` (`CHARACTER_POSES`):

-   `still` — the default, and what a surface that drives the parts itself asks for.
-   `idle` — breathing, the tail with it, a double peck every four seconds.
-   `walk` — legs ±30° about the hips half a stride apart, a bob on every footfall, the head
    nodding against it, the tail swaying, the wing tucking.
-   `fly` — both legs tucked back, no loop.
-   `dance` — the player's own move (bounce, headbang, flap or shuffle, seeded off the name like
    the body) as two states of its parts that a `data-beat` toggle on a `group/beat` ancestor
    transitions between, so it is on the room's beat and not on a clock (§9.7).
-   `ride` — the skate stance SCHLONIC stands on its board (§10.9): both feet flat on one line
    fore and aft, the legs redrawn bent and everything above the knees sunk by the shape's own
    crouch, the wing held out and the head up. Static, because a surface riding the bird along
    a zone moves the whole figure; `CHARACTER_RIDE_STANCE` says where the feet and the deck are,
    so a surface can lay a board exactly under them.
-   `peck`, `hurt`, `ko` — BRAWL's three (§10.11). `peck`: the head and neck thrust forward and
    down past the beak's own line, the wing swept back, the back leg driving — the commit a room
    sees before a goon does. `hurt`: the head thrown back, the wing flung up, the legs splayed
    fore and aft as the bird skids. `ko`: flat on its back, the head along the street, the wing
    limp, the feet in the air.

`fly`, `ride`, `peck`, `hurt` and `ko` are static: the sim says which one a frame is and the
surface swaps the pose rather than waiting on a loop.

**The stance layer.** BRAWL's three poses also turn the whole figure as one about its foot
(`CHARACTER_STANCE_PIVOT`), in a `<g data-character-stance>` wrapped around it — the peck leans
into the strike, the hurt rocks back on its heels, the ko rolls over and is lifted so its back
lies on the line its feet were on. No part turning about its own pivot can say that, because the
parts are siblings and a leaning body would leave its head behind. A pose without a stance
(`styles.stances`) is not wrapped at all.

**Two clocks.** A dancing bird moves on the beat, and on a **jig** under it — quick feet at a
tempo of its own, a hop, a tail or a wing going its own way (`danceJigs` next to the figure,
`cast-jig-*` keyframes). Each part is wrapped twice for it, because one element carries one
transform and the beat is already using the inner one. The beats are `cast-*` keyframes in the
client's `index.css`; which part carries which beat in which pose is the `poses` table next to
the figure. Every beat is `motion-safe`: a room that asked for less motion gets the bird standing
still.

**The wing** is drawn with three feather tips on its trailing edge and hangs from the shoulder at
the front of the body, so a flap about `CHARACTER_PIVOTS.wing` lifts the tip. A surface that
beats or aims the wing itself draws the figure wingless and puts `<CharacterWing>` on a layer of
its own (FAPPY's wingbeat, JOUST's reach for the band).

## 9.3 Costume Head

An `avatarSrc` on the player is worn as the bird's own head, and worn **bare**: the image
replaces the drawn head circle and eyes, and nothing else of the chicken's head is drawn — no
comb planted in the player's hair, no beak or wattle poking out from behind a cheek, and no prop
across the face (§9.6). A generated head already has its own hat, glasses and beard, and a second
set fighting them reads as two heads on one neck. Everything below the chin is still entirely a
bird, which is where the joke lives.

-   It is a **bobblehead** (44 tall on a 72-tall bird): at party distance the face is the
    identity, and a coin-sized one reads as "a face" rather than whose.
-   A filter dilates the image's alpha into a `bg` halo, the stroke an image cannot take.
-   The contract is that `avatarSrc` is a head with a real alpha silhouette — hair, beard, chin,
    nothing below — which is what `pnpm import:avatars` writes: it generates on a magenta key,
    flood-fills the key out from the border (so the dark line art inside the face survives) and
    crops to what is left. A photo or a boxed sprite in that field renders as a rectangle on a
    neck, on purpose.
-   The head file lives in the night pack (`~/wing-night-content/local/assets/avatars/`), not in
    the client's `public/`, and `avatarSrc` names it pack-relative (`avatars/rob.png`). The
    server serves it at `/content-assets/<path>` and `resolveContentAssetSrc` addresses it
    against the server origin — the TV is a different origin, so a root-relative head URL 404s
    there. Until that origin resolves (one paint), the bird wears its drawn head rather than
    nothing.
-   The one palette departure is flat skin and hair tints, which a face needs.

## 9.4 Genre Carriers

A team's `genre` (`teams.json` in the night pack) is stated ONCE, and which way depends on the
genre.

-   **Most are carried by the bird's own SHAPE** (`resolveTeamSilhouette`): metal, punk and rock
    are `spiky` (jagged comb, pointed tail, cut feather edges, a dorsal ridge), country is
    `broody` (settled low, belly near the floor, legs all but gone) and disco is `preener` (tall
    and chesty, a high sickle tail). The three sit on one axis — spiky at one end, squat at the
    other — so a new genre is placed on it rather than drawn from scratch.
-   **Pop is the ORIGIN of that axis, not a point on it**: "smooth, round, upright" describes the
    stock bird, so pop carries itself in motion instead (`TeamTheme.dance` — pop is the team
    whose birds bounce) and keeps the star shades for a player with no generated head.
-   **A team is never both shaped and handed a genre prop** (§9.6); the two are the same
    statement a few units apart and the prop wins an argument nobody wanted. That rule is about
    the team's carrier, not a player's own outfit (§9.5), which any bird wears on any shape. A
    genre with neither keeps the stock bird, whose body, comb and tail come from the player's
    own name hash.

Shape beats a prop because of arithmetic: one bird is 76px on a 1080p TV, a prop is a few pixels
of that, and anything that crosses a player's photographed face is dropped outright. A silhouette
has neither problem. The shapes may change freely but `CHARACTER_BOX`, `CHARACTER_FOOT`,
`CHARACTER_HEAD_CENTRE` and `CHARACTER_PIVOTS` may not: JOUST stands the bird on a physics pin
and FAPPY beats its wing on its own layer. Two things carry a silhouette and neither is the
obvious one — the TAIL does most of the work (the only organ with no head, leg, wing or
photograph competing for its space), and the BELLY LINE is the leg dial, since the hip pivot and
the foot are fixed but dropping the belly from y=56 to y=68 swings visible orange from 15 units
to 3. `spiky` is the one place the house line style bends: its outline is mitered, because a
2-unit round join blunts a point by a unit and at 76px a unit is the whole point.

## 9.5 Outfits

A bird's clothes are the player's own: picked in the guest portal's wardrobe (§2.3.2) or authored
as `outfits` on a player in `players.json`, kept per genre and drawn for the team the player is
seated on. The vocabulary — seven slots, the catalogue of items, each item's authored styles
(`ink`, `white`, `team`, `gold`) — is `packages/shared/src/outfit`; the drawings are
`packages/cast/src/Character/Outfit`, and `CharacterFigure` lays them in as `OutfitLayer`s
between its own parts, so an item rides the rig through every pose.

-   The **kit** (`top`, `sleeve`, `tail`, `boots`) rides the bird everywhere, minigames included.
-   The **showpieces** (`prop`, `stage`, `move`) are drawn only where the bird is on show
    (`showpieces` on the figure: the lobby parade, the lineups, the portal, a player's own
    phone), because a prop in a game reads as a weapon, a game owns its ground and a sim owns the
    pose.
-   An item's gold style paints `wardrobeGold` (§0.1), never `gold`.
-   An id the catalogue does not know is skipped, not an error.

How it was built: `docs/bird-wardrobe-build-plan.md`.

## 9.6 Team Apparel

The team's genre prop, as distinct from a player's outfit — what is left of props after the
silhouettes: `hat`, `shades` and `medallion`, drawn from the palette the bird already has
(`text`, `bg`, the team colour) and placed off the head's anchors (`Character/geometry`). Only
pop's shades are mapped to a genre today; the other two are drawings kept in the vocabulary, not
assignments. There is no `collar`: a dark studded band under a chin read as a necklace rather
than as metal, and metal is shaped now.

Three rules hold for any prop added later:

-   **A prop that sits ON the head — the hat and the shades — is dropped on a costume head**, so
    a genre carried only by one of those reads by colour alone.
-   **A prop must fit INSIDE the body at the anchor it hangs from.** `head.cx` is the HEAD's
    centre, not the chest's, and the silhouette's right edge at the shoulder line is only x≈59;
    a prop reaching x≈69 hangs off the bird's edge into the background.
-   **No pointed light shape goes near the beak**, whichever way the points face and whatever is
    behind them: that is a mouth full of teeth from across a room. The rule is a radius, not a
    colour — within ~16 units of the head centre, a point reads as a tooth.

## 9.7 Lobby Parade

On SETUP the cast parades at the foot of the stage (`SetupStageBody/CastParade`), `z-1` behind
the lobby content and above the flame, exactly as the embers do.

-   **Two teams at a time.** One walks in from the left edge and one from the right (the cast's
    `walk`, each bird facing the way it goes), they dance facing each other for fourteen
    seconds, walk back out their own edges, and the next pair walks in. An odd last team dances
    alone; players seated nowhere yet parade as a group of their own in `mutedWarm`, so nobody is
    missing while the host seats the room.
-   **Nothing fades.** A bird is on the floor or off the edge, and the walk on and off IS the
    group's transform transition (`resolveParadeFrame` is the pure timeline; its beats and the
    transition length are one number in two places).
-   **The huddle jostles.** Once a pair is on the floor every bird also bounces off its feet on a
    layer of its own inside the mirror (`cast-jive`, the bird's own period and phase, pivot on
    the floor) over a pool of shade that stays on the floor while it does (§2.2.2); walking on
    and off, that layer is still. A team is a huddle — birds overlap a little — so six fit a
    half of the floor.
-   **Size.** A bird stands ~12vh tall (about 130px at 1080p): the head is the identity and the
    costume head is a bobblehead, so anything shorter turns faces back into coins.
-   The intro and host lineups (`TeamLineup`) stand in `idle`; JOUST's rack stands `still`.
-   **No two birds are the same bird.** A floor where every hen lands the beat on the same
    millisecond with the same feet reads as a chorus line, not as a party, so each one carries a
    **groove**: its footwork tempo and phase, its bounce period and phase, and how late it lands
    the beat (`resolveCharacterGroove`, eight CSS custom properties). They are three short
    tables drawn independently off three bit ranges of the player's name hash — a hundred-odd
    grooves out of fourteen lines, and stable, so Brad dances Brad's dance night after night and
    reordering the roster reshuffles nothing. Custom properties inherit, so a surface hangs the
    groove on whatever it wraps a bird in and every part of the drawing reads it; the cast's own
    shorthands carry house fallbacks, so an ungrooved bird still walks and dances properly. The
    walk reads them too — a team arriving together does not drum its feet in unison.
-   **The dance is on the beat.** The display taps its one `<audio>` with a Web Audio analyser
    (`DisplayBoard/useBeatClock`): the low band's energy against its own last two-thirds of a
    second picks out the kicks (`createBeatClock`, pure and tested), and every kick flips
    `data-beat` on the display root (`group/beat`). A dancing bird's parts answer that through a
    CSS transition, so the room's own music is what moves them and the whole floor lands each
    step within a beat of each other — every bird on the same kick, none of them on the same
    millisecond. Before the room has tapped, or when the host pauses, a 120 BPM metronome keeps
    it alive; the real beat takes back over the moment it is heard.
-   **The tap has two requirements and one trap.** For the analyser to hear anything the server
    sends `Access-Control-Allow-Origin` on its media routes and the element is
    `crossOrigin="anonymous"` — without both, the graph is tainted and the ROOM goes silent, not
    just the birds. The tapped element is never released: it can be tapped once, and its sound
    only reaches the speaker through the graph.
-   It is §8 ambient motion: `prefers-reduced-motion` parks the first pair on the floor and
    stops the clock.

## 9.8 The Schlong

The package also owns the other recurring character, the schlong that JOUST fires (§10.7) and
FAPPY stands at its gates (§10.8): `resolveSchlongPaths` draws one along any spine (physics
bodies, or a bend a surface made) and `resolveSchlongFace` puts the face on it, so the two games
are one creature and neither has a copy that can drift.

------------------------------------------------------------------------

# 10) Minigame Surfaces

One section per game: what it looks like, what is on the TV and what is on the tablet. How a game
plays and scores is its spec's business (`docs/minigames/README.md` lists them); a number appears
here only when it is a size, a colour, a duration or a place on a screen. The host-judged games
come first (§10.1–§10.6), then the arcade games the tablet is passed around for (§10.7–§10.10),
then the crew games played from phones (§10.11–§10.12).

**What every game shares:**

-   **The same chrome.** On the TV: `<NeonMarquee>` (§2.2.4) with the game's `displayName` as
    its kicker, the stage, one `stageStatusLine`, and `<ResultPlaque>` (§2.2.5) when something
    is decided. On the tablet: one of the two takeover layouts, with the shell's `rail` and
    `clock` forwarded untouched (§2.1.2). A game types no z-index outside its body, no `isolate`
    on a Canvas body and no dock gutter.
-   **Gold arrives with the shared chrome** — the neon sign, the pending points, the plaque's
    points. That is the marquee's standing exception to §0.1's "winner moments only". A game
    that uses gold anywhere else says where in its own section.
-   **Content is not chrome.** A scene's world, DRAWING's inks, EMOJI's emoji and the cast's
    fills are drawing content: exempt from the two-accent budget, and never borrowed by a frame,
    a plaque or a button (§0.1, "Scene art").
-   **One city, drawn once.** The arcade games and Streets of Barrie are set in Barrie. Its landmarks — downtown's
    skyline, City Hall and its spire, the twin waterfront condos, the Spirit Catcher, Dunlop
    Street's fronts, the Queen's Hotel, Souldiers Skate Shop — are bare `<g>` components in
    `@wingnight/scenery` that take a palette, so each game says only what its hour makes them.
    The hour is how the room tells the games apart from the sofa before a word is read:

    | Game | Hour | Place |
    |---|---|---|
    | SCHLONIC (§10.9) | a pale summer morning | Dunlop Street |
    | FAPPY (§10.8) | a golden August afternoon | downtown's rooftops |
    | JOUST (§10.7) | purple dusk | Centennial Beach |
    | MOUNT (§10.10) | the light going | the waterfront |
    | BRAWL (§10.11) | after dark, the lamps lit | Dunlop Street to the beach |

    BORDEN (§10.12) is the one scene that is not the city: an army base at night.

-   **A backdrop is where you are, never what you look at.** It is hazed, flat and kept to
    middling values, so every figure is lighter or darker than anything behind it.
-   **Every figure is the cast** (§9): the player's own hen, in their head, team colour and kit.
-   **A moving scene is built once and slid.** Scrolling layers move by a composited transform
    and are never repainted in flight; nothing in a scene is React-driven per frame. That is
    also what keeps a costume head's halo filter rasterised once.
-   **The TV is the speaker.** The tablet is silent beside it.

## 10.1 TRIVIA ("Question Card")

TRIVIA has no scene, no arena and no artwork: the whole surface is one question set as large as a
1080p TV will carry, under the marquee the rest of the show wears. Its language is what it
refuses to draw.

-   **The question is the surface.** It is `clamp(2.8rem,6.5vw,8rem)`, black weight, balanced
    across at most 22ch, with a short `primary` rule under it and nothing else on the stage. At
    1920 the 22ch cap is never the binding constraint — the line box is, so the question is
    width-bound rather than height-bound and re-centres into whatever height the marquee leaves
    instead of shrinking or truncating.
-   **Marquee:** "Trivia" as the kicker, the team under it, and the turn's remaining questions
    in the readout slot.
-   **The team is named once**, on the marquee. The question carries no "On the clock: …"
    caption: a fact the room can read twice on one canvas is duplication.
-   **The budget is the clock.** TRIVIA is host-paced and has no timer, so the questions
    remaining in the marquee's readout are the room's only sign of how much turn is left. At
    zero the readout changes words to "Turn complete" *and* changes colour to `primary`, because
    at TV distance a wording change alone is not an event. The last question stays on the wall
    under it — it is nobody's to answer, and clearing it would leave the room staring at
    nothing.
-   **A question with choices** (SPEC.md "Mini-Game Content") puts them under the question as a
    row of lettered glass tiles, unmarked, and the question steps down a size
    (`questionWithChoices`) so both fit a 1080p stage. The team calls its pick out loud; nothing
    on the TV marks the answer. The tablet's card lists the choices under the answer, the answer
    ticked (`ChoiceKey`), and the host rules with CORRECT or INCORRECT as on any question.
-   **The TV's counter is not the tablet's.** The host's counter is operational ("3 questions
    left" — what is still his to run); the TV's is the room's ("3 questions to go"). SCHLONIC
    splits the same counter the same way, and each surface's `copy.ts` owns its own words.
-   **Host layout: `<TakeoverStage>`, no deck.**
    -   `counter`: the questions still to run. It disappears once the turn is spent, because the
        turn-complete panel already says so.
    -   `clock`: draws nothing (`timerKey: null`).
    -   The body: the question card, edge to edge — `flex-[3]` question over `flex-[2]` answer.
    -   `actions`, the foot row: **CORRECT before INCORRECT**. They are never in the body, where
        a long question pushes the last button under the corner dock.

## 10.2 GEO ("Map Theatre" + "Map First")

GEO wears the same kit as every other game: house sans, house cards, a dark chart as its arena.
Directions: `apps/client/public/mockups/geo-display/03-map-theatre.html` and
`geo-host/02-map-first.html`. Spec: `docs/minigames/geo-spec.md`.

-   **Not a costume.** The vintage-expedition "Field Journal" look (serif type, gold double-rule
    frames, sepia tiles, a rotated polaroid, rubber stamps) was retired: it was the only game
    dressed as something else, and on a dark TV the sepia basemap read as a white rectangle. No
    `font-serif` anywhere on these surfaces, no `gold` framing, no rotation, and nothing that
    reads as paper.
-   **Accents:** `gold` only on the marquee; `primary` for the live mark, the CTA and the points
    tile; `success` functional on the answer pin.
-   **Dark map tiles.** OSM only publishes a light basemap, so the tile pane is inverted and
    hue-rotated back (`.geo-map-dark` in `index.css`, applied via `client/mapTheme`). A second
    tile provider was rejected: a LAN party may not be able to reach one. Under the tiles the
    map frame is `mapGround`, the inverted basemap's own ocean, so a tile still loading shows the
    map's dark rather than a grey hole. It is the Leaflet container's own background too
    (`.geo-map-dark.leaflet-container`), because Leaflet paints that container `#ddd`.
-   **Leaflet's own chrome never ships.** `zoomControl` is off on both surfaces — its white
    browser buttons are foreign furniture. The tablet draws its own control strip instead, and
    the required OSM attribution is restyled rather than hidden.
-   **A graticule under every chart** (`GeoGraticule`, every 30°, white at 24%, in a pane that
    takes no pointer). It is what a chart with no route to the OSM tiles still shows on its
    `mapGround`, and a tap on it still lands. The offline degrade path is said in one glass line
    on every chart, and goes the moment a tile loads again: the tablet's centred just under the
    chrome row, clear of the rail and the photo plate ("No map tiles on this Wi-Fi — tap your
    best guess on the grid"); the TV's a pill across the top of the arena in the marquee's
    readout type ("No map tiles tonight — the pins land on the grid").
-   **Display — "Map Theatre".** The marquee carries the team and pending points, "Geo", then
    the photo counter and the clock (GEO is one of the three games with a play timer). Under it
    the dark chart is the arena for the *whole* turn, not just the reveal. The photo rides in a
    corner card bottom-left; the live status pill, then the reveal plaque and pin legend, ride
    bottom-right. The room watches the pin land while the table argues
    (`GeoMinigameDisplayView.currentGuess` carries the team's in-progress pin to the TV; the
    answer coordinates stay host-only until the guess is locked in), and the reveal is the
    answer pin appearing and the map closing on the pair.
-   **One pin, the tablet's.** GEO is played on the tablet alone: the team argues, one hand
    drops the pin, the TV shows it land, and the host locks it in.
-   **The reveal happens on the chart the team just pinned**, on both surfaces — the tablet does
    not swap its map out for a verdict panel. Reveal stats are stat tiles on the tablet (an `Off
    by` tile and a `primary` `Points` tile) and the house result plaque on the TV ("Off by", the
    distance and the points). The number and its unit come from `client/formatGeoDistance`.
-   **Host layout: `<TakeoverCanvas>`** — the layout was drawn from this game.
    -   `counter`: the photo counter.
    -   `clock`: drawing, `geoSeconds`.
    -   The body: the chart, edge to edge, with the photo card an absolutely-placed plate inside
        it. The plate is body content, not chrome — it is the question the host reads out. An
        empty bank or a photo that has not landed yet draws a waiting note *in the body* rather
        than dropping the takeover, so the rail and the clock stay on the tablet through the gap.
    -   `actions`, bottom-left: the turn's one `primary` CTA with the tap instruction beside it.
    -   `readout`, bottom-right above the dock: the reveal tiles.
-   **The map frame keeps an `isolate` of its own**, one level inside the body. Leaflet parks
    its panes at z-400 and this map's control strip at z-1000, and without a stacking context
    around the frame those layers paint over the plate that is their sibling. It sits inside
    Band 0, where §2.1.2 permits a game any z-index it likes.
-   **Quick views** are house glass on the right edge with the zoom buttons — `World` and
    `Barrie`, because the night's photos are either around the home town or nowhere near it
    (`leafletConstants`). The right edge and vertically centred, because both right-hand
    corners are spoken for: the chrome row runs across the top and the dock owns the bottom.
    Leaflet's attribution is shunted left of the dock for the same reason — a credit OSM's
    licence requires may not sit under the circle.

## 10.3 DRAWING ("Showtime Easel")

An easel silhouette under the marquee, in the same materials every other surface uses.
Directions: `apps/client/public/mockups/drawing-host/05-easel-deck.html` and
`drawing-display/06-easel-grand.html`. Spec: `docs/minigames/drawing-spec.md`.

-   **Materials.** `surfaceAlt`/`surface` panels behind `gold` borders for both easel frames —
    this game's own use of gold as a framing accent, beyond the shared chrome. What carries
    "easel" is the *silhouette* — the framed board and, on the TV, the splayed legs — not
    timber: the mockups' wood gradient and brown marquee were dropped for house tokens.
-   **The chalkboard** (`#0E2624` family with a faint 30px grid) is the one scoped material: it
    is the drawing content surface, shared pixel-for-pixel by tablet and TV, and chalk needs
    slate to read against.
-   **Ink palette** — drawing content: chalk `#F3EEE2`, plus `#F97316` (primary), `#EF4444`
    (heat), `#FBBF24` (gold), `#06B6D4` (teamB), `#84CC16` (teamC). Strokes render with a soft
    same-color glow.
-   **Both canvases keep a fixed 16:10 aspect ratio** (JS letterbox fit, not CSS
    `aspect-ratio`) so normalized strokes render identically on tablet and TV.
-   **Verdicts** are the shared `verdictButtonSuccess` / `verdictButtonDanger` with check/cross
    icons on the tablet and the house result plaque on the TV.
-   **Host layout: `<TakeoverStage>`, no deck.** The board is the one body on the tablet the
    host both reads and presses, every pixel of it, so nothing may float over it (§2.1.2). Three
    rows and nothing else:
    -   `counter`: the prompt, then the pending points. The prompt is not a count, but it is the
        turn's one glance-at-without-acting read, and the rail row is where it is free. Keep it
        to one line; a wrapped prompt is paid for in board area.
    -   `clock`: drawing, `drawingSeconds`.
    -   The body: the ink palette as a vertical rail down the left, the board taking the rest.
        The booth's own name sits at the head of the palette, the one place on this surface
        where a sign costs the board nothing. The empty-bank note and the transient result pill
        float over the board rather than holding rows.
    -   `actions`, the foot row: undo/clear/skip, then **Correct before Nope**. A bare row at
        the 44px touch target, not a panelled toolbar.
-   **Columns are free here; rows are not.** The board letterboxes to 16:10 against the
    *height* the rows leave it, so every vertical pixel of chrome costs 1.6 pixels of board
    width, while side width is slack the board was never going to use. No second toolbar row,
    no wrapped rail, no prompt card of its own, and no control column: a deck beside the board
    costs it ~40% of the tablet for controls pressed a handful of times a turn.
-   **Display:** the marquee ("Drawing", the team, the pending points, then the clock and its
    burning line), then the easel with splayed legs and a status line beneath it.
-   **The TV canvas is read-only and answer-safe**: prompt text appears only in the post-result
    reveal plaque. During the reveal the display holds the finished sketch on the board, dimmed,
    until the reveal window expires. The host gets the same result as a transient pill floated
    over its own board, not a row in the layout.

## 10.4 EMOJI_CHARADES ("Stage")

The "Hybrid" host direction (`apps/client/public/mockups/emoji-charades-host/04-hybrid.html`) and
the "Stage" display: the last six emoji of the clue, big, standing on their own under the
marquee. Spec: `docs/minigames/emoji-charades-spec.md`.

-   **Emoji are content.** Full-colour unicode, exempt from the accent budget. The chrome around
    them: `gold` for the picker's frame and the newest emoji's halo and ring (this game's own
    use, beyond the shared chrome), `primary` for live data and the subject card's border
    (timer, active tab, search focus). Got It / Skip are the shared `verdictButtonSuccess` /
    `verdictButtonDanger`.
-   **The subject card** is `font-voice` italic on a `surfaceAlt` → `surface` panel inside a
    `primary/50` border.
-   **No deck picker.** The turn opens on its first subject; the deck-selection screens in
    `04-hybrid.html` and `02-clue-wall.html` are design history, not a surface.
-   **Host layout: `<TakeoverStage>` with a deck** — the only game that keeps one. The body is
    the picker (persistent search field → category tabs → emoji grid); the deck column is
    subject card → Got It → Skip → back/clear.
    -   **A Stage because every pixel of the body is a tap target**: over an emoji grid there is
        nowhere chrome can float without covering a button.
    -   **It keeps the deck because this body does not want width.** The cells are
        `aspect-square`, so width and cell size move together: beside the deck the picker draws
        a whole catalog tab at about 83px a cell, and at full width each cell grows and a row
        falls off the bottom.
    -   **The subject card carries the clue.** The subject is the deck's headline, sized by its
        length (4.4rem for a short name down to 1.8rem for a long title) and re-dealt with an
        entrance on every new subject; under a rule sits the whole clue so far with its `N / 30`
        count. All of the body's height is catalog.
    -   **Got It is a slab, Skip is a strip.** Got It (icon disc, label, hint) is the tap a turn
        is made of; Skip is half its height underneath, always there but never the thumb's
        first landing. The verdicts stay in the deck: a full-width `actions` row would cost the
        grid ~90px of the one axis it is short in.
    -   `counter`: the subjects left, then the points banked this turn. `clock` draws
        (EMOJI_CHARADES is one of the three games with a play timer).
    -   **The layout is chosen per `hostView.status`, not per phase.** When the turn completes
        the counter and the deck collapse to nothing and the closing panel takes the whole
        canvas. The intro beat is a panel in the host's own control deck rather than a
        takeover: the briefing line and the subject card, which the host needs before the first
        tap.
-   **The picker.**
    -   Search is **always visible but never permanently expensive**: it occupies its own row
        only, and the keyboard is summoned on focus, overlaying the grid and retracting on
        Done. The keyboard must never permanently reserve height — the deck and the verdict
        buttons keep their full size at all times. Results replace the tabs while a search is
        live.
    -   The landing tab is **Top**, so the likely next tap is on the first screen.
    -   Emoji cells are ≥44px touch targets per §2.1 and the grid scrolls; the bottom fade is
        the scroll affordance.
    -   A subject **locked to its own emoji** hides the search, the tabs and the catalog and
        offers exactly its authored list under a caption naming the subject. The TV never sees
        it.
-   **Display:** the marquee (team + pending points, the turn timer as pill and burning line),
    the clue stage, then the deck (§2.2.2).
    -   **At most six emoji are on stage**, centred, with no board, grid or slots behind them —
        only a soft pool of light. The seventh pushes the first off the left end and Back brings
        it back; the status line still counts the whole clue (`8 / 30`). A fixed wall of all
        thirty slots was refused: it spent most of the TV on dashed empty cells.
    -   **A tap pops from the centre and grows out.** The new emoji pops up huge in the middle
        of the stage over a pool of dark, holds a beat, then flies to the end of the row while
        the rest glide outward to make room. A gold halo marks the newest; a ring shocks out
        from the pop. Everything that leaves — pushed off, backed out, cleared — shrinks away
        where it stood.
    -   **Size is bounded, not fixed.** One to three emoji share the largest size the stage's
        height allows; four to six step down so the row fits, and six are still ~260px on a
        1080p TV. Shrink-to-fit across the whole clue (`01-hero-line.html`) was rejected for
        collapsing as a clue neared thirty; a six-emoji window cannot.
    -   Lengths are container-query units on the stage, so the TV and the sandbox's scaled
        frame size the row the same way.
    -   **Answer-safe:** the display never receives subject text outside the post-result
        reveal. The reveal is the house result plaque, not a full-bleed wash, over a stage
        dimmed to 0.3.
    -   **The stage holds the clue through the reveal**, from the very render the verdict
        arrives in — otherwise the room loses the clue at the exact moment the answer would make
        sense of it. Same hold DRAWING keeps for its sketch, pinned to the reveal that caught
        it, so a subject resolved on an empty stage never resurrects the last one's clue.

## 10.5 SONG_GUESS ("Lounge Set")

SONG_GUESS is the one game where the thing to attend to is not on the screen at all — the TV is
the speaker, and the room should be listening rather than reading. Its surface is deliberately
near-empty, and its job is to say who is up, what they are listening to and where in the set
they are, without ever drawing the eye off the song. Spec: `docs/minigames/song-guess-spec.md`.

-   **Marquee:** "Name That Cheese" (the game's `displayName`) as the kicker, the team under it,
    and "Song 2 of 4" in the readout slot. It stays up through the reveal and through the screen
    that closes the set, so the room always knows whose set just ended.
-   **No running score goes on this surface.** The marquee carries no pending points and the
    closing screen says "Scores go up at the end of the round": the deck (§2.2.2) is where a
    tally belongs, and a running `+N` on the wall mid-set would turn a listening game into a
    scoreboard. A song's own points arrive only with its answer, on the reveal.
-   **The body under the marquee stays a single centred line** — "🎵 Listen closely…", then
    "Lock in your answers" — in `font-voice` italic, this game's own voice, with a five-bar
    `primary` equalizer that animates only while the clip is actually playing. The equalizer is
    a motif, not analysis: the TV shows that something is playing, it does not read the
    waveform.
-   **The reveal** is the house result plaque: the answer, a chip per half (title, artist) and
    the points that song earned.
-   **Host layout: `<TakeoverStage>`, no deck.** The turn needs nine tap targets — play/pause,
    replay, skip, reveal, title ✓✗, artist ✓✗, next — plus a totals panel, which a Canvas's two
    bottom-edge slots cannot hold (§2.1.2), and a deck column would stand mostly empty.
    -   `counter`: the song counter, then the points banked this turn. `clock` draws nothing
        (`timerKey: null`).
    -   The body: the answer card, with `RunningTotals` beside it as an `<aside>`. It is
        read-only, so it is body content rather than chrome.
    -   `actions`, the foot row: the transport, the reveal, the two scoring pairs and next
        (`SongScoringPad`).
-   **The clip plays from the TV.** The single `<audio>` node lives on the display surface with
    its `src` absolute on the server origin; the host's transport only dispatches actions, so no
    arrangement of host slots can restart a song.

## 10.6 RECREATE ("Forgery Studio")

A gallery back room: the TV hangs a doctored party photo (the target), the team on the tablet
writes the prompt they think made it, and the forger — the image model — paints their version
next to it. No spec; how it plays is recorded here until it has one.

-   **The picture is never the referee.** Points come from the host ticking the target's secret
    ingredients against the prompt as read aloud, so the surfaces keep the pictures and the
    appraisal visually separate: matte frames up top, the grading bench underneath (TV) or
    beside them (tablet).
-   **Frames are matte and dark** (`surface` border and mat, on a `surfaceAlt` wall) — the art is
    the party's own photos, so the frame stays out of their way. A photo that does not fill its
    frame is matted, not letterboxed. The forgery's frame holds a pulsing "Painting…" while the
    model works and a plain-words reason when it bails; the frame is never empty and never spins
    forever.
-   **Accents:** `primary` is the studio's accent (the one button to press, the busy frame, the
    tablet's points seal); `success` is the tick, and functional only. No `heat` or team tokens
    inside these surfaces.
-   **Secrets stage in, never out.** While the team writes, the TV shows only the target and
    "ingredients sealed"; the prompt and one chip per ingredient appear the moment it is sent,
    each named only as the host ticks it (an unticked chip is a dashed `?` until the lock,
    because the team can still be sent back to rewrite); the authored prompt only once the
    score is locked. In PASS_AND_PLAY the tablet is in the team's hands, so the checklist is
    absent from the host view too until the prompt is in.
-   **Host layout: `<TakeoverStage>`, no deck.** The body is a photograph beside either the
    prompt the team is typing or the prompt the host reads aloud while ticking ingredients, so
    there is no corner a floating chip could take that is not a word or a tap target — and the
    grading bench is the wider of the two columns, not a sidebar.
    -   `counter`: "Target n of m".
    -   The body, on all three beats: pictures left, bench right, 2fr/3fr. *Writing* — the
        target (and the original, if the pack carries one) | the composer, a textarea that takes
        the column's height. *Judging* — the target and the forgery | the bench: their prompt in
        a quote block, ingredient toggles at ≥56px, the running tally. *Scored* — the same two
        pictures, now full size | the points seal and the real prompt, centred in the column.
    -   `actions`, the foot row: one beat-ender per beat, always in the same place. "Send to the
        forger" while they write, "Lock in the score" with "let them rewrite" as the redo hatch
        beside it while the host grades, "Next target" — or the turn-complete note — once it is
        scored. RECREATE is the only game with three primaries, and they are three beats of one
        turn rather than three buttons at once.
-   **Display:** the marquee ("Forgery Studio", the team, "Target 1 / 2" in the readout slot,
    no clock), two frames (target | original while writing, target | forgery after), the
    appraisal under a hairline: title, their prompt in italics, sealed `?` chips that turn into
    named `success` chips as the host ticks, and on lock the house result plaque beside the real
    prompt.

## 10.7 JOUST ("Centennial Beach at Dusk")

Slingshlong: a side-on beach lane under the marquee. It is the same city SCHLONIC skates through
in the morning (§10.9), here from the water's edge — Kempenfelt Bay seen from Centennial Beach —
at dusk. Spec: `docs/minigames/joust-spec.md`.

-   **Palette** (`JoustArenaScene/palette.ts`; scene art):
    -   Sky `#160c2a` → `#4a1f3f` → `#c2582c`, with a fixed star field `#fde7c5` — one seeded
        constellation, so the tablet and the TV agree and nothing twinkles.
    -   The sun `#f9a51a` going down over the head of the bay, half into the far treeline, its
        column broken across the water in the same dashes SCHLONIC's morning uses.
    -   Oro's bank and treeline across the bay, hazed to two purples (`#4a1e42` / `#2f1234`)
        with a few porch lights (`#ffd9a0`).
    -   The bay carrying the sky (`#8c3d48` → `#3b1c44` → `#241233`, glitter `#ffc46b`).
    -   The beach wet at the water's edge (`#b8894e`) and dry sand below the floor line
        (`#d3a75f` / `#ad8340`) with broken wind lines.
    -   The landmarks in one silhouette (`#22102b`) with downtown's windows the only thing lit
        (`#ffcf8a`). The twin condos' balcony glass holds the glow off the far bay (`#8c3d48`)
        rather than a lit room, so the pair keeps its glass edges without outshining downtown.
    -   Lane props — beach furniture, not cacti — wear the bright paint the real things come in
        (white `#f3e9d6`, Muskoka red `#c8433a`, canvas `#e8b23a`), because they are things a
        shot hits. Slingshot wood is `#6b4423`.
-   **Where the city stands.** Downtown sits on the far horizon at the west end, half off the
    frame the way a skyline is. The condos stand on the water's edge in front of it, drawn over
    the far treeline at skyline scale (`WaterfrontCondos` at 0.4), between downtown's tall slab
    and City Hall, the gap between the towers falling where no window behind shows through so
    the pair reads as a pair. The Spirit Catcher stands on the beach BEHIND the rack: a giant
    steel bird overlooking a rack of hens is the joke. All of it is backdrop — nothing on the
    rack's side of the post, nothing a shot can touch — and every landmark is a solid sweep,
    because anything finer reads as a TV aerial at TV distance. There is no second Spirit
    Catcher and no marina: its masts stood where the shooter and the bench are drawn and read
    as wires through them.
-   **The backdrop bleeds; the world does not.** The lane is an SVG with a fixed 160×90 viewBox
    and `xMidYMid meet`, so the letterboxed scene maps identically on tablet and TV and the
    tablet's pointer math is the inverse of the same fit. The sky, the bay and the sand are
    painted 400 units past it on every side (`BACKDROP_BLEED`) outside the world clip, so a
    frame that is not 16:9 meets its edges with scene and never a seam. Everything that moves
    stays inside the clip.
-   **Weight and flight are drawn.** Every standing bird and every built tower casts a pool of
    shade on what it stands on (`GroundShadow`, the post's dark at 0.3) — a depth cue with no
    body, so a bird on a shelf reads as ON it. While a shot replays, the head leaves a fading
    ghost trail of its last frames, so the room can read the arc of a flight that crossed the
    lane in under a second; it collapses to nothing once the shooter stops. While the band is
    being drawn, a dashed ring at the pull radius shows how much of the band is in hand — the
    ring is full power.
-   **The shot is the cast's schlong** (§9.8), drawn along its own physics bodies, so every flop
    is in the outline and what the room sees hit is the circle that hit. A soft outline with a
    flared glans and a rim at the neck, a gloss up the lit side and a spot on the head, two
    balls off the tail, and a cartoon face in screen space whose pupils look where it is going
    (down the lane while it waits). The standard shot is `primary` orange: it is the team's
    shot, and nothing else on the beach is orange. The replay moves on every screen frame.
-   **The shot is a KIND, and the kind is a silhouette first.** Where a pack authors a loadout,
    both surfaces draw each kind from its own proportions — a Log is visibly longer and fatter
    on the band before it has flown, a Pencil is a thin quick line. Colour is second: kind inks
    are drawing content, and a pack keeps them off the eight team colours because the hens in
    the lane wear those. The tablet's picker (`HostJoustSurface/Loadout`) rides in the arena's
    sky at top-right the way the lane plate rides top-left — a row of the kinds at one shared
    scale, the loaded one ringed in `primary`, spent ones dimmed and dead — and only its buttons
    take the pointer, so a pull that starts beside it still pulls. It is hidden when the pack
    carries one kind. The TV names the loaded kind on its status line ("Rob is up with The
    Log"), replays a track as the kind that flew it, and draws the ghost in that kind's light
    ink.
-   **The lane is the room.** Every player who is not shooting stands in it as their own cast
    bird, and the shooting team stands behind the slingshot. Birds wear their own team's colour
    here, not a scene hex, so the lane reads as the other teams at a glance and the turn marker
    needs no caption. A bird felled on an earlier shot lies on its own spot at half opacity,
    still in its colours: the damage is countable at TV distance without reading a number.
    JOUST scales `<CharacterFigure>` by `CHARACTER_STAND_HEIGHT` and stands it up from the
    pin's two body centres, so the bird and the physics pin are one creature and the lean is
    the rotation.
-   **The lane is built, not lined up.** Players stand on scaffolding — slabs on legs — at
    different heights, and the timber is drawn from the same boxes the shot collides against:
    what looks like a leg IS a leg. What the timber is DRESSED as is its height (`PerchSkin`):
    a low shelf is a dock on dark pilings at the water's edge, decking and cleats on top
    (`#8a6a45` / `#4f3a22`); a high one is a lifeguard tower, white timber (`#efe6d3`) with a
    low red rail (`#c8433a`) along the platform. The skin hangs its trim off the plank's current
    ends, so it folds with the frame.
-   **A perch may name its landmark** (`kind`: `dock`, `lifeguard-tower`, `queens-balcony`,
    `souldiers-roof`, `condo-balcony`), which hangs that building's façade between the shelf's
    own legs, behind the timber — the Queen's buff brick and green QUEENS fascia under a white
    balcony rail with its small red flags; Souldiers' red brick, green sign band, lit window and
    door under a dark parapet; a condo's cream wall and blue-glass balcony stacks under a slab
    with a thin glass rail — so when a shot folds the tower the whole building shears over with
    it. The paints are the morning's brick, buff and cream darkened by the dusk (`queensBuff`,
    `souldiersBrick`, `condoCream` and kin), the windows holding downtown's `glass` glow, and
    all of it kept lower-contrast than the team colours so the bird on the balcony still wins
    the eye. Lettering only appears on a façade at least 30 units wide, and only on the wall
    under the plank, never where a bird stands.
-   **Whoever is shooting walks up, and walks off.** The bench stands in turn order, nearest the
    post next, and when the next shot opens the shooter walks off to the far end of the line
    and turns their back on the lane while everybody else steps up a spot — so the room sees
    the turn go round the table without a caption. The line stands two ranks deep: every second
    spot steps back a rank — a little up the beach, a little smaller, a little dimmer, drawn
    behind the rank in front. A walking bird wears the cast's `walk` pose and faces where it is
    going; a parked one wears `still`, not `idle`, because the bench is scenery and §8's
    ambient-loop rule applies to it; each is wrapped in its own groove so a line stepping up
    together does not march. While the band is drawn the shooter at the post reaches for it —
    the wing on a layer of its own, turned about the shoulder toward the shot's tail — and the
    whole bird leans back with the pull. Through the replay the shooter stays at the post
    watching.
-   **Gold beyond the shared chrome:** the impact burst.
-   **Host layout: `<TakeoverCanvas>`**, the lane full bleed.
    -   `counter`: shot count, the turn's shot chips, how many are still standing, the team's
        pending points.
    -   `actions`, bottom-left: Next shot, then the skip and reset escape hatches, then the
        hint.
    -   `readout`, bottom-right above the dock: the result plaque and the running totals.
    -   The lane name and whose go it is are the scene's own identity rather than chrome, so
        they ride in the body as a plate over the sky, and take no pointer — every pixel of the
        frame under them fires the shot.
-   **Display:** the marquee (team, the game's name, shot count, how many are still standing,
    pending), the lane with the arena's own name on the venue plaque in its top-left corner
    (§2.2.4), a status line beneath. The result plaque drops over the top of the lane only once
    the replay has landed, and names who went over rather than scoring a zone.
-   `prefers-reduced-motion` skips the flight and shows the landing frame, and teleports the
    bench.

## 10.8 FAPPY ("The Downtown Corridor")

Fappy Bird: the cast flies over downtown Barrie at rooftop height, a timed relay. Spec:
`docs/minigames/fappy-spec.md`.

-   **A golden August afternoon**: a deep blue sky going to honey at the horizon and a high sun
    on the right (`FappyScene/palette.ts`; scene art).
-   **The obstacle is the cast's schlong** (§9.8), standing up from the street in bubblegum pink
    (`#f9a3bc`, outlined `#8e2a52`) — the one hue downtown that is neither its brick nor its
    sky, so a row of them reads from the sofa. A gloss up the lit side, veins wandering up the
    shaft, a rim at the neck, a face on the head whose pupils turn to watch the bird once it is
    close.
    -   **It moves.** The tip sways on a slow wave and the middle of the shaft follows a beat
        behind, so it whips rather than tilts, and at full stretch the shaft thins a little. A
        champ whips again in the wake of a bird that has just gone past, and the balls squash
        and stretch with it and breathe a little on their own.
    -   **The row is a line-up, not a fence.** Three looks: the bubblegum one (the staple), a
        big dark one (`#4b2a20`, a wider shaft and a bigger head, swinging slow and heavy) and a
        slim pale one (`#f4e3d3`, quick and twitchy). A kind is a look and never an advantage:
        the head's top is where the game says it is whatever the build, and the drawn head
        stays inside the gate's column, which is the hitbox.
    -   **A spitter shows its tell.** Before it spits the head hinges open at the rim, the eyes
        going back with it over a dark wet cavity; then an off-white glob leaves the neck,
        thrown up and towards the bird, and the head snaps shut with a gulp down the shaft. A
        glob that lands kicks the scene sideways, and goo rides the bird's face and drips off
        over the next second.
-   **The eagle.** Over some gates a bald eagle (dark brown, white head and tail, `#f9a51a` beak
    and talons) hangs in the sky as the thing to duck under, its feathered wings beating on the
    shoulders; bumped, it tumbles off.
-   **Behind the corridor, the city**, in FAPPY's own palette. Across Kempenfelt Bay the skyline
    — downtown's slabs, City Hall and its spire, the twin cream condos with blue down their
    corners — slides at a fifth of the scroll; in front of it Dunlop Street, its brick fronts
    with the Queen's Hotel among them (standing just past the start roof, so every leg opens on
    it), slides at nearly half; the bay shows down the side streets between them, and the sun
    and the water stand still. Each band is its own SVG, a tile drawn twice and slid by the
    scroll modulo the tile, so a leg of any length never runs off its end.
-   **The cliffs are rooftops.** Each leg takes off from a red-brick block on the left (a
    rooftop unit and a vent stack well behind the bird) and lands on a buff one on the right,
    where the next player's bird stands facing the flyer (a gold pennant on the last leg); pale
    concrete coping along each roofline is the roof, windows down each face make it a building,
    and a gold dashed strip along the landing roof says where to come down. Past the plateau a
    tall concrete office tower, ribbon glass and piers kept quiet behind the two birds, closes
    the sky. Under the floor line, a kerb and asphalt.
-   **The bird is the leg's player's own cast hen**, so who is flying is visible from the sofa.
    A leg nobody is rostered for flies the drawn hen in the team colour. The hen is drawn
    without its wing (in the cast's `fly` pose, legs tucked; the waiter on the cliff stands in
    `idle`) and the cast's `<CharacterWing>` sits on a layer over it: one wingbeat per tap, a
    wing held out on a glide, folded on a perch.
-   **The scene is a 16:9 box** letterboxed with container units, world units mapped with one
    custom property, so tablet and TV draw the same world. The gate layer is an SVG in world
    units; the bird is an HTML box moved by a transform on its wrapper — which is why the wing
    is a separate layer and not a moving part of the hen.
-   **The relay clock is the scoreboard**: `font-score`, tabular, `text` under par, `gold` past
    it, `heat` in the last fifteen seconds, in the display marquee and, on the tablet, as the
    last chip of the takeover's chrome row. It is FAPPY's own clock, not the shell's, so it
    lives in `counter` and the layout's `clock` slot is empty.
-   **Two beats, both short because the clock runs through them.** *The handoff* (1.4 s): the
    bird lands next to the one waiting, squashes and settles with a puff of dust, the waiter
    hops twice with its wing up (stepping aside on the first hop if the landing came down close,
    so the two stand side by side and never one over the other), and a callout drops over the
    corridor — on the tablet "Hand it to *Caitlin*", on the TV *Caitlin* in `font-voice` italic
    with "You're up — grab the tablet" — while the status lines say the same. The tablet ignores
    taps for the whole beat. Then the corridor wipes: the next leg slides in from the right. *A
    crash* (0.55 s): the bird goes over where it hit, sinks a little, a puff of dust and a
    sideways kick on the scene that dies out; taps are ignored so a player mashing through sees
    that they crashed.
-   **The TV finishes the flight it has.** It replays a few ticks behind the tablet, so it holds
    a finished leg a little longer and the room always sees the landing and the crash, never a
    cut to the next start.
-   **Host layout: `<TakeoverCanvas>`**, the corridor full bleed and the whole flap surface (no
    scroll, no zoom).
    -   `counter`: the leg count, who is flying, the leg chips (which carry the crash count),
        the gates cleared, and the relay clock last.
    -   `actions`, bottom-left: the skip and reset escape hatches, then the hint.
    -   `readout`, bottom-right above the dock: the finish card and the running totals with the
        par line under them.
    -   Who is flying stays a chip rather than becoming a plate over the scene the way JOUST's
        lane name does: the bird is pinned at 20% of the scene's width, and a plate on the
        top-left sky would sit in its flight path.
-   **Display:** the marquee (team, "Fappy Bird", leg, gates, clock), the corridor, a status
    line; the plaque drops once the relay is through or the limit has caught the team.
-   `prefers-reduced-motion` on the display shows the landing frame only.

## 10.9 SCHLONIC ("Dunlop Street Zone")

Dunlop Dash: the one place in the night that is supposed to look like a 16-bit platformer, and
it looks like nothing else in the show on purpose — a bright summer morning on Dunlop Street,
downtown Barrie, with the bay at the bottom of the hill. Everyone on the sofa is from Barrie, so
the room knows which street it is watching. No spec; the mechanics this section used to carry
are kept at its foot until the game has one.

**The street**

-   **The hen is the hero, and the street is Barrie's.** The runner is the player's own bird, on
    a skateboard. Everything standing in its way is Dunlop Street as it is on a Saturday: the
    crowd to be jumped and the furniture to be landed on. Do not furnish it with schlongs: the
    room never learned that "pink with a face" meant "land on it", and a joke the sofa has to be
    taught is not a joke. (FAPPY keeps its schlongs.)
-   **The zone is the city's own main street.** The runner skates Dunlop Street's near sidewalk,
    east into the morning sun, from the door of Souldiers Skate Shop to the Queen's Hotel patio.
    The backdrop is five banks scrolling at their own share of the zone: clouds and gulls; Oro's
    treeline across the water; the bay at the bottom of the hill with downtown's slabs, City
    Hall, the spire and the twin condos on its near edge (cream towers with blue glass corners,
    one pair to every other cluster, because two pairs on one screen read as four); the fronts
    across the road — `Storefronts` in runs of two to four with a cross street between each,
    which is where the bay shows through, and Crossover's pole sign stood exactly once, a
    little before the middle of the zone; and the road's yellow centre line. Under them the
    still bands: the water, downtown's slope down to it (`#a8c8b2`), the far sidewalk and the
    asphalt. The fronts' brick is mixed toward the sky (`streetBrick` `#b88c83`, not the set
    pieces' `#a8523d`) and Crossover's only half as much, because its parody (HENS HENS HENS,
    FREE WINGS THURS) is the joke and has to read.
-   **The start and the finish are buildings.** The two set pieces stand in the zone itself, not
    in a bank (`SchlonicScene/SetPieces`): they scroll with the ground, stand behind the
    sidewalk's lip and behind every piece of kit, and are the only buildings drawn near
    (Souldiers at 0.8, the Queen's at 0.9) and at full strength — which is how the room knows
    the start and the finish before the strip says so. The hen rolls out of the skate shop's
    door. The Queen's patio is the post, restyled for it (`GoalPost`): a chequered finish line
    painted across the sidewalk and a Sonic signpost — a chequered disc in the hotel's green
    rim — on a short post between the two patio umbrellas.
-   **The holes are the Dunlop Street dig.** Every pit is a road-construction trench: the shaft
    under it stays dark, every cut shows the ground's layers the way a real dig does, and an
    orange-and-white barrel stands on each lip — the near one with a flasher — with a sawhorse
    closing the sidewalk on the near side (`Ground/Roadworks`). It is dressing, not kit: it
    stands on solid ground either side, never over the gap (nothing across a trench may read as
    a bridge), and the sawhorse stays away wherever kit stands. Barrel orange (`#e8581c`) is a
    road-works orange, redder and deeper than a wing's sauce, and its white bands are what say
    "barrel" rather than "another wing".
-   **Palette** (`SchlonicScene/palette.ts`; scene art): a sky that runs `#0b6fd4` to `#cfeaf7`,
    the bay `#2f8fc4` between a deep `#2b6ea6` and a shallow `#63b8de`, asphalt `#5b6068` under
    a `#f2c94c` centre line, and the ground itself a concrete sidewalk `#cdc8bd` in 8-unit slabs
    (joints `#9c968a`, square to the screen, so a slope reads as a ramp of slabs) with a sunlit
    lip `#efebe2` along its top, over a band of red-brick pavers, over the subgrade `#5a3126`.
    The pavers are Green Hill's checkerboard kept on purpose — it is what makes the ground read
    16-bit before anything moves, and the brick is what makes it read as downtown: 5-unit
    squares in `#b9523b` and `#8e3a2a` with `#5c2518` mortar, square to the screen on a slope,
    the flat showing two whole rows. Wings are `#f5902b` on a `#fff1d6` bone. On the tablet the
    letterbox bars around the 16:9 world are near-black (`#0d1f14`): they are outside the
    world, and painting them sky-blue made the street read as floating.

**Reading the street at speed**

-   **One question: is it flat on top?** *Flat on top* is furniture, and you land on it and
    grind: the handrail (the hard one), a park bench (slats on iron ends, no backrest — a back
    would stand up over the line the board rides), a concrete planter ledge (the hedge showing
    BEHIND the lip, lower than it) and a parked sedan's roof (silver, so it is not the rail's
    steel). *Not flat* is the crowd, and you jump it: a dome tent (red, bluer and deeper than a
    wing's sauce, with a tarp and a pylon), a sleeper in a grey hoodie on the pavers, the crust
    punk slouched against the wall with a tallboy, the roadie wheeling a bass cab, the
    show-goer weaving out of the Queen's with a can, and the goose. The people are birds — the
    cast's own figure, a crow in black or a pigeon in grey (`Crowd/CrowdBird`) — because
    everything in the game is the cast and a human stood next to a chicken on a skateboard
    would be the odd one out. The kicker ramp (`ZoneProps/Kicker`, plywood on a timber frame)
    is the third thing and asks nothing: roll into it and it throws you at the high line.
-   **The collectible is the one thing out there that is not street.** A sauced party wing — a
    fat orange lobe on a pale bone. That it shares no outline with the furniture or the crowd
    is the point: "grab this" separates from "land on that" and "jump that" by being a
    different shape entirely. Every wing in a zone is drawn identically, and sized off the
    game's own pickup radius, so what the room reaches for is the hitbox. A wing on the high
    line is drawn bigger and reached at that size.
-   **Rails read as metal to land on.** A rail (`ZoneProps/Rail`) is a long straight galvanised
    handrail — pale steel `#aab5bf` with a sunlit top `#f4f8fb` and a near-black edge `#1f262c`
    — on three posts, its ends turned down past the level run the way a real handrail's are. Its
    level top edge is exactly the line a board lands on. No post stands at the far end: one of
    the crowd waits under it, and a post stood in it would read as part of it. It is the only
    long straight line in the zone, so it reads as metal to land on, never as one more thing to
    jump.

**The rider**

-   **The hen is on a skateboard.** The runner is the cast figure in its `ride` pose (§9.2) —
    both feet flat on one line, knees bent, wings out for balance — standing on a board drawn in
    the figure's own units (`SchlonicScene/Skateboard`), a truck under each foot. The board is a
    deck with a kicktail and a nose turned up past the feet (the upturned ends are what make a
    plank read as a skateboard from the sofa), black grip `#26272b` over a maple edge
    `#e3b774`, pale trucks, cream wheels, all edged near-black `#1c1714` so it holds on the pale
    sidewalk; its underside is the team's own colour with a white flash, and only the kickflip
    shows it. On the ground the rider rolls, leaning with the slope, with a small knock every
    time the wheels cross a slab joint — a board rolls, it does not bob. The hen and the board
    are two groups (`SchlonicScene/Rider`), because in a bail one leaves the other behind.
-   **Airborne is a kickflip.** The moment the feet leave the ground the hen tucks a little over
    the board (never a full ball), pitches nose up on the way up and nose down coming down, and
    the board flips once about its long axis under its feet. One ollie is exactly one flip and
    the board is level on every landing; a kicker throws harder, so the board holds level and
    flips over the top. A side view of a board turning over is drawn as the two things a side
    view can see — its edge, squashing as it turns, and its flat face opening up as the edge
    closes, the team-coloured underside first, then the grip.
-   **On a rail it grinds.** The rider drops onto its trucks, tilts nose up about the back truck
    (a 5-0, the grind that reads side on), and sparks fly back off the back truck: short
    white-hot, yellow and orange streaks (`SchlonicScene/Sparks`).
-   **A hit is a bail.** The board squirts out from under the hen and rolls ahead up the
    sidewalk, bouncing once and flipping as it goes, while the hen tumbles over once, tucked,
    and flashes; the board slows, the hen catches it up and steps back on. A hit also bursts a
    handful of wings out of the bird, tumbling as they go; the burst is decoration.
-   **The ghost** is the turn to beat, raced live: that rider's own bird (`SchlonicScene/Ghost`)
    at half strength, behind the runner, its name over its head, wherever its replay has got to
    — ahead, behind, or off the picture. It is the same `Rider`, so it ollies, grinds and bails
    exactly as its run did, and it is hidden on the start line, where two hens on one spot are a
    smudge.
-   Both screens draw the same rider from the same frame: the pose, the flip, the sparks and
    the bail are pictures of the frame, so nothing is synchronised.

**Failure is a punchline, not a verdict** (principles §8, §9). A run that ends badly plays the
joke on the wall before any card goes up (`SchlonicScene/punchlineTimeline`):

-   *Into the roadworks.* The hen and its board drop down the trench — clipped at the trench's
    lip, so it goes INTO the dig rather than in front of it — a cloud of dust boils up out of
    the trench's mouth with a spit of gravel (`SchlonicScene/Dust`), and the hen peeks back up
    over the near lip, head and chest out, shaking its head. Then a raccoon in an orange hard
    hat (`SchlonicScene/Raccoon`: grey fur, a pale snout, the black mask with a bright eye in
    it and a ringed tail, stood up on its back legs at about the hen's size) climbs out up the
    far wall hugging one to three wings to its chest, hops onto the far lip, chitters at the
    hen, and runs off down the sidewalk out of the right of the picture. It lives in the dig; of
    course it does. The hard hat is a safety orange `#ff6f0f`, redder than a wing, so the haul
    still reads against it.
-   *Wiped out.* The hen is knocked flat on its back, the board rolls on up the sidewalk without
    it, and the wings it dropped roll down to a goose (`ZoneProps/Crowd/Goose`) that waddles in
    from the edge of the picture ahead of the hen, gulps once per wing into its bill and swells
    at the burp. The crowd that did the hitting stays where it is.
-   The TV's card waits for the joke, and the handoff ding waits with it, so the room laughs
    before it reads. The tablet's "Hand it to" callout is not held: the holder has a tablet to
    pass. The plaque says "Into the roadworks!" for a fall and "Wiped out!" for a wipeout — the
    picture does the joke.

**The two screens**

-   **The wall sees further down the street than the tablet.** The scene draws the one world
    through a camera per surface (`SchlonicScene/camera`): the tablet keeps the 16:9 box, and
    the TV fills its whole arena edge to edge — no frame, no bars — with a camera widened to
    the arena's aspect, the runner pulled nearer the left edge, and a little more sky and
    ground. A hazard is on the wall before it is on the tablet, so the couch is the runner's
    lookout and "JUMP!" is the whole team's job (`docs/minigame-design-principles.md` §3).
-   **The wing tally is the one number both surfaces put in their chrome, in `gold`** — it is
    the score and the health bar at once — in the tablet's `counter` and the TV's marquee. It is
    two figures: the big one is what the bird is holding right now, and the smaller pair beside
    it is what the team has banked against par. The ghost's wings sit in both chromes as the
    number "to beat", dimmer than the team's gold because it is the target and not the score.
-   **The zone strip.** Between the marquee and the arena the wall hangs the zone as one line
    (`ZoneTrack`), in FAPPY's pace-track shape and at its size, so the two twitch games read as
    one picture: the run start to post, every hazard marked in the scene's own materials (a
    dark dot for one of the crowd, a plywood wedge for a kicker), every grind rail a thin steel
    bar raised over the line for its whole length, every trench a gap in the line, every handoff
    a pale tick, the post a gold tick, this turn's finished runs pinned in the team's colour
    where they ended, and the live runner's own head riding the rail with the ghost's as a
    second pin under it. Wings are not on it: it is a map of what can go wrong, not of what
    there is to collect.
-   **The wall sounds, flinches and counts** (principles §8). The TV has a soundboard (`audio/`):
    a chime per wing that climbs with the handful; the board's own voice — the tail's knock on
    an ollie, a duller clack landing, a steel clank onto a rail, a scrape along it, the rail
    ringing on as the board leaves; a boing off a kicker; a falling whoosh for a slam; a scatter
    for a hit; a whistle down a trench; three notes down for a wipeout; the punchlines' thud,
    chitter, chomps and burp; a riser into the finale; an act-clear fanfare at the post; a tick
    per wing counted into the bank; and the handoff and finish stings the arcade games share.
    The pack's recorded takes stand in for a cue's synthesis where they exist. A hit freezes the
    picture for a moment and jolts the scene's box opposite the impact. At the post the in-hand
    figure counts down as the banked figure counts up, a tick each, and up to a dozen wings fly
    off the bird into the banked figure (`WingFlight`). All of it is best-effort: no audio
    context, no Web Animations, a headless run — silence and stillness, never an exception.
-   **The TV finishes the run it has.** It runs a few ticks behind the tablet, so the room
    always sees the post or the hole, never a cut to the next start line.
-   **Host layout: `<TakeoverCanvas>`**, the zone full bleed. The whole zone is the jump surface
    (no scroll, no zoom, no text selection) and no chrome is drawn inside it. The chrome is
    kept to what a run needs, because the bottom-right corner is where the ground scrolls in
    and anything floating there hides the next hazard:
    -   `counter`: one chip with the run count and who is running it, and the wing tally — gold
        and `font-score`.
    -   `actions`, bottom-left: the skip and reset escape hatches and one hint, on the start
        line only. A running bird's holder is not reading.
    -   `readout`, bottom-right above the dock: the run list while a run's ending is on screen,
        and the zone-clear card, the run list and the running totals once the team is through.
        Empty while a run is live.
    -   Who is running stays a chip rather than a plate over the scene: the hen is pinned in
        the left third and a held jump or a kicker carries it across the top-left sky.
-   **Display:** the marquee (team, the game's name, and a meta cell holding the run, the wings
    in hand and the wings banked), the zone strip, the zone with "Dunlop Street Zone" on the
    venue plaque centred over its sky (§2.2.4), a status line. One plaque over the beat — after
    the punchline, when the run went wrong — says how the run ended and, under a rule, who takes
    the tablet next; then the points plaque once the team is through. One card, not an outcome
    plaque with a name card stacked over it: the status line only says who just finished. A
    skipped run has no ending to announce, so its card is the next name alone, and it is never
    called a wipeout.
-   `prefers-reduced-motion` on the display shows how the run ended, without the running.

**Mechanics kept here until the game has a spec.** None of this is surface language; it is
recorded because Dunlop Dash has no spec to hold it (`docs/minigames/README.md`). The code is
the authority for every figure.

-   **One street, one leg each.** The course is one street of `runsPerTurn` legs laid end to end
    from the one seed, and each rider takes a leg of it: Souldiers' door is the first leg's
    start line, the Queen's patio the last leg's post, and a middle leg's post is the next
    rider's line on the same sidewalk. The zone is generated once per seed.
-   **The turn to beat.** The best finished turn so far — another team's, leg for leg, never a
    teammate's — crosses from turn to turn as round memory (`selectRoundMemory` →
    `initialize({ roundMemory })`, `docs/minigame-authoring-guide.md` §3), is fixed for the
    whole turn, and both surfaces replay that leg's input log on the live run's own clock.
-   **Landing heights.** Furniture is a one-way ledge (`SCHLONIC_RIDE_ONS`): the handrail 16.5
    up, the sedan's roof 13.5, the bench 9, the planter 6. The crowd hurts however you arrive,
    from above included. Three of the crowd move — a triangle-wave sway across their spot on
    the tick (`resolveSchlonicHazardX`, `SCHLONIC_HAZARDS`), slow for the cab, fast for the
    goose, widest for the drunk.
-   **The press forgives, and the air has one verb.** A press within six ticks of the feet
    leaving a surface still jumps (`coyoteTicks`), and a press within eight ticks of the feet
    coming down fires the tick after they do (`jumpBufferTicks`). The arc is heavier coming down
    than going up (`fallGravityShare` 1.6). A tap tops out about 17 up (the handrail's landing)
    and a full hold about 30 (the high line's). A press in the air with real clearance under it
    slams the rider straight down (`slamVelocity`); close to the surface the same press is a
    buffered jump.
-   **Wings are the score and the health bar.** A hit costs wings and opens a mercy window; the
    view only knows what a run *banked* once the server has refereed it. Wipeouts are rare: the
    floor wing lines mean a runner is almost never hit empty-handed.
-   **Greed pays.** A wing on the high line — hung `highLineAbove` or more over the ground — is
    worth two (`SchlonicProp.worth`). Par is set where the floor alone cannot make it (120 a
    leg, against the 140 to 174 the default street's legs hold).
-   **Every zone ends the same way**: the chunk before the last is the finale
    (`world/index.ts`) — a kicker, then a hole wider than a tap clears, then the post — with
    the biggest arc of the zone hung in the kicker's flight at double worth and a low line
    under it for whoever jumps the hole off the lip.
-   **The cameras.** The tablet keeps the runner 46 of the world's 160 units in; the TV's wider
    camera shows about two and a quarter seconds of street ahead of the hen at top speed
    against the tablet's one and a half.
-   **Timing constants** live with the code: `PUNCHLINE_MS`, `WIPEOUT_BEAT_MS`, `HIT_PAUSE_MS`
    and `BANK_COUNT_MS`.

## 10.10 MOUNT ("Mount Your Hens")

The night's one game about vertigo: the cast climbs a single pile, a climb each, and every hen
stays where it stopped, so by the last team the thing on the wall is the whole room stuck to
itself. Spec: `docs/minigames/mount-your-hens-spec.md`.

-   **The waterfront as the light goes.** Between JOUST's purple dusk and BRAWL's lamps: the
    house dark running down into the hearth's warm glass and a last band of orange at the
    horizon (screen space, so the sky stays put while the camera climbs), the bay out to its far
    shore, the Spirit Catcher hazed on it, and the boardwalk the climb starts from. All of it on
    the house tokens through the `--mt-*` custom properties on the scene's root
    (`MountScene/palette.ts`); no hex. The backdrop stays dark and middling so every hen, in its
    team colour, is the brightest thing on it.
-   **Every hen is the player's own, as a ragdoll.** The climber and every hen on the pile are
    `CharacterRagdollFigure`, wearing the player's head, team colour and genre silhouette
    (`ragdollTransforms` is the only place angles are made). The goose at the foot of the pile
    is a prop, drawn in this package: grey-brown body, black neck with a warm rim so it holds
    against the dusk, white chinstrap, the house goose's orange bill. The plinth and the goose
    are drawn over the game's own shapes, so every edge a beak can hook is where it looks.
-   **The line is the score colour.** The high line is dashed gold across the whole world at the
    pile's line, with the holder's name and its height in hens ("2.2 hens up") in the score
    face at the crown that set it — the goose's head until somebody beats it. Heights are said
    to people in hens, one decimal.
-   **The arena is the controller, and the limbs are the handles.** The whole body is the
    pointer area; a finger takes the nearest free limb tip within about 75 CSS px, so the four
    rings at the tips — quiet while a limb hangs, orange while a finger holds it, gold dashes
    while it is let go and looking for a hold, green once it has one — are signs, never targets
    to find to the pixel. Two thumbs can hold two limbs. The close-up follows the torso and **freezes while any finger is
    down**, so a finger held still stays put in the world. A fall blinks the hen while it is set
    upright. The boardwalk shows 26 units under the floor so a standing hen's feet clear the
    bottom-left buttons.
-   **Host layout: `<TakeoverCanvas>`**, the climb full bleed.
    -   `counter`: "Climb 1 of 3" and whose, the climb's clock (the score face, `heat` in its
        last ten seconds), and the line's holder and height in gold.
    -   `actions`, bottom-left: Skip climb and Reset turn, then the hint that says whose climb
        it is — empty while a climb runs. Skip is disabled through a beat.
    -   `readout`, bottom-right above the dock, only during a climb's ending or once the team
        is through: the finish card, the climb list (mounted, or how far of the way) and
        `RunningTotals`.
    -   When the line is above the close-up a gold pill on the top edge, under the chrome row,
        says how far: "▲ Line 1.1 hens up".
-   **Display: the sign over the whole pile.** The marquee carries the climb and whose hands,
    the climb's clock (the house last-ten treatment: larger, in `heat`, and a whistle at
    nought), the line's holder and height, and the points so far in gold. Under it the pile
    through the room's fit-all camera, so the room sees the holds the climber cannot and calls
    them. Endings hang low over the boardwalk in Playfair italic: *Mounted!* in gold with the
    points in Barlow Condensed beside it, *Stuck!* with how far of the way, and *Hand it to
    Caitlin*; the finish is the house `<ResultPlaque>` ("2 of 3 mounted"), silent. No standings
    mid-turn.
-   **Three beats, client-only.** *The mount* (2 s): the line rides up to the crown and the
    climber's name lands on it, with a sting. *Stuck* (1.6 s): the clock ran out and the hen
    stays exactly where it is, with a whistle. *The fall* (0.75 s): a thud, the picture
    flinches, the hen blinks at the start. Every beat ends on the pile.

## 10.11 BRAWL ("Streets of Barrie")

The one place in the night that is a beat 'em up, and the only one after dark: the active team's
cast is on a Barrie street at night **all at once**, each hen steered from her own player's
phone, and the street belongs to the geese. The TV is the one picture and the only speaker; a
phone is a gamepad and draws no street. Spec: `docs/minigames/brawl-crew-spec.md`.

-   **A street after dark, and it is Barrie's.** Three settings, one per block. **Dunlop
    Street**: Souldiers Skate Shop behind the start, a row of fronts across the far sidewalk
    with their panes lit warm from inside and their awnings kept red, the Queen's Hotel at the
    way out. **The waterfront**: the twin condos, the bay with the lamps and the moon laid on it
    in short glints, a boardwalk rail. **Centennial Beach**, ending at the Spirit Catcher. All
    of it is `@wingnight/scenery` handed a night palette: the `--bn-*` custom properties on the
    scene's root (`CrewScene/palette.ts`, `CrewScene/styles.ts`), because the scenery takes its
    colours as presentation attributes and a class cannot reach one.
-   **The ground is a band, not a line.** The walkable street is a band along the bottom third
    of the window. On Dunlop the band is the road itself — the crew fights down the middle of
    the street, between the two kerbs, the yellow line down its middle; on the waterfront it is
    the boardwalk's planks, on the beach the sand. Figures are drawn **back of the band first**,
    hens and goons in one order (`CrewScene/drawOrder`), each on a shadow at its own foot — the
    only depth cue a flat brawler gets — and a figure is drawn over another only once it is
    clearly nearer the camera, so a goose lined up on its hen's own line never flickers past
    her. Nothing is scaled by depth. A flier's shadow stays on its line whatever height it is
    at, because a gull nobody can place in depth is unfair.
-   **A hazard is the whole depth of the band**, drawn across it from back to front: Dunlop's is
    the **Queen's patio** spilled into the road (a deck of boards, the iron railing along its
    back and a run of posts down each side), the waterfront's is a **gap in the boardwalk** with
    black water, a pale lip and a piling at each corner, the beach's is the **concrete walk to
    the plinth**, a slab with a lit lip and a dark front face. They are street: drawn under the
    fight, never in front of a figure. A dunked goon gets a ring of water or dust on its own
    line (`DunkSplash`), a dropped wing lies on the line it fell on, and the way out is a chalk
    line across the whole band with chevrons on three of its lines.
-   **Five hens in one colour are told apart by ring, name and head.** Every hen is her player's
    own cast hen, stood in a **ring of her slot's colour** with her **name over her head** in
    the same colour, in the score face with a dark edge so it reads over lit panes and over
    water. The slot colours (`CREW_SLOT_COLOURS`) are the scene's only literals, and the same
    colour is the ring on the street, the ring round her chip in the sign, the dot beside her
    name on the ready plate and the strip across the top of her own phone.
-   **What a hen's pose says** (§9.2): she **pecks** leaning into the strike from the press
    until the beak's box closes (the commit the room can see), **hurts** when a goon lands and
    flickers while she cannot be hit, lies **ko** on her back where she fell with "— DOWN" on
    her name, and a **revive ring** closes round her while a teammate stands over her; a hen
    whose pad went quiet **sits**, dimmed to 40%, "· zzz".
-   **The goons are Barrie's own**: the goose; the gull; the raccoon; the swan (white, a head
    taller, a two-part S of a neck, and it hisses the moment its hen turns away); the helmet
    goose (its cage down over its bill; it flips the cage up to honk, and a peck off the cage
    bursts a gold clank); and the boss, a goose with twice the neck. A goon you put down falls
    with stars and is gone. Their palette is its own table of class names
    (`CrewScene/Goons/palette.ts`).
-   **A surface may never hide a telegraph behind chrome.** A goon gets onto its hen's line,
    stops, faces her and honks, and only then lunges along that line. Everyone is looking at the
    same wall, so nothing is hidden by a camera; what the room has that a player has not is the
    whole picture, and the goose winding up behind a hen is in plain sight of everyone except,
    usually, the one player it is for.
-   **The phone is a pad and nothing else** (`PadBrawlSurface`, `CrewPad`). One button while the
    block is on the line — **STEP OUT** — and then two thumbs: the left half is a floating
    eight-way stick (wherever the thumb lands is its centre), the right half pecks, on touch and
    while held. A strip of the player's slot colour across the top carries her hearts; a veil
    says **DOWN — shout for a teammate** while she is down. No scene, no sound: her eyes are on
    the TV.
-   **Three endings, all client-only**, the same for every team, each played over the block's
    last frame (`CrewScene/beatTimeline`, `beats/`) and each ending on the hens, never a hard
    cut. *Block clear* (2 s): every hen still up walks over the chalk line and hops, one after
    another down the slots. *The bay* (2.4 s, the longest, because it is the joke): every hen is
    down, so two geese swoop in on each of them and carry the lot off the top of the frame, a
    beat apart, and Kempenfelt Bay splashes at the bottom of it for each one. *The bell*
    (1.6 s): the block's own clock ran out, a boxing bell swings over the street and the hens
    slump. *GO ▶* is not timed: a blinking arrow in screen space at the window's right edge
    whenever the camera is unlocked. The fight never pauses for a hit: the picture flinches
    instead (a heart lost is a small throw, a hen going down a big one). An ending a screen
    never saw happen — a wall reloaded during the hold — is drawn already over.
-   **Three layers, because one of them moves.** The sky and the block's own street are each
    drawn once and then only ever slid by a CSS transform; the figures are the one layer that
    repaints (`CrewScene/scenePainter`). Chrome that sits over the street is a dark plate and
    **never a backdrop blur** — a blur over a picture that moves every frame is blurred again
    every frame, which is what made the lobby's parade stutter — and an entrance animation is
    filled backwards so it holds no effect over the street once it has played.
-   **Host layout: `<TakeoverCanvas>`.** In a crew's fight the tablet is the host's **monitor**:
    the same street, the whole window (`contain`, with more street either side rather than
    bars), silent, and none of the wall's extras. When the block is the tablet's own — a turn
    locked to the tablet, nobody stepped out, the teaser — the two thumbs are laid over the
    street and this screen plays the one hen.
    -   `counter`: "Block 1 of 3", the worth banked over the street's whole worth, who is out
        while a block is on the line, and the turn to beat.
    -   `actions`, bottom-left: **Start the fight** (or **Play it on this tablet** with nobody
        out), Skip block and Reset turn, then one line saying who the host is waiting on —
        empty while a block runs.
    -   `readout`, bottom-right above the dock, **only once the team is through**: the finish
        card, the turn's awards and `RunningTotals`.
-   **Display: the sign with the crew in it, the street, and four plates.**
    -   **The crew strip** rides in the marquee's readout, so it costs the street nothing: a
        chip a hen — her head in a ring of her slot's colour, her name, her hearts in `heat`,
        and a gold star she keeps while the wave has not touched her; greyed with "Down!" when
        she is down, dimmed when she sat out, and a player who never stepped out has no chip —
        then "Block 1 of 3", the worth banked over the street's whole worth in gold, and the
        turn to beat.
    -   **The street** fills the arena (`cover`: a wide arena gives up sky from the top, never
        street from the bottom).
    -   **The wave meter** sits over the street's sky: one pip per goon in the wave in hand,
        grouped by the edge it steps in from with ◀ and ▶ at the two ends, heavier for the
        raccoon, the swan and the helmet goose and heaviest for the boss, each waiting (a
        dashed ring), in (solid) or down (gold), and GO ▶ in the strip once the wave is clear.
        The count is right there, so there is no hidden modifier; a big crew's wave is drawn at
        two thirds. It folds away for an ending.
    -   **The ready plate** hangs in the same place while a block is on the line: "3 of 5 on
        the street", every player on the team by name beside a dot in her slot's colour or an
        empty ring, and who starts it — the room watches the team assemble.
    -   **Each ending's callout** hangs low over the pavement on a dark pool, in Playfair
        italic: *Block clear!* under the street's name, *Into the bay!* in `heat`, *Time!* — and
        under it where the street goes next and that the first thumb starts it.
    -   **The finish** is the house `<ResultPlaque>`, silent because the last beat has already
        rung, held back until that beat has played, with the **turn's awards** under its rule:
        *Most geese*, *Most revives*, *Most often carried*, each a head, a name in the show's
        voice and the number in gold. An award nobody scored on, or that the whole crew shares,
        is not given.
    -   **The status line** under the stage says who the room is waiting on, and through the
        fight it is the one verb line: "Left thumb walks · right thumb pecks · stand over a
        fallen friend". There is no standings board on the wall mid-turn.
-   **Sound is the wall's.** Every cue is rung on the TV from the frame it is drawing
    (`useCrewSounds`, `audio/`): a peck and its landing, a clank off a helmet, a honk (lower and
    longer for the boss) or a swan's hiss as a goon starts its telegraph, a hit, a goon down, a
    dunk (a splash into the bay, a clatter over the railing), a wing eaten, **a hen going down**
    (a falling whistle and a thump — the one sound a teammate has to hear) and **a hen getting
    up** (four notes climbing), the clean-wave sting, GO, and each ending. An event is rung
    once however many frames carry it (`crewEvents`). The tablet is silent beside a TV and
    sounds only when it is the whole game.

### 10.11.1 The Finale: the Back Room at Crossover's

A turn's last block is one of two finales (`docs/minigames/brawl-crew-spec.md` §5). The beach is
the street above. The other is **the back room at Crossover's**: somebody the pack names — the
repo calls him **the sleeper**, and never anything else — is asleep on the couch in the back, his
wallet is the clock, and the crew carries him out to a cab. A pack that names nobody never draws
this room. It is still a block of BRAWL: the same band, the same two thumbs, and everything
above holds unless a line here says otherwise.

-   **The one interior in the night, and it is one building end to end.** The block is drawn
    once and slid like any street (`Backdrop/BackRoom`), so the crew walks the building in the
    order it is built: the **front lot** (dark red brick under a pale coping, an orange fascia
    over steel doors, the pole sign), the **floor** (violet tube lights across a black ceiling,
    the stage under a canopy of red and amber bulbs with two house hens dancing on it, then the
    pool room under a wall of TVs), the **back room** (a bead curtain, a pink neon that says
    "private", and the red couch), the **rear** (kegs, the rota, a steel door under a lit EXIT),
    the **patio** and the lot behind it, where the cab waits across the way-out line, facing the
    way it leaves. Indoors is still the night palette: every colour is a `--bn-*` property on
    the scene's root, and where the building sits between two house tokens it is mixed from
    them with `color-mix` (the tubes from blue and pink, the pool rails from lime and gold, the
    brick from red and hearth). No literal colour was added. The hazard is the **pool tables**,
    the whole depth of the band like every other.
-   **The sleeper is a hen, and he is the only thing in the room that is carried.** His own
    cast hen — his costume head and his team's colour when he is on tonight's roster, a bare
    hen under the pack's name when he is not — in the cast's `ko` pose, in the one depth-sorted
    layer with the fight, under his name and "· zzz". The **ring that closes round a downed hen
    closes round him** while a hen stands over him: the lift is the revive's picture, so it
    needs no teaching. Across a hen's back he is drawn from her paint, a step in front of her,
    so whatever moves her moves him. No chrome is ever laid over him: he is the objective.
-   **The house is told from the street by colour, and by nothing else.** Everyone who works
    there is a figure the night already has, with its palette swapped
    (`CrewScene/housePalette`), so no new silhouette has to be learnt mid-fight. The **two
    dancers** on him are the cast's hen in the house's pink, dancing the cast's own jig until he
    is lifted; they carry no ring and no name, which is how they are told from the crew. The
    **staff** who come to put him back are the Barrie goose in a black coat with a red back.
    The **bouncer** is the boss in a black T-shirt, under the same red eye and gold chain, and a
    goose in the room's waves is floor staff: the street's goose in a **red bow tie**. The
    raccoon, the gull, the swan and the helmet goose come in as the street draws them.
-   **His wallet is the clock, and it is in the sign.** BRAWL has no engine timer, so the
    marquee's clock slot (§2.2.4) is empty on the street; in the room it holds his wallet for
    the whole block, the ready beat included, so the room sees it full before it starts. **A
    note for each bill** — green while he has it, a dashed outline once it has gone — and what
    is left in dollars, in the score face in gold. The note that is next **burns down from its
    top edge**, so something on the clock is always moving; when it is spent it **lifts off the
    sign and drops away** (`bill-fly`), once. The **track under the sign** is lit by the same
    clock, in the house clock line's own look. Under the **last bill** the note, the dollars and
    the track go to `heat`, the track pulses and the dollars grow: the loudest thing on the wall
    in the last seconds. Nothing of it hangs over the street, and it is redrawn at most twice a
    second, never per frame. A phone shows none of it. The tablet reads the dollars out as one
    more `counter` in its rail, beside the worth, with no notes.
-   **The strip says who has him.** The carrier's chip is lit gold from behind and reads **"Has
    him"** where her name was — her head and her slot's ring still find her — so the room knows
    whose back to watch. Down and sat-out still win the chip.
-   **The ready plate names him.** At the room's door it gains one line — who is asleep in the
    back room, and to get him out before his wallet is empty — on a phones turn and a tablet's
    alike. It is the block's one new rule, read before the clock starts. Through the block the
    status line is the room's own: "Get him out the back before his money's gone · stand over
    him to lift him · a peck puts him down".
-   **Three endings of the room's own**, each 2.4 s, client-only, each called in Playfair italic
    over the floor. *He's in the cab!*, with what is still in his wallet: the crew walks on over
    the line, he is slid off his carrier's back into the back seat, and the cab pulls away up
    the lot with his name over its roof. *Wallet's empty!* — "Tucked back in, pockets inside
    out": the bell, and two of the staff hoist him from wherever he was and carry him back the
    way he came. *Out with the bins!* — "And he slept through the lot": the bay's punchline
    indoors, two of the staff to each downed hen, carried out toward the back door slot by slot
    while he lies where he was left. The staff in an ending are the bay's own two geese in the
    house's colours, and the cab is one group of the street's drawing, slid for a second and
    parked again.
-   **The turn's card is titled for the room** — *Got him out!* (*Got him out clean!* at full
    worth) or *He's still in there* — and two awards join the street's three under its rule:
    **The mule**, who carried him furthest toward the door, in metres, and **Butterfingers**,
    who dropped him most. Like the others, neither is given when nobody scored or the whole
    crew tied.
-   **Four sounds, all the wall's.** A **till** for each bill that leaves his wallet; a
    **snore** whenever he comes off a hen's back; the **cab**'s door, two toots and its engine,
    timed to the picture, when he is out; and the **bins** — a scuffle, then lids and cans —
    for a wipe. The room's bell is the street's. They are synthesised like the rest of the
    board, and a recorded take in the pack replaces one the same way
    (`assets/sfx/brawl/till-1.mp3`).

## 10.12 BORDEN ("Base Borden")

The teaser's run-and-gun: two hens of the cast at a time run a stretch of an army base, spraying
hot sauce from the beak, and the base shoots back. It is played online on wingnight.tv, each
player on her own phone and every phone drawing the whole base; it is not in the night. Spec:
`docs/minigames/base-borden-spec.md`.

-   **A base at night, in three settings.** One per stretch: **the fences** (chain link and
    watchtowers), **the motor pool** (olive trucks), and **the parade square** (flagpoles and a
    stand), under a far skyline that moves at a third of the camera's speed, with the main gate
    at the stretch's end. One SVG, viewBox 160×90, `xMidYMax meet`, so the ground sits on the
    bottom of every screen. All of it on the house tokens through the `--bb-*` custom properties
    on the scene's root (`BordenScene/palette.ts`); no hex.
-   **Every hen is the player's own, and she never stops spraying.** Each hen is
    `CharacterFigure` with the player's head, team colour and genre silhouette, a ring in her
    slot colour and her name on a tag, posed off the frame (`henArt`: down is `ko`, a hit
    `hurt`, airborne `fly`, stick down `duck`, moving `walk`). The cast's sauce stream leaves
    her beak at the stick's angle, mild or hot, and a hen that cannot be hit flickers.
-   **Everything that shoots says so first.** Turrets and the tank flash a "!" and light the
    barrel before they fire, a turret's barrel follows the nearest hen, and every shot flies
    level, so the answer is always jump a low one or duck a high one. The motor-pool goose and
    the drill sergeant are Barrie's goose from Streets of Barrie (`GooseFigure`), the sergeant
    as its boss with a megaphone tipped to the level of the coming shout.
-   **The phone is the picture and the pad at once** (`CrewPhoneBordenSurface`), landscape. The
    base fills the screen, Streets of Barrie's `CrewPad` lies over it (a floating eight-way
    stick on the left half, jump on a press of the right half), and a corner tag carries her
    hearts and her hot bottle (`SPREAD`, `LONG`, `PUDDLE`). Veils say **DOWN** with *shout for
    your partner to stand over you*, and a player whose pair is not running is told which
    stretch is hers ("Your pair runs stretch 2. Watch this one."). Every phone is its own
    speaker on the house cues — the one exception to "the TV is the speaker", because there is
    no TV — and buzzes on its own hen's hits where it can.
-   **Party surfaces, for the sandbox.** The tablet is a `TakeoverCanvas` over the base (Start,
    Skip stretch, Reset turn, the pad on the tablet's own stretch, *Out the main gate* at the
    end), and the TV is the house neon sign over the base, so `/dev/minigame/borden` plays the
    game on one device. It draws no result plaque (§2.2.5).

------------------------------------------------------------------------
