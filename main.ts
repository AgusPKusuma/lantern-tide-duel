// Lantern Tide Duel — entry for make.fun "Make the best card game"
// (best-card-game-20261218-0000). Node 22, standard library only.
// The game is the static site under game/ (no network, keyboard + mouse):
// a harbour lantern cycles Ember -> Thorn -> Tide, cards matching the lit
// lantern cost 1 less and hit for +2, two of a suit surge, and the
// Captain's next card is shown face-up to counter. This program copies
// game/ and screenshots/ to /output and writes dossier.json with the
// vendored make.fun library. Locally: MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-game.ts";

const here = fileURLToPath(new URL(".", import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

mkdirSync(out, { recursive: true });
cpSync(join(here, "game"), join(out, "game"), { recursive: true });
if (existsSync(join(here, "screenshots"))) {
  cpSync(join(here, "screenshots"), join(out, "screenshots"), { recursive: true });
}

const dossier = buildDossier(out, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
});
writeFileSync(join(out, "dossier.json"), dossier);
console.log("Lantern Tide Duel handed in: game/, screenshots/, dossier.json");
