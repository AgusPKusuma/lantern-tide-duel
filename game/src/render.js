// Rendering for Lantern Tide Duel: title screen, duel table with both
// hands, the lit lantern and its forecast, life/shield totals, the
// Captain's face-up intent, and win/loss screens. Plain DOM, big type,
// suits told apart by shape + colour + name at thumbnail size.

import { SUITS, cardById } from "./cards.js";
import { lantern, nextLantern, effectiveCost, effectivePower } from "./engine.js";

const KIND_ICON = { strike: "⚔", surge: "⚔", drain: "⚔♥", guard: "⛨", mend: "♥", draw: "🂡" };

function esc(text) {
  return String(text).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
}

export function cardHtml(state, cardId, index, playable) {
  const card = cardById(cardId);
  const suit = SUITS[card.suit];
  const lit = card.suit === lantern(state);
  const cost = effectiveCost(state, card);
  const power = effectivePower(state, card, state.you);
  const afford = playable && cost <= state.sparks;
  return `<button class="card ${lit ? "lit" : ""} ${afford ? "afford" : "dim"}"
    data-play="${index}" style="--suit:${suit.color}" ${afford ? "" : "disabled"}
    aria-label="Play ${esc(card.name)}">
    <span class="cost">${cost}<small>✦</small></span>
    <span class="power">${KIND_ICON[card.kind]} ${power}</span>
    <span class="shape">${suit.shape}</span>
    <span class="cname">${esc(card.name)}</span>
    <span class="suit">${suit.name}${lit ? " · LANTERN-LIT −1✦ +2" : ""}</span>
    <span class="ctext">${esc(card.text)}</span>
    <span class="key">${index + 1}</span>
  </button>`;
}

function foeCardHtml(cardId) {
  const card = cardById(cardId);
  const suit = SUITS[card.suit];
  return `<div class="card foe-card" style="--suit:${suit.color}">
    <span class="shape">${suit.shape}</span>
    <span class="cname">${esc(card.name)}</span>
    <span class="suit">${suit.name}</span>
    <span class="power">${KIND_ICON[card.kind]} ${card.power}</span>
  </div>`;
}

function lifeBar(side, label) {
  const pct = Math.max(0, Math.min(100, (side.life / 24) * 100));
  return `<div class="lifebox">
    <div class="lifeline"><b>${label}</b>
      <span class="life">♥ ${Math.max(0, side.life)} / 24</span>
      <span class="shield">⛨ ${side.shield}</span>
      <span class="deck">🂠 ${side.deck.length}</span></div>
    <div class="lifebar"><i style="width:${pct}%"></i></div>
  </div>`;
}

export function renderTitle() {
  return `<section class="screen title-screen">
    <div class="lanterns"><span class="l-ember">▲</span><span class="l-thorn">◆</span><span class="l-tide">●</span></div>
    <h1>LANTERN<br>TIDE DUEL</h1>
    <p class="tagline">Play the lantern, not just the card.</p>
    <div class="rules">
      <p>🏮 The harbour lantern cycles <b class="c-ember">▲ Ember</b> → <b class="c-thorn">◆ Thorn</b> → <b class="c-tide">● Tide</b> every turn.</p>
      <p>✦ A card matching the lit lantern costs <b>1 less</b> and hits for <b>+2</b>. The next lantern is always forecast — hold or strike?</p>
      <p>⚡ Two cards of one suit in a turn = <b>SURGE</b>: +3 shield, draw 1. The Captain's next card is shown face-up: counter it.</p>
      <p>♥ First to bring the other from 24 life to 0 wins. Keys 1–5 play, Space ends turn.</p>
    </div>
    <button class="big-btn" data-action="start">⚔ &nbsp;LIGHT THE LANTERN — DUEL</button>
  </section>`;
}

export function renderTable(state) {
  const lit = SUITS[lantern(state)];
  const next = SUITS[nextLantern(state)];
  const intent = state.intent;
  const intentSuit = intent ? SUITS[intent.suit] : null;
  const last = state.lastPlayed ? cardById(state.lastPlayed.cardId) : null;
  return `<section class="screen table-screen">
    <header class="topbar">
      <div class="brand">🏮 LANTERN TIDE DUEL</div>
      <div class="lantern-now" style="--suit:${lit.color}">
        LANTERN LIT: <b>${lit.shape} ${lit.name.toUpperCase()}</b>
        <span class="forecast">next → <b style="color:${next.color}">${next.shape} ${next.name}</b></span>
      </div>
      <div class="turnbox">TURN ${state.turn} · ✦ ${state.sparks}/${state.maxSparks} sparks</div>
    </header>
    <div class="foe-row">
      ${lifeBar(state.foe, "☠ CAPTAIN VESK")}
      <div class="intent">${intent
        ? `CAPTAIN'S INTENT: <b style="color:${intentSuit.color}">${intentSuit.shape} ${intentSuit.name} ${KIND_ICON[intent.kind]} ${intent.power}</b> — guard, counter, or race it`
        : ""}</div>
    </div>
    <div class="hand foe-hand">${state.foe.hand.map(foeCardHtml).join("")}</div>
    <div class="midline">
      <div class="played">${last
        ? `<span class="played-label">${state.lastPlayed.who === "you" ? "YOU PLAYED" : "CAPTAIN PLAYED"}</span>
           <b style="color:${SUITS[last.suit].color}">${SUITS[last.suit].shape} ${esc(last.name)}</b>${state.lastPlayed.lit ? " 🏮" : ""}`
        : "Choose a card — lantern-lit cards glow."}</div>
      <div class="log">${state.log.slice(0, 3).map((l) => `<p>${esc(l)}</p>`).join("")}</div>
      <button class="end-btn" data-action="end">END TURN ⏭<small>Space</small></button>
    </div>
    <div class="hand your-hand">${state.you.hand.map((id, i) => cardHtml(state, id, i, true)).join("")}</div>
    <div class="you-row">${lifeBar(state.you, "⚓ YOU, THE LANTERN KEEPER")}
      <div class="hint">Click a glowing card or press 1–${state.you.hand.length} · two of one suit = SURGE ⚡</div>
    </div>
  </section>`;
}

export function renderEnd(state) {
  const won = state.winner === "you";
  return `<section class="screen end-screen ${won ? "won" : "lost"}">
    <div class="lanterns">${won ? "🏮✨🏮" : "🌑🏮🌑"}</div>
    <h1>${won ? "VICTORY!" : "DEFEAT"}</h1>
    <p class="tagline">${won
      ? "Captain Vesk's lantern sinks beneath the tide. The harbour is yours."
      : "Your lantern gutters out. Captain Vesk keeps the harbour — this time."}</p>
    <div class="final-score">
      <span>⚓ YOU ♥ ${Math.max(0, state.you.life)}</span>
      <span class="vs">— ${state.turn} turns —</span>
      <span>☠ CAPTAIN ♥ ${Math.max(0, state.foe.life)}</span>
    </div>
    <div class="rules"><p>${esc(state.log[0] || "")}</p></div>
    <button class="big-btn" data-action="restart">↻ &nbsp;${won ? "DUEL AGAIN" : "RELIGHT AND RETRY"}</button>
  </section>`;
}

export function render(state) {
  if (state.screen === "title") return renderTitle();
  if (state.screen === "end") return renderEnd(state);
  return renderTable(state);
}
