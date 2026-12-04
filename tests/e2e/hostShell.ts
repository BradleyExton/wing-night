import { expect, type Locator, type Page } from "@playwright/test";

// `Starting in` is the INTRO count-in holding the button: the tap has landed,
// the room is being counted in, and the phase has not moved yet.
export const HOST_PRIMARY_ACTION_LABEL =
  /Lock Teams & Continue|Start Game|Starting in|Start Eating|Start Mini-Game|End Team Turn|Prepare Next Team|Show Round Results|Start Next Round|Show Final Results|Game Complete|Next Phase/;

export const hostPrimaryActionButton = (hostPage: Page): Locator => {
  return hostPage.getByRole("button", { name: HOST_PRIMARY_ACTION_LABEL });
};

// Both the control deck and the fixed dock trigger are labelled "Open overrides
// panel"; either one opens the dock, so always target the first match.
export const openOverridesPanelButton = (hostPage: Page): Locator => {
  return hostPage.getByRole("button", { name: "Open overrides panel" }).first();
};

// During MINIGAME_PLAY the tablet is in the players' hands, so the host's CTA
// bar and overrides entry both collapse into one corner dock
// (HostTakeoverDock). Nothing host-facing is reachable until it is opened.
// Best effort by design: callers run this mid-transition, so the dock is just
// as likely to be absent, or to detach between being found and being clicked,
// as it is to open. Either way the caller carries on and re-checks the phase.
//
// It looks once rather than waiting for the dock to turn up: an absent dock is
// the common case and costs nothing, and the callers that need it to have
// arrived wait for that themselves. The click then gets a real budget. On a
// busy machine a dock that is on screen can take longer than a second to hold
// still, and a click given up on there leaves the room mid-game for every spec
// that follows.
const takeoverDockToggle = (hostPage: Page): Locator => {
  return hostPage.getByRole("button", { name: "Open host controls" });
};

const openTakeoverDockIfCollapsed = async (hostPage: Page): Promise<void> => {
  const dockToggle = takeoverDockToggle(hostPage);

  if (!(await dockToggle.isVisible())) {
    return;
  }

  try {
    await dockToggle.click({ timeout: 5_000 });
  } catch {
    return;
  }
};

const resetGameFromOverrides = async (hostPage: Page): Promise<void> => {
  await openTakeoverDockIfCollapsed(hostPage);
  await openOverridesPanelButton(hostPage).click();
  await hostPage.getByRole("button", { name: "Reset Game" }).click();
  await hostPage.getByRole("button", { name: "Confirm", exact: true }).click();
};

export const ensureSetupPhase = async (hostPage: Page): Promise<void> => {
  const setupPhaseEyebrow = hostPage.getByText("Setup", { exact: true });
  const primaryActionButton = hostPrimaryActionButton(hostPage);
  const overridesButton = openOverridesPanelButton(hostPage);

  // The page has drawn a phase once it shows either of its two host controls: the CTA bar, or
  // the corner dock that hides it during play. Waiting for whichever comes is what lets a spec
  // open on a room that an earlier failure left mid-game, where the dock arrives only after the
  // game's own chunk has loaded.
  await expect(primaryActionButton.or(takeoverDockToggle(hostPage)).first()).toBeVisible({
    timeout: 15_000
  });
  await openTakeoverDockIfCollapsed(hostPage);
  await expect(primaryActionButton).toBeVisible();

  for (let attempt = 0; attempt < 12; attempt += 1) {
    if ((await setupPhaseEyebrow.count()) > 0) {
      return;
    }

    await openTakeoverDockIfCollapsed(hostPage);

    if ((await overridesButton.count()) > 0) {
      await resetGameFromOverrides(hostPage);
      await expect(setupPhaseEyebrow).toBeVisible();
      return;
    }

    if (await primaryActionButton.isEnabled()) {
      await primaryActionButton.click();
    }

    await hostPage.waitForTimeout(250);
  }

  await expect(setupPhaseEyebrow).toBeVisible();
};

export const lockTeamsFromSetup = async (hostPage: Page): Promise<void> => {
  const primaryActionButton = hostPrimaryActionButton(hostPage);

  await expect(primaryActionButton).toHaveText("Lock Teams & Continue");

  if (!(await primaryActionButton.isEnabled())) {
    await hostPage
      .getByRole("button", { name: "Auto-Assign Remaining Players" })
      .click();
  }

  await expect(primaryActionButton).toBeEnabled();
  await primaryActionButton.click();

  await expect(hostPage.getByRole("button", { name: "Start Game" })).toBeVisible();
};

// Starting the game counts the room in on the lock screen first, then lands
// straight on the first team's briefing: there is no round intro screen in
// between any more. The extra bound covers the count-in the tap arms — the
// phase does not move until it has run out.
export const startGameFromIntro = async (hostPage: Page): Promise<void> => {
  await hostPage.getByRole("button", { name: "Start Game" }).click();

  await expect(hostPage.getByRole("button", { name: "Start Eating" })).toBeVisible({
    timeout: 15_000
  });
};

export const startEatingFromBriefing = async (hostPage: Page): Promise<void> => {
  await hostPage.getByRole("button", { name: "Start Eating" }).click();

  await expect(
    hostPage.getByRole("button", { name: "Start Mini-Game" })
  ).toBeVisible();
};

// MINIGAME_PLAY replaces the host control deck with the full-screen takeover, so
// the arrival signal is a control belonging to round 1's game — SCHLONIC — not a
// phase label.
export const startMinigameFromEating = async (hostPage: Page): Promise<void> => {
  await hostPage.getByRole("button", { name: "Start Mini-Game" }).click();

  await expect(
    hostPage.getByRole("button", { name: "Skip run", exact: true })
  ).toBeVisible();
};

// The same takeover as the TV sees it. A locator rather than a copy string
// because SCHLONIC's marquee already carries a data hook, and every wording on
// that surface — zone name, status line, wing tally — is the game's to retune;
// specs that assert on it red out for reasons that are not about the shell.
export const displayMinigameTakeover = (displayPage: Page): Locator => {
  return displayPage.locator("[data-schlonic-wings]");
};
