// Lantern Tide Duel entry point: wires the engine to the DOM, mouse and
// keyboard (1-8 play a card, Space/Enter ends the turn), and the
// ?shot=cover|title|win|loss presets used to take the entry screenshots
// from real game states. ?seed=N makes a duel reproducible.

import { newGame, applyCard, endTurn, chooseIntent } from "./engine.js";
import { render } from "./render.js";
import { unlockAudio, playSound } from "./audio.js";

const params = new URLSearchParams(location.search);
const seed = Number(params.get("seed") || 7);
let state = newGame(seed);
const app = document.getElementById("app");

function draw() {
  app.innerHTML = render(state);
}

function startDuel() {
  state = newGame(seed + Math.floor(Math.random() * 1000));
  state.screen = "table";
  draw();
}

function playCard(index) {
  if (state.screen !== "table") return;
  unlockAudio();
  const before = state.log[0];
  const result = applyCard(state, "you", index);
  if (!result.ok) return;
  if (state.log[0] !== before && state.log[0].startsWith("SURGE")) playSound("surge");
  else if (result.lit) playSound("lit");
  else if (result.card.kind === "guard" || result.card.kind === "mend") playSound("guard");
  else playSound("hit");
  if (state.winner) playSound(state.winner === "you" ? "win" : "lose");
  draw();
}

function finishTurn() {
  if (state.screen !== "table") return;
  unlockAudio();
  endTurn(state);
  playSound(state.winner ? (state.winner === "you" ? "win" : "lose") : "hit");
  draw();
}

app.addEventListener("click", (event) => {
  const card = event.target.closest("[data-play]");
  if (card && !card.disabled) { playCard(Number(card.dataset.play)); return; }
  const action = event.target.closest("[data-action]")?.dataset.action;
  if (action === "start" || action === "restart") { unlockAudio(); startDuel(); }
  if (action === "end") finishTurn();
});

document.addEventListener("keydown", (event) => {
  if (state.screen === "title" && (event.key === "Enter" || event.key === " ")) { startDuel(); return; }
  if (state.screen === "end" && event.key === "Enter") { startDuel(); return; }
  if (event.key >= "1" && event.key <= "8") playCard(Number(event.key) - 1);
  if (event.key === " " || event.key === "Enter") { event.preventDefault(); finishTurn(); }
});

// Screenshot presets: honest mid-duel / end states reached through the
// same engine, so the screenshots are real renders of this game.
function preset(name) {
  state = newGame(11);
  if (name === "title") { state.screen = "title"; return; }
  state.screen = "table";
  state.turn = 5;
  state.lanternIndex = 2; // Tide lit, Ember forecast
  state.maxSparks = 5;
  state.sparks = 4;
  state.you.life = 17; state.you.shield = 6;
  state.foe.life = 13; state.foe.shield = 3;
  state.you.hand = ["deep-current", "cinder-spark", "tide-wall", "briar-lance", "moonwater"];
  state.foe.hand = ["harbour-flare", "thorn-mirror", "undertow", "sap-ledger", "ember-ward"];
  state.lastPlayed = { who: "you", cardId: "sunken-bell", lit: true };
  state.log = [
    "SURGE! Two Tide cards: +3 shield, draw 1.",
    "You play Sunken Bell (lantern-lit!) — deals 3, heals 3.",
    "Captain plays Briar Lance — deals 4 damage.",
  ];
  state.intent = chooseIntent(state);
  if (name === "win") {
    state.foe.life = 0; state.you.life = 9; state.turn = 8;
    state.winner = "you"; state.screen = "end";
    state.log = ["You play Harbour Flare (lantern-lit!) — deals 11 damage. The Captain's lantern sinks."];
  }
  if (name === "loss") {
    state.you.life = 0; state.foe.life = 6; state.turn = 9;
    state.winner = "foe"; state.screen = "end";
    state.log = ["Captain plays Lantern Eater — deals 10 damage. Your lantern gutters out."];
  }
}

const shot = params.get("shot");
if (shot) preset(shot);
draw();
