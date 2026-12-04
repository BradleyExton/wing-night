// `pnpm verify`: the whole gate in one command.
//
// Lint, typecheck and the unit tests run side by side, then whichever Playwright suites the
// change calls for (tools/verify/index.mjs) run one after the other on the gate's own ports.
// `pnpm verify --all` runs both suites whatever changed.
//
// Every step's full output goes to `.playwright/verify/<step>.log` (gitignored). The terminal
// gets one line a step, the tail of anything that failed, and a last line that says what ran,
// what was skipped and why: that line is the evidence, so it never rounds a skip up to a pass.

import { spawn, spawnSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";

import { planSuites, summarisePlaywright } from "./index.mjs";

const LOG_DIR = resolve(process.cwd(), ".playwright/verify");
const FAILURE_TAIL_LINES = 60;

const flags = process.argv.slice(2);
const unknownFlag = flags.find((flag) => flag !== "--all");

if (unknownFlag !== undefined) {
  console.error(`pnpm verify: unknown option "${unknownFlag}". The only one is --all.`);
  process.exit(2);
}

const runEverySuite = flags.includes("--all");

const git = (args) => {
  const result = spawnSync("git", args, { encoding: "utf8" });

  return result.status === 0 ? result.stdout.trim() : null;
};

// Everything this checkout has that the shipped main does not: commits since the two parted,
// staged and unstaged edits, and files git has not been told about yet. `origin/main` first,
// because a worktree's local `main` is often behind the one that was pushed.
const readChangedFiles = () => {
  const base = git(["merge-base", "HEAD", "origin/main"]) ?? git(["merge-base", "HEAD", "main"]);

  if (base === null) {
    return null;
  }

  const tracked = git(["diff", "--name-only", base]);
  const untracked = git(["ls-files", "--others", "--exclude-standard"]);

  if (tracked === null || untracked === null) {
    return null;
  }

  return [...tracked.split("\n"), ...untracked.split("\n")].filter((file) => file.length > 0);
};

const runStep = (name, args, env = {}) => {
  const startedAt = Date.now();

  return new Promise((resolveStep) => {
    const child = spawn("pnpm", args, { env: { ...process.env, ...env } });
    let output = "";

    child.stdout.setEncoding("utf8");
    child.stderr.setEncoding("utf8");
    child.stdout.on("data", (chunk) => (output += chunk));
    child.stderr.on("data", (chunk) => (output += chunk));
    child.on("error", (error) => (output += `\n${error.message}\n`));
    child.on("close", (code) => {
      const passed = code === 0;
      const seconds = Math.round((Date.now() - startedAt) / 1000);
      const logFile = resolve(LOG_DIR, `${name}.log`);
      const counts = summarisePlaywright(output);

      writeFileSync(logFile, output, "utf8");
      console.log(`${passed ? "✓" : "✗"} ${name} ${seconds}s${counts ? ` (${counts})` : ""}`);

      if (!passed) {
        console.log(output.trimEnd().split("\n").slice(-FAILURE_TAIL_LINES).join("\n"));
        console.log(`  full output: ${logFile}\n`);
      }

      resolveStep({ name, passed, seconds, counts });
    });
  });
};

const describe = (result) => {
  return `${result.name} ${result.passed ? "passed" : "FAILED"} ${result.seconds}s${result.counts ? ` (${result.counts})` : ""}`;
};

mkdirSync(LOG_DIR, { recursive: true });

const changedFiles = readChangedFiles();
const plan = planSuites(changedFiles ?? []);
// No readable diff means no grounds for skipping anything.
const suiteReason = (trigger) => {
  if (runEverySuite) {
    return "--all";
  }

  return changedFiles === null ? "could not read the diff against main" : trigger;
};
const e2eReason = suiteReason(plan.e2e);
const portalReason = suiteReason(plan.portal);

const fast = await Promise.all([
  runStep("lint", ["lint"]),
  runStep("typecheck", ["typecheck"]),
  runStep("test", ["test"])
]);
const fastPassed = fast.every((result) => result.passed);
const summary = fast.map(describe);

// The pinned ports and CI=1 of CLAUDE.md's verify commands: the run boots its own stacks and
// never reuses a dev server that may be serving another checkout's code.
const suites = [
  {
    name: "e2e",
    reason: e2eReason,
    args: ["exec", "playwright", "test", "--reporter=list"],
    env: {
      CI: "1",
      WN_E2E_SERVER_PORT: process.env.WN_E2E_SERVER_PORT ?? "3100",
      WN_E2E_CLIENT_PORT: process.env.WN_E2E_CLIENT_PORT ?? "5273"
    },
    skipped: "no client, minigame tsx or e2e spec changed"
  },
  {
    name: "portal",
    reason: portalReason,
    args: ["exec", "playwright", "test", "--config", "playwright.portal.config.ts", "--reporter=list"],
    env: {
      CI: "1",
      WN_E2E_PORTAL_WORKER_PORT: process.env.WN_E2E_PORTAL_WORKER_PORT ?? "8797",
      WN_E2E_PORTAL_CLIENT_PORT: process.env.WN_E2E_PORTAL_CLIENT_PORT ?? "5283"
    },
    skipped: "no guest-portal file changed"
  }
];

let allPassed = fastPassed;

for (const suite of suites) {
  if (suite.reason === null) {
    summary.push(`${suite.name} skipped (${suite.skipped})`);
    continue;
  }

  if (!fastPassed) {
    summary.push(`${suite.name} NOT RUN (owed for ${suite.reason}; fix the failures above first)`);
    continue;
  }

  console.log(`… ${suite.name}: ${suite.reason}`);

  const result = await runStep(suite.name, suite.args, suite.env);

  allPassed = allPassed && result.passed;
  summary.push(describe(result));
}

console.log(`\nverify ${allPassed ? "passed" : "FAILED"}: ${summary.join(" · ")}`);
process.exit(allPassed ? 0 : 1);
