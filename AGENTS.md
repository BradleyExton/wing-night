# AGENTS.md

This document defines engineering standards and guardrails for Wing Night.

Every contributor, human or agent, follows these rules when generating or modifying code.

If a change violates these constraints, it should be refactored before it lands on `main`.

---

# 1) Workflow (Required)

Optimize for small, verifiable changes.

For each task:
1. Read the relevant sections of `SPEC.md`.
2. Make the smallest change that satisfies the task.
3. Add/update tests as required.
4. Run the verify gate. `CLAUDE.md` "Verify before claiming done" is the one statement of it:
   lint, typecheck and test for every change, plus the Playwright runs it names for client,
   minigame-surface and guest-portal changes. It is not restated here.
5. Ensure the change is modular and follows repo conventions.

Work ships straight to `main`; there is no pull-request step, and the GitHub workflows do not run on
a push, so the local gate is the only gate. `pnpm verify` runs all of it:
lint, typecheck and unit tests together, then the Playwright suites the diff calls for.

---

# 2) Architecture Principles

- Server is authoritative for all game state.
- Clients render state and request mutations only.
- No client-side derived game logic that can diverge from server truth.
- Realtime sync via Socket.IO.
- Clients must rehydrate from full state snapshot on connect/reconnect.
- In-memory state only (MVP).

---

# 3) Monorepo Structure

- Project uses pnpm workspace monorepo.
- Shared contracts and validation live in `packages/shared`.
- Client and server must import types from `packages/shared`.
- Do not duplicate state types in client or server.
- The guest portal Worker (`apps/teaser-worker`) is a separate deployable on wingnight.tv, not part
  of the party app: its handlers are pure over injected deps (`src/deps`; tests run them on
  node:sqlite with the real migrations and in-memory fakes — the one per-isolate memo is the
  parsed teaser roster in `src/roster`, keyed on the ASSETS binding and never holding a failed
  read), and its CPU budget (Workers Free,
  10 ms a request) forbids image work in the Worker — the browser keys, crops and re-encodes, and
  the Worker only streams and hashes bytes (to Gemini, R2 and back).

## 3.1 Minigame Boundary Rules

- Minigame engine contracts live in `packages/minigames/core`.
- Concrete minigames live in subdirectories of `packages/minigames` other than `core` (for example `packages/minigames/<minigameId>`). For the current iteration, minigame renderer modules are React-first.
- Server adapters/projections for minigames live under `apps/server/src/minigames/**`.
- Presentation both the app and minigame packages draw lives in a package, never in `apps/client`: the character cast, with the cast's own share of the team look (`resolveTeamApparel`, `resolveTeamSilhouette`, the team colour variants), in `packages/cast` (`@wingnight/cast`), the host/display design system — style tokens, `<TakeoverStage>`, `<TakeoverCanvas>`, `RunningTotals` — in `packages/surface` (`@wingnight/surface`), and the sound — the one AudioContext, the `sfx`/`voice` buses, the tone and noise voices, the cue-table board and the house cues — in `packages/audio` (`@wingnight/audio`). A game with sounds of its own is a cue table on that board (FAPPY's `audio/`), never a second AudioContext. Minigame packages never import from `apps/client`; if a minigame needs something the app draws, it moves into one of those first. The team identity kit (`TeamWordmark`, `TeamEmblem`, `TeamAmbient`, `TeamLineup`, `resolveTeamTheme`) is the known case still in `apps/client`: no minigame draws one yet, and it moves the day one does. Three mechanisms enforce the ban and none of them is a convention: `apps/client/package.json` declares no `main`/`types`/`exports`, `tsconfig.base.json` declares no `paths`, and no minigame package declares the dependency.
- Display-facing minigame view contracts (for example `selectDisplayView`) must never include answer/secret fields; only host views may include privileged fields. Do not add answer fields to shared snapshot display-view contracts until host-only filtering or secret channels are implemented.

## 3.2 Minigame Projection Guardrails

