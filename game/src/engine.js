// Duel engine for Lantern Tide Duel: pure state transitions, no DOM.
// The one twist: a harbour lantern cycles Ember -> Thorn -> Tide each turn.
// A card matching the lit lantern costs 1 less spark and hits for +2 power,
// and the next lantern is always forecast, so holding a card is a decision.
// Playing two cards of one suit in a turn triggers a Surge: +3 shield, draw 1.
// A suit that beats the lantern's suit (Ember>Thorn>Tide>Ember) counters for +1.

import { SUITS, LANTERN_ORDER, buildDeck, cardById } from "./cards.js";

export function seededRandom(seed) {
  let s = (seed >>> 0) || 1;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function shuffle(deck, rand) {
  const out = deck.slice();
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

function newSide(rand) {
  const deck = shuffle(buildDeck(), rand);
  return { life: 24, shield: 0, deck, hand: deck.splice(0, 5), discard: [] };
}

export function newGame(seed = 7) {
  const rand = seededRandom(seed);
  const state = {
    screen: "title",
    turn: 1,
    lanternIndex: 0,
    you: newSide(rand),
    foe: newSide(rand),
    sparks: 3,
    maxSparks: 3,
    playedSuits: [],
    surgeDone: false,
    log: ["The lantern is lit. Ember burns first."],
    lastPlayed: null,
    winner: null,
    rand,
  };
  state.intent = chooseIntent(state);
  return state;
}

export function lantern(state) {
  return LANTERN_ORDER[state.lanternIndex % 3];
}

export function nextLantern(state) {
  return LANTERN_ORDER[(state.lanternIndex + 1) % 3];
}

export function effectiveCost(state, card) {
  return Math.max(0, card.cost - (card.suit === lantern(state) ? 1 : 0));
}

export function effectivePower(state, card, side) {
  let power = card.power;
  if (card.suit === lantern(state)) power += 2;
  if (SUITS[card.suit].beats === lantern(state)) power += 1;
  if (card.kind === "surge") power += Math.floor(side.shield / 2);
  return power;
}

function draw(side, n, rand) {
  for (let i = 0; i < n; i++) {
    if (side.deck.length === 0) {
      side.deck = shuffle(side.discard, rand);
      side.discard = [];
    }
    if (side.deck.length && side.hand.length < 8) side.hand.push(side.deck.pop());
  }
}

function damage(target, amount) {
  const blocked = Math.min(target.shield, amount);
  target.shield -= blocked;
  target.life -= amount - blocked;
  return amount - blocked;
}

export function applyCard(state, who, handIndex) {
  const side = who === "you" ? state.you : state.foe;
  const other = who === "you" ? state.foe : state.you;
  const card = cardById(side.hand[handIndex]);
  if (!card) return { ok: false, why: "no card" };
  const cost = effectiveCost(state, card);
  if (who === "you" && cost > state.sparks) return { ok: false, why: "not enough sparks" };
  if (who === "you") state.sparks -= cost;
  side.hand.splice(handIndex, 1);
  side.discard.push(card.id);
  const power = effectivePower(state, card, side);
  const lit = card.suit === lantern(state);
  let note = "";
  if (card.kind === "strike" || card.kind === "surge") {
    note = `deals ${damage(other, power)} damage`;
  } else if (card.kind === "drain") {
    const dealt = damage(other, power);
    side.life = Math.min(24, side.life + Math.ceil(power / 2));
    note = `deals ${dealt}, heals ${Math.ceil(power / 2)}`;
  } else if (card.kind === "guard") {
    side.shield += power;
    if (card.id === "thorn-mirror") draw(side, 1, state.rand);
    if (card.id === "root-crown") side.life = Math.min(24, side.life + 2);
    note = `gains ${power} shield`;
  } else if (card.kind === "mend") {
    side.life = Math.min(24, side.life + power);
    if (card.id === "sap-ledger") draw(side, 1, state.rand);
    note = `heals ${power}`;
  } else if (card.kind === "draw") {
    draw(side, 2, state.rand);
    note = "draws 2 cards";
  }
  state.log.unshift(
    `${who === "you" ? "You play" : "Captain plays"} ${card.name}${lit ? " (lantern-lit!)" : ""} — ${note}.`,
  );
  state.lastPlayed = { who, cardId: card.id, lit };
  if (who === "you") {
    if (state.playedSuits.includes(card.suit) && !state.surgeDone) {
      state.surgeDone = true;
      state.you.shield += 3;
      draw(state.you, 1, state.rand);
      state.log.unshift(`SURGE! Two ${SUITS[card.suit].name} cards: +3 shield, draw 1.`);
    }
    state.playedSuits.push(card.suit);
  }
  checkEnd(state);
  return { ok: true, card, power, lit };
}

export function checkEnd(state) {
  if (state.foe.life <= 0) { state.winner = "you"; state.screen = "end"; }
  else if (state.you.life <= 0) { state.winner = "foe"; state.screen = "end"; }
}

// The Captain's intent is shown face-up: the suit and kind of the card it
// will lead with, so the player can guard, counter-suit, or race it.
export function chooseIntent(state) {
  const foe = state.foe;
  let best = 0;
  let bestScore = -Infinity;
  foe.hand.forEach((id, i) => {
    const card = cardById(id);
    let score = effectivePower(state, card, foe);
    if (card.kind === "mend" && foe.life > 18) score -= 6;
    if (card.kind === "guard" && state.you.life < 8) score -= 4;
    if (score > bestScore) { bestScore = score; best = i; }
  });
  const card = cardById(foe.hand[best]);
  return card ? { index: best, suit: card.suit, kind: card.kind, power: effectivePower(state, card, foe) } : null;
}

export function endTurn(state) {
  if (state.screen !== "table") return state;
  // Captain plays its intent, then one more card if it is cheap and lit.
  const intent = chooseIntent(state);
  if (intent) applyCard(state, "foe", intent.index);
  if (!state.winner) {
    const extra = state.foe.hand.findIndex((id) => {
      const c = cardById(id);
      return c.suit === lantern(state) && c.cost <= 2;
    });
    if (extra >= 0) applyCard(state, "foe", extra);
  }
  if (state.winner) return state;
  state.turn += 1;
  state.lanternIndex += 1;
  state.maxSparks = Math.min(6, 3 + Math.floor((state.turn - 1) / 2));
  state.sparks = state.maxSparks;
  state.playedSuits = [];
  state.surgeDone = false;
  state.you.shield = Math.floor(state.you.shield / 2);
  state.foe.shield = Math.floor(state.foe.shield / 2);
  draw(state.you, 2, state.rand);
  draw(state.foe, 2, state.rand);
  state.intent = chooseIntent(state);
  state.log.unshift(
    `Turn ${state.turn}: the lantern swings to ${SUITS[lantern(state)].name} ${SUITS[lantern(state)].shape}.`,
  );
  return state;
}
