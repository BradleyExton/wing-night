import assert from "node:assert/strict";
import test from "node:test";
import { renderToStaticMarkup } from "react-dom/server";

import { brawlGoonPalette } from "../palette.js";
import { GooseFigure } from "./index.js";

const render = (variant: "goose" | "boss", costume?: "house"): string =>
  renderToStaticMarkup(
    <svg>
      <GooseFigure state="approach" tick={0} palette={brawlGoonPalette} variant={variant} costume={costume} />
    </svg>
  );

test("does put a bow tie on a goose that works at Crossover's, and none on a goose off the street or on the bouncer", () => {
  assert.match(render("goose", "house"), /data-brawl-goon-costume="house"/);
  assert.doesNotMatch(render("goose"), /data-brawl-goon-costume/);
  assert.doesNotMatch(render("boss", "house"), /data-brawl-goon-costume/);
});