- Server-owned projections are the only source for `minigameHostView` and `minigameDisplayView` snapshot fields; clients must not assemble or derive these view models.
- Host-only answer/secret payloads must stay in server runtime state and host projections only; never copy privileged fields into display-facing snapshot contracts.
- Any minigame projection change must include tests asserting display-safe payloads remain answer-free.

## 3.3 The One Display-Reported Event

Three seats connect: HOST (the tablet), DISPLAY (the TV) and PLAYER (a guest's phone, §3.4).
The seat guard (`resolveAuthorizedSocketClientRole`) seats HOST only for the laptop itself
(`isLoopbackPeer`) or a socket offering the host control token (`hostControlToken`), and refuses
anything else with `host_auth_required`.
Every client→server event from a host or a display that mutates the room carries a `hostSecret`
and runs a host-authorized mutation, with exactly one exception: `music:trackEnded`. The display
owns the room's single `<audio>` element, so the display is the only client that can know a track
finished — and the lobby playlist has to advance on its own or the music dies after track one.

The rules that keep this from eroding "the display is read-only" (SPEC.md §1):

- It is a REPORT, not a command. The payload names the `source` and `trackIndex` that just ended,
  and `reportRoomMusicTrackEnded` ignores it unless that is still the track the room believes is
  playing. A replay, a stale report from a reconnected display, and a second display reporting the
  same track are all no-ops.
- It may only ever touch `musicPlayback`. Nothing reachable from a display-reported event may
  advance a phase, move a turn cursor or change a score.
- It is accepted only from a display on the laptop. The server registers the listener only on a
  socket seated as DISPLAY whose handshake was loopback (`isLoopbackPeer`: loopback address, a
  loopback Host header, and a loopback Origin or none), because the laptop is what drives the TV.
  A display opened on a guest's phone over the Wi-Fi may watch, but it gets no say in the music,
  and a HOST socket has no listener for the report at all.
- It stays alone. A second display-reported event needs a decision in `AGENTS.md`, not a second
  entry in `REPORTED_EVENTS` — the exception is defensible precisely because it is one.

Music playback itself is server-authoritative like `timer`: the display renders `musicPlayback` and
derives nothing. A cue that decides what should be playing from `phase` is a bug.

## 3.4 The PLAYER Seat (Guest Phones)

A guest's phone connects as `PLAYER` with
`auth = { clientRole: "PLAYER", joinToken, claimSecret? }`. The seat guard
(`socketServer/seatGuard`) seats it on the current join token OR a live claim secret (so phones
already holding a face survive a new code), and refuses anything else with the connect error
`player_auth_required` — never downgraded to DISPLAY, the same rule HOST has with
`host_auth_required`.

- **Secrets live in one place.** The join token and every claim secret live only in the
  server's claim store (`apps/server/src/playerClaims`). `RoomState` carries ids alone —
  `claimedPlayerIds` and `connectedPlayerIds` — so no snapshot to any role can seat a phone.
  The join token reaches the TV over `display:playerJoinToken`, emitted only to DISPLAY sockets
  whose handshake was loopback (the laptop drives the TV): on connect, on every rotation, and
  in answer to `display:requestPlayerJoinToken`, a read the laptop's display makes when its
  listener attaches late. A display on the Wi-Fi has no listener for the ask and never
  receives the token.
- **Its own allow-list.** A phone's snapshot is `PLAYER_SAFE_ROOM_STATE_KEYS`, built key by key
  — never the display's list minus a key. It never carries `minigameHostView`, `gameConfig`,
  the playlists or (for now) `minigameDisplayView`; a game's phone surface adds exactly the
  fields it needs. Anything only one player may see goes over that player's own room
  (`player:<id>`) as its own event (`player:self` today), never into the shared snapshot.
- **One holder per room.** `player:<id>` only ever contains the socket the store says holds
  that face. Every path that ends a claim the holder did not end itself — host free, roster
  prune, reset, the same secret on another socket, "this isn't me" from another tab, another
  face claimed from the same Wi-Fi address — announces it, and the socket layer sends the
  holder `player:claimGone { playerId, reason }` and removes it from the room.
- **The phone family.** `player:claim { playerId, claimSecret? }` and `player:release
  { claimSecret }` are registered only on PLAYER sockets, answer on a Socket.IO ack (so a claim
  secret goes back to the one socket that asked), and share a per-socket token bucket
  (`rate_limited` when spent). Claiming a face another phone holds is refused; claiming your
  own (same socket or same secret) is idempotent; claiming a second face releases the first,
  and so does a claim from the same non-loopback address. A phone reconnecting with its secret
  is re-bound before its first paint. Claim-flag broadcasts are coalesced to one per 100 ms.
- **The host's controls.** `setup:releasePlayerClaim` frees one face and
  `setup:rotatePlayerJoinToken` prints a new join code without touching claims (unseated phone
  sockets are dropped; seated ones stay). Both are host-authorized and accepted in any phase;
  the tablet shows them on the SETUP Players list only.
- **Ids are positional.** Every site that rewrites `players` prunes the claim store:
  `resetGameToSetup` and `resetRoomState` clear every claim and rotate the join token (which
  drops every PLAYER socket); `setRoomStatePlayers` (content reload), `startQuickPlay` and
  `setRoomStateFatalError` drop a claim whose id is gone or now names somebody else (name and
  `avatarSrc` both compared). A new player-rewrite site must prune too.
- **A phone is not a host.** Nothing a PLAYER socket can send may advance a phase or move a
  turn cursor, lock a question or reveal one. Phone input reaches a game reducer only through
  `player:minigameAction`, and only as play: a contestant's own arcade leg, or a crew player's
  pad in a game the whole team plays at once (§3.5). Either plays the turn and so moves its score
  as the tablet would. Every other game is tablet-only: there are no phone answers and no side
  bets on the night.
- **No phone message can take the server down.** `player:minigameAction` names its game by a
  known `MinigameType` or is malformed, every lookup by a wire-borne game name tolerates an
  unknown one (`findMinigameRuntimePlugin`), and every phone-family listener runs guarded: a fault
  is logged through the logger and acked `server_error`, never thrown into Socket.IO's loop. A
  new phone event registers through the same guard (`onGuarded`).

## 3.5 The Contestant's Phone (Arcade Turns)

The arcade relays (`CONTESTANT_MINIGAME_TYPES`: FAPPY, SCHLONIC, JOUST) can be played
leg by leg on each contestant's own phone. It is the one place a PLAYER socket changes game
state, and these rules keep it from becoming a second host:

- **The host decides, per round, and the turn locks it.** `game:setRoundDeviceMode` (host secret,
  any phase, phone rounds only — relay or crew, `isPhoneMinigameType`) sets `roundDeviceModes[round]` to `phones` (the default) or
  `tablet`. A leg whose contestant has no phone holding their face is the tablet's either way. A turn's briefing (entering MINIGAME_INTRO) locks the round's mode into
  `RoomState.contestantTurn.deviceMode`; a change lands from the next team's turn, never mid-turn.
- **The game says whose leg it is.** A runtime opts in with `selectContestant` (the leg in hand and
  whose it is) and `contestantActionTypes` (its inputs and the end of its own run — never a skip, a
  reset, a retake or anything that paces the room, which the registry test pins). The server derives
  `contestantTurn` from those and the claim flags after every mutation; no client derives it.
- **One log writer per leg.** The phone controls the leg in hand only in phones mode, for a
  contestant whose face is claimed and connected, on a leg the tablet does not hold. While it does,
  the tablet's `minigame:action` for a contestant action type is refused; the host's hatches (skip,
  reset, `minigame:takeBack`, JOUST's next shot) always land. A leg the tablet has written to, or
  the host took back, is the tablet's for the rest of the turn (`tabletLegIndexes`).
- **The phone sends only its own leg.** `player:minigameAction` is the host's envelope without the
  secret, authorized by the face the socket holds and nothing in the payload: the game in play, a
  phones turn, a contestant action type, this player's leg, the phone holding it. Past that it takes
  the tablet's road (`applyMinigameAction`): the same `receivedAtMs` stamp, the same undo point. It
  has its own token bucket, sized from the runners' real input rates.
- **The host view goes to one phone.** `player:minigameHostView` is emitted only to the current
  contestant's `player:<id>` room, only while their phone holds the leg, only for an arcade relay —
  whose host view equals its display view (each runtime's tests pin it). The shared player snapshot
  never carries `minigameHostView`; it carries `contestantTurn` (ids, a leg number, a mode).
- **The server keeps the clock.** A deadline a game enforces (`selectDeadlineAction`: FAPPY's relay
  limit) is fired by the server's own scheduler, so it lands with the phone gone.
- **The clients read `contestantTurn` and nothing else.** The player phone (`PlayerPhone`,
  `resolvePhoneTurn`) draws the game only when the snapshot says this player's phone holds the leg
  in hand — the game's own `HostSurface` with `seat="contestant"` inside the shared
  `PhoneGameFrame` (the teaser's landscape canvas and rotate card), sending through
  `player:minigameAction` (`utils/contestantLeg`). Every other phone on the team gets a card
  (briefing, you're next, watch the TV, grab the tablet); it never mounts the game. The tablet,
  while a phone holds or has dropped the leg, mounts no runner: `ContestantPhoneMonitor` mirrors
  the TV's own `DisplaySurface` inside `<SilentSurface>` (no board under it plays a sound) and
  keeps Take it back, the game's skip, reset and JOUST's next shot. The host sets each arcade
  round's mode from the deck (`DeviceModeSurface`): every arcade round before the night, the
  round in hand during a turn, the rounds to come between rounds.

**Crew turns** (docs/minigames/brawl-crew-spec.md). A second kind of phone turn, for a game the
whole active team plays at once with the TV as the one picture: Streets of Barrie and Base Borden
(`CREW_MINIGAME_TYPES`: BRAWL, BORDEN). A crew game's reducer keeps the fight's clock from each
action's `receivedAtMs`, and its `selectDeadlineAction` asks the server for a `pulse` while no
thumb moves.

- **A crew is not a contestant.** A relay has one leg in hand, one player whose leg it is and one
  device writing its log; a crew has none of the three. A crew game implements `selectCrew` in
  place of `selectContestant` — whose phones may send `contestantActionTypes` now, where the stage
  is, and each of those players' pads — and the registry test pins the hook to
  `CREW_MINIGAME_TYPES` and forbids a game from being both.
- **`RoomState.crewTurn`** is derived by the server after every mutation
  (`roomState/crewTurnState`) and is on the display's and the players' allow-lists. It carries the
  turn's locked device mode, the crew's player ids and a `CrewPad` each (a state, a slot, hearts)
  and nothing of the game's views. In a turn locked to the tablet it lists no pads.
- **The server says who sent it.** `MinigameRuntimeActionEnvelope.actorPlayerId` is stamped from
  the face the sending socket holds on every `player:minigameAction`, and is absent on a host or
  server action. A payload cannot set it. A crew game tells its players apart by it; nothing a
  phone sends names a player.
- **Membership is the whole check.** `player:minigameAction` for a crew game is refused unless the
  game is in play, the turn is locked to phones, the action is one of the game's
  `contestantActionTypes`, and the sender is in `crewTurn.playerIds` (`not_in_crew` otherwise).
  There is no leg to hold, so there is no take-back and no single writer; the tablet's own
  `minigame:action` is never refused on a crew's account, and the game decides what an action
  with no actor means.
- **A crew phone mounts a pad, never the game.** `MinigameRendererBundle.PadSurface` is handed the
  player's own pad and a dispatch; no host view is ever sent to a crew phone. The phone shell
  reads `crewTurn` and nothing else (`resolvePhoneTurn`: `crewBriefing`, then `pad` for every
  player the turn lists, at once), draws the pad full-screen at the phone's own size
  (`PlayerPhone/CrewPadScreen`), and sends through `contestantLeg.dispatchTo`.

---

# 4) Component & Utility Structure

- Components and utilities must be small and focused.
- Each component/util lives in its own descriptive folder.
- Use `index.tsx` for components.
- Use `index.ts` for utilities.
- Tests live alongside implementation as `index.test.ts` or `index.test.tsx`. The exception is a
  flow test that crosses sibling modules: `apps/server/src/roomState/` keeps those as folder-level
  specs (`phaseTurnFlow.test.ts`, `scoringRecovery.test.ts`, …).
- Styles must be in `styles.ts` and imported into components.
- Component entry files must import styles via namespace: `import * as styles from "./styles"`.
- Export semantic style keys from `styles.ts` (for example `container`, `heading`, `card`), not `*ClassName`-suffixed names.
- If a util is only used by one component, it may live inside that component’s folder.
- Subcomponents follow the same modular structure.

Everything must remain modular and composable.

## 4.1 UI Decomposition Guardrails (Required)

- Component `index.tsx` files should stay under ~220 lines; hard cap is 260 lines unless explicitly allowlisted in lint config.
- `styles.ts` files should stay under 140 lines.
- Both caps are lint rules on every house component tree, not only the app's: `apps/client/src/components/**`, `packages/cast`, `packages/scenery`, `packages/surface` and `packages/minigames/*/src/client/**` (`eslint.config.mjs`).
- If a component renders phase-specific surfaces (for example setup/eating/results), each phase surface should be extracted to a subcomponent once the parent file approaches the cap.
- New UI tasks must not add another major section into an already over-cap component without an accompanying extraction.
- When touching a large component, leave it more modular than you found it (extract at least one coherent subcomponent when practical).

Expectation for UI changes:
- Name the parent component and the subcomponents extracted from it in the commit message.
- Add/adjust tests at the extracted component boundary (not only at the monolithic parent).

---

# 5) Naming Conventions

- Components: PascalCase
- Hooks: useSomething
- Utilities: camelCase
- Constants: SCREAMING_SNAKE_CASE
- Socket events: domain:action (example: game:nextPhase)

Prefer `type` over `interface` unless declaration merging is required.

---

# 6) State Rules

- Single source of truth: server RoomState.
- Client stores only snapshot + local UI state.
- No recalculating scores client-side.
- No hidden derived state.

## 6.1 Team-Turn Contract

- Round execution is per-team: `MINIGAME_INTRO -> EATING -> MINIGAME_PLAY -> TURN_RESULTS` repeats for each team before `ROUND_RESULTS`.
- `RoomState` team-turn fields (`turnOrderTeamIds`, `roundTurnCursor`, `activeRoundTeamId`, `completedRoundTurnTeamIds`, `activeTurnTeamId`) are server-authored snapshot contract fields. `activeTurnTeamId` is minigame turn state used by minigame UI surfaces and must never be client-authored.
- EATING participation and minigame score mutations must be accepted for the active team only.
- Round points are accumulated across team turns and applied once when entering `ROUND_RESULTS`.

---

# 7) Timers

- Timers must live on server.
- Timer state must include `endsAt` timestamp.
- Client renders countdown but does not control timer truth.

---

# 8) Content Packs

- Content loads via a single contentLoader module.
- Loading order: `<root>/local/` → `<root>/sample/`, and for the night pack alone, the repo's
  committed `content/sample/` as a floor.
- The root is resolved once, by `resolveContentRootDir`: `WN_CONTENT_ROOT_DIR` if set, else the
  night pack at `~/wing-night-content` if it exists, else the repo's `content/`. Never re-derive it.
- The night pack lives OUTSIDE the repo so every worktree shares one copy of gitignored party
  content. See CLAUDE.md for its layout.
- Images in content (`avatarSrc`, GEO `imageSrc`) are pack-relative with no leading slash and are
  served by the SERVER at `CONTENT_ASSET_ROUTE_PATH`; resolve them with `resolveContentAssetSrc`,
  never by interpolating the route. Real assets do not live in the client's `public/` directory —
  the client and server are separate origins, so a root-relative asset URL 404s on the TV.
- `pnpm pack:pull` (`tools/pull-guests`) is the only path from the guest portal into the pack,
  and it is one way: it writes guests' names, picked teams and outfits into `players.json` and
  their kept heads into `assets/avatars/`, atomically and backed up, and never renames or removes
  a player. CLAUDE.md "The night pack" states the merge rules (a pick wins, outfits merge genre by
  genre). Nothing on the night reads the portal.
- All content must be validated before game start.
- Invalid content blocks start with clear error.
- Never scatter direct JSON loads across components.

---

# 9) Testing Standards

Unit Tests (Node's test runner — `tsx --test` in the packages, `node --test` for the tools):
- Scoring logic
- Game state transitions
- Content validation
- Config parsing

E2E Tests (Playwright):
- Host ↔ Display sync
- Phase transitions
- Refresh rehydrate behavior

Avoid flaky timing-based tests.
Mock timers where possible.

---

# 10) Error Handling

- Use centralized logger utility.
- Log phase transitions and score mutations on server.
- Display must never crash on recoverable errors.
- Fatal content errors should block game start clearly.

---

# 11) Escape Hatch Rule

For any new feature or mini-game:
- Host must be able to skip.
- Host must be able to redo.
- Host must be able to manually override score.

Never remove escape hatches.

---

# 12) TypeScript Rules

- `strict: true`
- No `any` (use `unknown` + validation).
- Use `satisfies` for config objects.
- Shared schemas live in `packages/shared`.

---

# 13) Dependency Discipline

- No new dependency without justification.
- Prefer standard library and small utilities.
- If adding a dependency, state the reason in the commit message.

---

# 14) Code Philosophy

- Keep functions pure where possible.
- Prefer small, testable units.
- Avoid deep nesting and large files.
- Optimize for clarity over cleverness.
- Avoid premature abstraction.
- Build for party reliability first.

---

# 15) UI Copy Rules

- Do not hardcode user-facing copy directly inside components.
- For component-specific text, colocate copy in the component folder as `copy.ts`.
- For shared text, use typed feature modules under `apps/client/src/copy/` (for example `host.ts`, `display.ts`, `common.ts`).
- Components should remain presentational and consume copy values via imports.
- Structure copy modules so future i18n integration can be added without rewriting component logic.

---

# 16) UI Theme Rules

- For any client UI styling change, read `DESIGN.md` first and use its canonical semantic color tokens.
- Use Tailwind theme token classes from `apps/client/tailwind.config.ts` in component `styles.ts` files.
- Do not hardcode colours — hex, `rgb()`, `rgba()`, `hsl()` — in a house `styles.ts` or in `packages/surface/src/styleTokens/index.ts`. The house trees are `apps/client/src/components/**`, `packages/cast/src/**`, `packages/scenery/src/**`, `packages/surface/src/**` and the minigame packages, as `tools/eslint-plugin-wingnight/rules/houseComponentPaths.mjs` marks them. A token colour that needs an alpha inside an arbitrary value is `theme(colors.gold/35%)`. Scene art that `DESIGN.md` licenses to carry its own palette lives in a `palette.ts` or in a `scene*`-named export, which the rule exempts by name.
- For Host and display surfaces, prefer the shared design system exported from `packages/surface` (`@wingnight/surface`) — the style tokens (mini-rail, stage hero, deck row, CTA + heat strip, the marquee strings) and the takeover layouts — over re-implementing the same shapes. **This rule and §3.1's ban on importing `apps/client` used to contradict each other**, because the tokens lived at `apps/client/src/components/HostControlPanel/styleTokens/` where no minigame could reach them; a minigame surface could obey one or the other and not both, which is why nine of them invented a takeover anatomy apiece. The tokens are in a package now and both rules hold at once. See `DESIGN.md` §2.1.1 for the host shell's anatomy and §2.1.2 for the takeover's.

---

Wing Night is optimized for real-world playtesting.

Stability > cleverness.  
Clarity > complexity.  
Fun > perfection.
