import { isPositiveInteger, isRecord } from "@wingnight/shared";
import type { SerializableValue } from "@wingnight/minigames-core";

import { DEFAULT_BRAWL_RULES, type BrawlRuntimeRules, type BrawlSleeperRule } from "../types/index.js";

const isName = (value: unknown): value is string => typeof value === "string" && value.trim() !== "";

/**
 * The sleeper as a pack writes him: `{ "playerId": "p7" }` for somebody on tonight's roster,
 * `{ "name": "The Regular", "avatarSrc": "avatars/regular.png" }` for somebody who is not, or both. He needs
 * a player id or a name; a head is optional.
 */
const isSleeperRule = (value: unknown): boolean => {
  if (!isRecord(value)) {
    return false;
  }

  const { playerId, name, avatarSrc } = value as Record<string, unknown>;

  if ((playerId !== undefined && !isName(playerId)) || (name !== undefined && !isName(name))) {
    return false;
  }

  if (avatarSrc !== undefined && avatarSrc !== null && typeof avatarSrc !== "string") {
    return false;
  }

  return playerId !== undefined || name !== undefined;
};

const resolveSleeperRule = (value: unknown): BrawlSleeperRule | null => {
  if (!isSleeperRule(value)) {
    return null;
  }

  const { playerId, name, avatarSrc } = value as Record<string, unknown>;

  return {
    playerId: isName(playerId) ? playerId : null,
    name: isName(name) ? name.trim() : null,
    avatarSrc: typeof avatarSrc === "string" && avatarSrc !== "" ? avatarSrc : null
  };
};

// The seed alone may be any integer, negative included: it is a hash input, not a count.
const isSeed = (value: unknown): value is number => {
  return typeof value === "number" && Number.isInteger(value);
};

// Config-load-time schema check for gameConfig.minigameRules.brawl. Every field is optional;
// when present the block count must be a positive integer, the seed an integer, and the sleeper
// null or somebody with a player id or a name. A key this
// game no longer reads (the relay's `heartPrice`) is ignored rather than refused, so a pack
// written for the relay still loads.
export const isBrawlRules = (value: unknown): boolean => {
  if (!isRecord(value)) {
    return false;
  }

  const rules = value as Record<string, unknown>;

  if (rules.courseSeed !== undefined && !isSeed(rules.courseSeed)) {
    return false;
  }

  if (rules.sleeper !== undefined && rules.sleeper !== null && !isSleeperRule(rules.sleeper)) {
    return false;
  }

  return rules.blocksPerTurn === undefined || isPositiveInteger(rules.blocksPerTurn);
};

export const resolveBrawlRules = (rules: SerializableValue | null): BrawlRuntimeRules => {
  if (!isRecord(rules)) {
    return { ...DEFAULT_BRAWL_RULES };
  }

  const parsedRules = rules as Partial<Record<keyof BrawlRuntimeRules, unknown>>;

  return {
    blocksPerTurn: isPositiveInteger(parsedRules.blocksPerTurn)
      ? parsedRules.blocksPerTurn
      : DEFAULT_BRAWL_RULES.blocksPerTurn,
    courseSeed: isSeed(parsedRules.courseSeed) ? parsedRules.courseSeed : DEFAULT_BRAWL_RULES.courseSeed,
    sleeper: resolveSleeperRule(parsedRules.sleeper)
  };
};
