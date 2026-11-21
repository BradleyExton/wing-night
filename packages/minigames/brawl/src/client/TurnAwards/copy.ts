import type { TurnAwardKind } from "./resolveTurnAwards/index.js";

const plural = (count: number, one: string, many: string): string => `${count} ${count === 1 ? one : many}`;

/** How many of the street's units the wall calls a metre: a window is a room about twenty across. */
const UNITS_PER_METRE = 10;

export const turnAwardsCopy = {
  label: {
    geese: "Most geese",
    revives: "Most revives",
    carried: "Most often carried",
    hauled: "The mule",
    fumbled: "Butterfingers"
  } satisfies Record<TurnAwardKind, string>,
  value: {
    geese: (count: number): string => plural(count, "down", "down"),
    revives: (count: number): string => plural(count, "friend up", "friends up"),
    carried: (count: number): string => plural(count, "time", "times"),
    hauled: (units: number): string => `carried him ${Math.max(1, Math.round(units / UNITS_PER_METRE))} m`,
    fumbled: (count: number): string => `dropped him ${count === 1 ? "once" : `${count} times`}`
  } satisfies Record<TurnAwardKind, (count: number) => string>
} as const;
