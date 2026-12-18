// Card catalogue for Lantern Tide Duel. Three suits, told apart by shape,
// colour and name: Ember (triangle), Tide (circle), Thorn (diamond).
// Every card is an original harbour-lantern invention: a cost in sparks,
// a power number, and one readable effect.

export const SUITS = {
  ember: { name: "Ember", shape: "▲", color: "#ff7a3c", beats: "thorn" },
  thorn: { name: "Thorn", shape: "◆", color: "#57d977", beats: "tide" },
  tide: { name: "Tide", shape: "●", color: "#3cb6ff", beats: "ember" },
};

export const LANTERN_ORDER = ["ember", "thorn", "tide"];

// kind: strike = damage, guard = shield, mend = heal, draw = cards,
// drain = damage + heal, surge = damage that grows with your shield.
export const CARDS = [
  { id: "cinder-spark", name: "Cinder Spark", suit: "ember", cost: 1, power: 3, kind: "strike", text: "Deal 3 damage." },
  { id: "flare-keeper", name: "Flare Keeper", suit: "ember", cost: 2, power: 5, kind: "strike", text: "Deal 5 damage." },
  { id: "ember-ward", name: "Ember Ward", suit: "ember", cost: 1, power: 4, kind: "guard", text: "Gain 4 shield." },
  { id: "kindle", name: "Kindle", suit: "ember", cost: 1, power: 2, kind: "draw", text: "Draw 2 cards." },
  { id: "sunken-bell", name: "Sunken Bell", suit: "tide", cost: 2, power: 4, kind: "drain", text: "Deal 4, heal 2." },
  { id: "tide-wall", name: "Tide Wall", suit: "tide", cost: 2, power: 7, kind: "guard", text: "Gain 7 shield." },
  { id: "moonwater", name: "Moonwater", suit: "tide", cost: 1, power: 4, kind: "mend", text: "Heal 4 life." },
  { id: "undertow", name: "Undertow", suit: "tide", cost: 1, power: 3, kind: "strike", text: "Deal 3 damage." },
  { id: "briar-lance", name: "Briar Lance", suit: "thorn", cost: 2, power: 6, kind: "strike", text: "Deal 6 damage." },
  { id: "thorn-mirror", name: "Thorn Mirror", suit: "thorn", cost: 1, power: 3, kind: "guard", text: "Gain 3 shield, draw 1." },
  { id: "sap-ledger", name: "Sap Ledger", suit: "thorn", cost: 1, power: 3, kind: "mend", text: "Heal 3, draw 1." },
  { id: "lantern-eater", name: "Lantern Eater", suit: "thorn", cost: 3, power: 8, kind: "surge", text: "Deal 8 + your shield ÷ 2." },
  { id: "harbour-flare", name: "Harbour Flare", suit: "ember", cost: 3, power: 9, kind: "strike", text: "Deal 9 damage." },
  { id: "deep-current", name: "Deep Current", suit: "tide", cost: 3, power: 6, kind: "drain", text: "Deal 6, heal 3." },
  { id: "root-crown", name: "Root Crown", suit: "thorn", cost: 2, power: 5, kind: "guard", text: "Gain 5 shield, heal 2." },
];

export function buildDeck() {
  const deck = [];
  for (const card of CARDS) deck.push(card.id, card.id);
  return deck;
}

export function cardById(id) {
  return CARDS.find((c) => c.id === id);
}
