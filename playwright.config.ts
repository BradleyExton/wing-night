import { defineConfig, devices } from "@playwright/test";

import { resolveE2eContentRootDir } from "./tools/e2e-content-root/index.ts";
import { resolvePort } from "./tools/playwright-ports/index.mjs";

// Ports are env-overridable so a gate run can boot its own stack on dedicated ports instead of
// reusing whatever dev server holds 3000/5173 — reuse silently tests a foreign worktree's code and
// reports it green. Defaults keep interactive `pnpm test:e2e` and CI on the conventional ports; the
// verify commands in CLAUDE.md pin the dedicated ones (3100/5273).
const serverPort = resolvePort(process.env, "WN_E2E_SERVER_PORT", 3000);
const clientPort = resolvePort(process.env, "WN_E2E_CLIENT_PORT", 5173);

// A stack is one server, the room it holds in memory, the content root it reads and the Vite
// client built to talk to it. The server holds exactly one room, so specs that play a room can
// only run side by side when each set has a stack to itself. There are two: the second sits one
// port above the first on both sides (3101/5274 under the gate's pins), so the verify command
// names one pair and still gets both.
//
// A Vite per stack rather than one client told at runtime which server to use: the server origin
// is baked in when Vite starts (VITE_SOCKET_SERVER_URL), so a page loaded from a stack's client
// cannot reach the other stack's room by any route, including the phone pages a spec opens from
// the TV's QR.
type Stack = { name: string; serverPort: number; clientPort: number; clientOrigin: string };

const stackAt = (name: string, offset: number): Stack => ({
  name,
  serverPort: serverPort + offset,
  clientPort: clientPort + offset,
  clientOrigin: `http://localhost:${clientPort + offset}`
});

const roomStack = stackAt("room", 0);
const phonesStack = stackAt("phones", 1);

const webServersFor = (stack: Stack) => [
  {
    // Seeds the stack's throwaway content root in the same shell, before the server boots — see
    // tools/e2e-content-root/seedCli.ts for why this is not Playwright's globalSetup.
    command: `node tools/e2e-content-root/seedCli.ts ${stack.name} && pnpm --filter @wingnight/server dev`,
    url: `http://127.0.0.1:${stack.serverPort}/health`,
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
    env: {
      // The server reads its port from PORT (apps/server/src/index.ts); without this the
      // override would move the health-check URL but not the process it probes.
      PORT: String(stack.serverPort),
      // `config:apply` writes <root>/local/ and local wins over sample on every later read,
      // so a suite that drives the config wizard against the repo's own content/ would
      // permanently rewrite the round-1 values host-display-sync.spec.ts asserts on — and
      // a stack's specs run in filename order on one worker, so an admin-* spec sorts first and
      // reddens everything after it. The command above seeds this root from content/sample.
      WN_CONTENT_ROOT_DIR: resolveE2eContentRootDir(stack.name)
    }
  },
  {
    // `exec vite`, not `dev -- <flags>`: pnpm forwards the `--` itself, and Vite then ignores
    // every flag after it — the previous `dev -- --port 5173` was inert and only appeared to
    // work because 5173 is Vite's default. `exec` hands the flags straight to Vite.
    // --strictPort: Vite otherwise hops to the next free port, leaving Playwright polling a URL
    // nothing is bound to. Failing loudly on the requested port is the point.
    command: `pnpm --filter @wingnight/client exec vite --host 127.0.0.1 --port ${stack.clientPort} --strictPort`,
    url: stack.clientOrigin,
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
    env: {
      VITE_SOCKET_SERVER_URL: `http://127.0.0.1:${stack.serverPort}`
    }
  }
];

// The minigame sandbox specs: each one opens `/dev/minigame/<slug>?seed=fixture`, which boots the
// runtime in the page from the package's bundled fixture and never reaches the server. Nothing is
// shared between them, so they run side by side. The name is the contract: a spec called
// `*-sandbox.spec.ts` stays on `devSandboxPath` and off the server.
// `sandbox-content-pack.spec.ts` reads the server's pack, which the config wizard spec rewrites,
// so it deliberately does not match.
const SANDBOX_SPECS = /-sandbox\.spec\.ts$/;

// The specs that play a room across the tablet, the TV and guests' phones. They are half the
// room specs' running time and touch nothing the others do, so they are the set that gets the
// second stack. Moving a spec between stacks is a matter of balance, never of correctness.
const PHONE_SPECS = /(contestant-phones|player-phone-join)\.spec\.ts$/;

export default defineConfig({
  testDir: "./tests/e2e",
  fullyParallel: false,
  retries: process.env.CI ? 1 : 0,
  // One worker for each stack and two for the sandboxes. All three projects run at the same
  // time, and the three lanes finish within seconds of each other, so the suite takes about as
  // long as the slower stack's specs do on their own. More sandbox workers would not finish it
  // sooner, and would starve it: these specs read real-time sims, and a starved page skips the
  // frames they are waiting to see.
  workers: 4,
  reporter: process.env.CI ? [["github"], ["html", { open: "never" }]] : "list",
  use: {
    baseURL: roomStack.clientOrigin,
    trace: "on-first-retry"
  },
  projects: [
    {
      // Everything that plays the one room a server holds in memory: these specs share that
      // room, so they run one at a time, in filename order, and each resets it on the way in.
      // A new spec lands here unless its name says otherwise, which is the safe default.
      name: "room",
      testIgnore: [SANDBOX_SPECS, PHONE_SPECS],
      workers: 1,
      use: { ...devices["Desktop Chrome"] }
    },
    {
      // The same rules as `room`, in the second stack's room.
      name: "phones",
      testMatch: PHONE_SPECS,
      workers: 1,
      use: { ...devices["Desktop Chrome"], baseURL: phonesStack.clientOrigin }
    },
    {
      name: "sandbox",
      testMatch: SANDBOX_SPECS,
      fullyParallel: true,
      use: { ...devices["Desktop Chrome"] }
    }
  ],
  webServer: [...webServersFor(roomStack), ...webServersFor(phonesStack)]
});
