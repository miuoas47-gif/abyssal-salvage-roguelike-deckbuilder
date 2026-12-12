// ABYSSAL SALVAGE — entrypoint
//
// This small launcher does not contain the game itself. The game lives in
// the three plain files sitting next to this script (index.html, game.js,
// style.css); running this file simply copies them, unchanged, into an
// output directory so they can be opened in a browser.
//
// Usage:  node main.ts        (no arguments)
// Output: $MAKEFUN_OUTPUT_DIR when that variable is set, otherwise ./out
//         relative to the current working directory.

import { copyFileSync, mkdirSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

// The files that make up the playable game, in copy order.
const GAME_FILES: string[] = ["index.html", "game.js", "style.css"];

// Locate the game files relative to this script, not the caller's cwd,
// so the launcher works no matter where it is invoked from.
const sourceDir: string = dirname(fileURLToPath(import.meta.url));

// Honour MAKEFUN_OUTPUT_DIR when set (and non-empty); fall back to ./out.
// resolve() anchors a relative destination at the current directory.
const requested: string | undefined = process.env.MAKEFUN_OUTPUT_DIR;
const outputDir: string = resolve(
  requested && requested.trim() !== "" ? requested : "out",
);

// Create the destination (including any missing parents) before copying.
mkdirSync(outputDir, { recursive: true });

// Plain byte-for-byte copies: no transforms, timestamps, or templating,
// so repeated runs from any cwd produce identical output files.
for (const name of GAME_FILES) {
  copyFileSync(join(sourceDir, name), join(outputDir, name));
}

// Tell the player where the game landed and how to play it.
console.log(`ABYSSAL SALVAGE copied to: ${outputDir}`);
console.log(`Files: ${GAME_FILES.join(", ")}`);
console.log("");
console.log("How to open: open index.html in that folder in any browser.");
console.log("No server, install, or network connection is needed.");
console.log("");
console.log("How to play:");
console.log("  Descend the trench map node by node — fights, elites, rest");
console.log("  sites, shops, events, and treasure — building your deck as");
console.log("  you go, then face THE TRENCH WARDEN for the Sunken Crown.");
console.log("  In combat, spend energy to play cards from your hand, use");
console.log("  block to blunt telegraphed enemy attacks, and draft a new");
console.log("  card, relics, and potions after victories to grow stronger.");
console.log("  Controls: mouse or touch to click; keys 1-9 play cards,");
console.log("  Space ends the turn, D views your deck, M toggles mute.");
