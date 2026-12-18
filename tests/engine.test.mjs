import test from "node:test";
import assert from "node:assert/strict";
import { newGame, applyCard, endTurn, lantern, nextLantern, effectiveCost, effectivePower } from "../game/src/engine.js";
import { cardById } from "../game/src/cards.js";

function table(seed = 11) {
  const s = newGame(seed);
  s.screen = "table";
  return s;
}

test("lantern cycles ember -> thorn -> tide with forecast", () => {
  const s = table();
  assert.equal(lantern(s), "ember");
  assert.equal(nextLantern(s), "thorn");
  endTurn(s);
  assert.equal(lantern(s), "thorn");
  assert.equal(nextLantern(s), "tide");
});

test("lantern-lit card costs 1 less and hits +2; counter suit +1", () => {
  const s = table();
  const flare = cardById("flare-keeper"); // ember, cost 2 power 5
  assert.equal(effectiveCost(s, flare), 1);
  assert.equal(effectivePower(s, flare, s.you), 7);
  const bell = cardById("sunken-bell"); // tide beats ember
  assert.equal(effectivePower(s, bell, s.you), 5);
  assert.equal(effectiveCost(s, bell), 2);
});

test("playing a strike damages through shield first", () => {
  const s = table();
  s.you.hand = ["flare-keeper"];
  s.foe.shield = 3;
  const r = applyCard(s, "you", 0);
  assert.equal(r.ok, true);
  assert.equal(s.foe.shield, 0);
  assert.equal(s.foe.life, 24 - 4);
  assert.equal(s.sparks, 2);
});

test("unaffordable card is refused, hand unchanged", () => {
  const s = table();
  s.sparks = 0;
  s.you.hand = ["briar-lance"];
  assert.equal(applyCard(s, "you", 0).ok, false);
  assert.equal(s.you.hand.length, 1);
});

test("two of one suit triggers surge once: +3 shield, draw 1", () => {
  const s = table();
  s.sparks = 6;
  s.you.hand = ["cinder-spark", "ember-ward", "moonwater"];
  const handBefore = s.you.hand.length;
  applyCard(s, "you", 0);
  applyCard(s, "you", 0);
  assert.equal(s.surgeDone, true);
  assert.equal(s.you.shield, 6 + 3); // Ember Ward is lantern-lit: 4+2, plus Surge 3
  assert.equal(s.you.hand.length, handBefore - 2 + 1);
});

test("captain intent is face-up and end turn advances the duel", () => {
  const s = table();
  assert.ok(s.intent && s.intent.suit && s.intent.power > 0);
  const lifeBefore = s.you.life + s.foe.life;
  endTurn(s);
  assert.equal(s.turn, 2);
  assert.ok(s.you.life + s.foe.life <= lifeBefore);
  assert.ok(s.sparks >= 3);
});

test("lethal damage ends the game with a winner", () => {
  const s = table();
  s.foe.life = 2;
  s.you.hand = ["cinder-spark"];
  applyCard(s, "you", 0);
  assert.equal(s.winner, "you");
  assert.equal(s.screen, "end");
});

test("seeded games are deterministic and complete a full duel", () => {
  const a = table(42);
  const b = table(42);
  assert.deepEqual(a.you.hand, b.you.hand);
  let guard = 0;
  while (!a.winner && guard++ < 60) {
    while (a.you.hand.length && !a.winner) {
      const i = a.you.hand.findIndex((id) => effectiveCost(a, cardById(id)) <= a.sparks);
      if (i < 0) break;
      applyCard(a, "you", i);
    }
    if (!a.winner) endTurn(a);
  }
  assert.ok(a.winner, "duel reaches a winner");
});
