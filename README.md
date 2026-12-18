# lantern-tide-duel

[![make.fun · best-card-game-20261218-0000](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/AgusPKusuma/lantern-tide-duel/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/AgusPKusuma/lantern-tide-duel/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)

**Lantern Tide Duel — play the lantern, not just the card.**

A complete browser card duel against Captain Vesk. One twist drives every
decision: a harbour lantern cycles ▲ Ember → ◆ Thorn → ● Tide each turn.
A card matching the lit lantern costs 1 less spark and hits for +2, the
next lantern is always forecast, two cards of one suit in a turn trigger a
Surge (+3 shield, draw 1), and the Captain's next card is shown face-up so
you can guard, counter-suit, or race it. 15 original cards, 24 life each,
keyboard (1–8, Space) and mouse, synthesized chimes, no network.

Play it: `node serve.ts`, then open http://localhost:8080.
Hand it in: `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts`.
Tests: `node --test tests/engine.test.mjs`.
