import assert from "node:assert/strict";
import test from "node:test";
import { renderToStaticMarkup } from "react-dom/server";

import { Wallet, WalletLine } from "./index.js";

const render = (bills: number, burn = 1): string => renderToStaticMarkup(<Wallet bills={bills} billsMax={8} burn={burn} />);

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

test("does burn only the note that is next to go, and say how much of it is left", () => {
  const markup = render(5, 0.4);

  assert.equal(markup.match(/data-brawl-bill-burn=/g)?.length, 1);
  assert.match(markup, /data-brawl-bill-burn="40"/);
  assert.equal(render(0, 0).match(/data-brawl-bill-burn=/g), null);
});

test("does send one note flying for the bill that has just gone, and none from a full wallet", () => {
  assert.equal(render(5).match(/data-brawl-bill-flown=/g)?.length, 1);
  assert.equal(render(8).match(/data-brawl-bill-flown=/g), null);
});

test("does say how much of the clock is lit, and drop the tip once it is out", () => {
  assert.match(renderToStaticMarkup(<WalletLine left={0.5} isLast={false} />), /data-brawl-wallet-line="50"/);
  assert.equal(renderToStaticMarkup(<WalletLine left={0} isLast />).match(/<span/g), null);
});
