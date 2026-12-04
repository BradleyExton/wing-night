/**
 * Which Playwright suites a set of changed files calls for.
 *
 * `pnpm test` excludes Playwright, and which suite a change owes used to be a paragraph in
 * CLAUDE.md that every session had to read and apply by hand. A change to the server paid for six
 * minutes of browser it did not need, and a change to a minigame's `.tsx` sometimes shipped
 * without them. These are that paragraph's rules, as data, so `pnpm verify` applies them.
 *
 * The rules are a floor, not a judgement: they name the paths whose only proof is a browser. A
 * change elsewhere that you know reaches a screen still deserves `pnpm verify --all`.
 */

/** The party app in a browser: `pnpm test:e2e`. */
const E2E_PATTERNS = [
  /^apps\/client\/src\//,
  /^packages\/minigames\/.+\.tsx$/,
  /^tests\/e2e\//,
  // The suite's own harness: a change here can only be proved by running what it drives.
  /^playwright\.config\.ts$/,
  /^tools\/e2e-content-root\//,
  /^tools\/playwright-ports\//
];

/** The guest portal on wingnight.tv: `pnpm test:e2e:portal`. */
const PORTAL_PATTERNS = [
  /^apps\/teaser-worker\//,
  /^packages\/shared\/src\/guestPortal\//,
  /^packages\/avatar-head\//,
  /^apps\/client\/src\/components\/Portal[^/]*\//,
  /^tests\/e2e-portal\//,
  /^playwright\.portal\.config\.ts$/,
  /^tools\/playwright-ports\//
];

const firstMatch = (changedFiles, patterns) => {
  return changedFiles.find((file) => patterns.some((pattern) => pattern.test(file))) ?? null;
};

/**
 * @param {string[]} changedFiles - repo-relative paths, forward slashes, as `git diff --name-only`
 *   prints them.
 * @returns {{ e2e: string | null, portal: string | null }} for each suite, the first changed file
 *   that calls for it (so the run can say why), or null when nothing does.
 */
export function planSuites(changedFiles) {
  return {
    e2e: firstMatch(changedFiles, E2E_PATTERNS),
    portal: firstMatch(changedFiles, PORTAL_PATTERNS)
  };
}

/**
 * The line Playwright's list reporter ends on, pulled out of a run's output: "72 passed (1.8m)",
 * with "1 flaky" or "2 failed" ahead of it when there were any. A flaky test passed on its retry
 * and leaves the exit code at zero, so the count is the only place it shows.
 *
 * @param {string} output - everything the run printed.
 * @returns {string} the counts on one line, or "" when the run never got as far as a summary.
 */
export function summarisePlaywright(output) {
  return output
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => /^\d+ (passed|failed|flaky|skipped|interrupted|did not run)\b/.test(line))
    .join(", ");
}
