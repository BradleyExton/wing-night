import assert from "node:assert/strict";
import { test } from "node:test";

import { planSuites, summarisePlaywright } from "./index.mjs";

test("does call for neither suite when nothing a browser draws has changed", () => {
  assert.deepEqual(
    planSuites(["apps/server/src/index.ts", "packages/shared/src/joust/index.ts", "BACKLOG.md"]),
    { e2e: null, portal: null }
  );
  assert.deepEqual(planSuites([]), { e2e: null, portal: null });
});

test("does call for the party suite when the client changes, and names the file", () => {
  assert.deepEqual(planSuites(["README.md", "apps/client/src/components/HostShell/index.tsx"]), {
    e2e: "apps/client/src/components/HostShell/index.tsx",
    portal: null
  });
});

// A minigame's sim is covered by its unit tests; only what it draws needs a browser.
test("does call for the party suite when a minigame's tsx changes but not its ts", () => {
  assert.equal(planSuites(["packages/minigames/joust/src/client/Scene/index.tsx"]).e2e !== null, true);
  assert.equal(planSuites(["packages/minigames/joust/src/runtime/index.ts"]).e2e, null);
});

test("does call for the party suite when a spec or the suite's own harness changes", () => {
  for (const file of [
    "tests/e2e/smoke.spec.ts",
    "playwright.config.ts",
    "tools/e2e-content-root/index.ts",
    "tools/playwright-ports/index.mjs"
  ]) {
    assert.equal(planSuites([file]).e2e, file);
  }
});

test("does call for the portal suite alone when only the portal's side changes", () => {
  for (const file of [
    "apps/teaser-worker/src/index.ts",
    "packages/shared/src/guestPortal/index.ts",
    "packages/avatar-head/src/index.ts",
    "tests/e2e-portal/portal.spec.ts",
    "playwright.portal.config.ts"
  ]) {
    assert.deepEqual(planSuites([file]), { e2e: null, portal: file });
  }
});

// The portal's pages live in the client, so they are both the client and the portal.
test("does call for both suites when a teaser Portal page changes", () => {
  const file = "apps/client/src/components/PortalWardrobe/index.tsx";

  assert.deepEqual(planSuites([file]), { e2e: file, portal: file });
});

// `tests/e2e-portal/` begins with `tests/e2e`: a portal spec must not buy a party run.
test("does keep a portal spec from calling for the party suite", () => {
  assert.equal(planSuites(["tests/e2e-portal/wardrobe.spec.ts"]).e2e, null);
});

test("does pull the counts out of a Playwright run, flaky and failed included", () => {
  assert.equal(summarisePlaywright("  ✓  1 [room] › smoke\n\n  72 passed (1.8m)\n"), "72 passed (1.8m)");
  assert.equal(
    summarisePlaywright("\n  1 failed\n    [sandbox] › x\n  2 flaky\n  69 passed (2.5m)\n"),
    "1 failed, 2 flaky, 69 passed (2.5m)"
  );
  assert.equal(summarisePlaywright("Error: http://127.0.0.1:3100/health is already used"), "");
});
