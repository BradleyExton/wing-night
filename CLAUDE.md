# Wing Night

LAN-first party game: an authoritative Node server, a host tablet surface and a TV display, synced
over Socket.IO. `SPEC.md` is the product scope, `DESIGN.md` the visual system, `AGENTS.md` the
engineering standards, `BACKLOG.md` what's left to build,
`docs/minigame-design-principles.md` what makes a minigame worth building, and `README.md` how to
run a night.

## Verify before claiming done

Every change ends in a runnable check, and the output is the evidence — "tests pass" is a claim, a
green run is proof. The whole gate is one command:

```bash
pnpm verify
```

It runs lint, typecheck and the unit tests side by side, then the Playwright suites the diff
against main calls for, on the pinned ports below. Its last line names every step it ran and
every one it skipped, with the reason: quote that line. `pnpm verify --all` runs both suites
whatever changed; use it when a change outside the paths below still reaches a screen. The rules
it applies are in `tools/verify/index.mjs`, and the rest of this section is what it runs, for
when one step needs running alone.

```bash
pnpm lint && pnpm typecheck && pnpm test
```

`pnpm test` **excludes Playwright**. Any change under `apps/client/src/**`,
`packages/minigames/**/*.tsx`, or `tests/e2e/**` also needs:

```bash
CI=1 WN_E2E_SERVER_PORT=3100 WN_E2E_CLIENT_PORT=5273 pnpm test:e2e
```

`CI=1` disables `reuseExistingServer` and the pinned ports keep the suite off 3000/5173, which are
routinely held on this machine. Without them a run can silently verify a foreign dev server's code
and report it green.

The suite boots two stacks, the pinned pair and one port above each (3101/5274), so both pairs
must be free. Room specs run one at a time on the first, the phone specs on the second, and the
`*-sandbox.spec.ts` files in parallel beside them; `playwright.config.ts` says which spec goes
where. A new spec that plays a room needs no placing. A new sandbox spec gets its parallelism
from its name, and must stay on `devSandboxPath` and off the server.

Any guest-portal change (`apps/teaser-worker/**`, `packages/shared/src/guestPortal/**`,
`packages/avatar-head/**`, the teaser's `Portal*` pages, `tests/e2e-portal/**`) also needs:

```bash
CI=1 WN_E2E_PORTAL_WORKER_PORT=8797 WN_E2E_PORTAL_CLIENT_PORT=5283 pnpm test:e2e:portal
```

If a check fails, say so with the output. If a step was skipped, say that.

## The night pack

The real content for a party — roster, teams, party music, generated heads, party photos, and the
`GEMINI_API_KEY` the avatar importer needs — lives in ONE directory outside the repo:

```text
~/wing-night-content/
  .env                       GEMINI_API_KEY (import:avatars, import:recreate and the
                             RECREATE forger at party time all read it here) and
                             WINGNIGHT_ADMIN_API_TOKEN (the Worker's ADMIN_API_TOKEN, for pack:pull)
  local/players.json         roster; avatarSrc is pack-relative ("avatars/rob.png")
  local/teams.json           teams, genres, anthem filenames
  local/audio/lobby/*.mp3    SETUP lobby playlist
  local/audio/eating/*.mp3   EATING playlist, the bed under the wings
  local/teams/audio/*.mp3    team anthems
  local/assets/avatars/*     generated heads, served at /content-assets/avatars/…
  local/assets/photos/*      party photos (GEO, RECREATE sources), served at
                             /content-assets/photos/…
  local/assets/sfx/<game>/<cue>-N.mp3  recorded sound-effect takes; a cue with none is synth
  local/minigames/geo.json   GEO prompts: photo, answer coordinates
  local/minigames/song-guess.json      Name That Cheese prompts
  local/minigames/song-guess/audio/*.mp3  their clips, served at /song-audio/…
  local/minigames/recreate.json  RECREATE targets: source photo, authored prompt, ingredients
  local/assets/recreate/targets/*   the targets import:recreate painted from that file
  local/assets/recreate/attempts/*  the forgeries the server painted on the night (keepsakes)
  local/avatar-sources/*     input photos + manifest for import:avatars
```

It is outside the repo because every session runs in its own worktree and all of this is
gitignored — inside, each worktree starts empty and the copies drift. `pnpm dev`, every
`.claude/launch.json` stack and the three import tools resolve it with no setup:
`resolveContentRootDir` uses the pack when `~/wing-night-content` exists and the repo's `content/`
when it does not.
`WN_CONTENT_ROOT_DIR` overrides both (see `.env.example`), which is how the e2e stack stays on its
own seeded root. The server logs the root it resolved at boot as `server:contentRoot`.

Guests, the heads they made and the team they picked on wingnight.tv come down with
`pnpm pack:pull` (`--dry-run` first to see the diff): one-way, it adds guests as players, writes a
pick onto the player's `team` (a guest with no pick leaves it alone), merges the guest's `outfits`
into the player's genre by genre (each genre the guest dressed or stripped bare replaces the
player's; a genre the guest never touched, hand-dressed or not, is kept), never renames or removes a
player, and backs up `players.json` and the avatar manifest beside themselves before it writes.
Nothing else comes down.

A bird's outfit is `outfits` on a player in `players.json`, kept per genre and drawn for the
player's current team: `"outfits": { "metal": { "top": { "item": "battle-vest-a" }, "sleeve":
{ "item": "flame-sleeve-b", "style": "ink" } } }`. Item ids are the catalogue's
(`packages/shared/src/outfit`); an id it does not know is skipped with a boot warning, not an error.

Any file the pack does not carry — a minigame prompt bank it has no version of, say — falls back
to the repo's committed `content/sample/`, so the pack only holds what a party actually customises. A
file the pack does carry replaces the sample's whole: the pack has its own `gameConfig.json`, so
the night's rounds, rules and timers are the pack's and a sample edit never reaches the party.

Asset paths in content are **pack-relative with no leading slash** (`avatars/rob.png`,
`photos/hot-ones/cottage.jpg`). `resolveContentAssetSrc` addresses those against the server origin,
because the client and server are always separate origins. A leading slash
(`/sample-assets/geo/eiffel-tower.svg`) means "Vite serves this" and is left alone — that is the sample
pack's committed placeholder art in `apps/client/public/sample-assets/`. No party content lives
under `apps/client/public/`; its other images are the app's own (the TV's illustrations in
`display/`, the mockups).

## Conventions

- Tests are colocated: `index.test.ts` next to `index.ts`. Name them `does X when Y`.
- A module with public exports is a folder with an `index.ts`, so consumers import the folder.
- Design prototypes live in `apps/client/public/mockups/` — look there before styling any surface.
- The client and server are always separate origins (no dev proxy), so server-served asset URLs must
  be absolute or they 404 on the TV.
