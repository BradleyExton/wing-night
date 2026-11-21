import assert from "node:assert/strict";
import test from "node:test";
import { renderToStaticMarkup } from "react-dom/server";

import { Wallet } from "./index.js";

const render = (bills: number): string => renderToStaticMarkup(<Wallet bills={bills} billsMax={8} />);

test("does show a note for every bill he started with, the ones left filled, and what is left in dollars", () => {
  const markup = render(5);

  assert.match(markup, /data-brawl-wallet="5"/);
  assert.equal(markup.match(/data-brawl-bill=""/g)?.length, 8);
  assert.equal(markup.match(/data-state="left"/g)?.length, 5);
  assert.equal(markup.match(/data-state="gone"/g)?.length, 3);
  assert.match(markup, /\$100/);
  assert.match(markup, /data-brawl-wallet-last="false"/);
});

test("does mark the last bill, and show an empty wallet as nought", () => {
  assert.match(render(1), /data-brawl-wallet-last="true"/);
  assert.match(render(0), /\$0/);
  assert.equal(render(0).match(/data-state="left"/g), null);
});
