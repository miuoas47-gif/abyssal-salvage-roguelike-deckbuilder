# 🤿 ABYSSAL SALVAGE — Roguelike Deckbuilder

[![make.fun · best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/miuoas47-gif/abyssal-salvage-roguelike-deckbuilder/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/miuoas47-gif/abyssal-salvage-roguelike-deckbuilder/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)

[![make.fun bounty](https://img.shields.io/badge/make.fun-best--roguelike--deckbuilder--game--20261212--1600-blue)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)
[![GitHub](https://img.shields.io/badge/GitHub-miuoas47--gif%2Fabyssal--salvage--roguelike--deckbuilder-black)](https://github.com/miuoas47-gif/abyssal-salvage-roguelike-deckbuilder)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

> Your brass suit is leaking. The **Sunken Crown** glitters at the bottom of the trench.
> Draft harpoons, torpedoes and ghost ships — and fight your way back to daylight.

**ABYSSAL SALVAGE** is an original deep-sea roguelike deckbuilder built for the
[make.fun](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600) bounty
*"Make the best roguelike deckbuilder game"* ($100 in USDC). No dependencies, no build
step, no network calls — just open it and dive.

![Title screen](screenshots/title.png)

## ▶️ How to run

**Instantly:** open `index.html` in any modern browser.

**Via the entrypoint (Node 22):**

```bash
node main.ts            # writes index.html, game.js, style.css to ./out (or $MAKEFUN_OUTPUT_DIR)
# then open out/index.html
```

**Share a run:** append `?seed=your-seed` to the URL — same seed, same trench.

## 🕹️ How to play

1. **Descend** 15 depths on a branching map: ⚔️ fights, 💀 elites (relics!), 🏕️ rest
   airlocks, 🛒 shops, ❓ events, 💎 treasure, and the 🐙 **Trench Warden** boss.
2. **Combat:** 3 Energy per turn, draw 5. Click an enemy to target it, then click a
   card. Enemy **intents** are telegraphed — block, weaken, or kill them first.
   Statuses: 🛡️ Block, 🎯 Vulnerable (+50% taken), 🫠 Weak (−25% dealt),
   🧪 Corrosion (damage over time), 💪 Strength.
3. **Draft** 1 of 3 cards after every fight (or skip to stay lean). Upgrade at rest
   sites, remove cards at shops, hoard relics and potions.
4. **Keys:** `1–9` play card · `Space` end turn · `D` deck viewer · `M` mute.
   Mouse and touch work too.

![Branching trench map](screenshots/map.png)
![Turn-based card combat with telegraphed intents](screenshots/combat.png)
![Draft your salvage](screenshots/reward.png)
![The Sunken Bazaar shop](screenshots/shop.png)
![The Trench Warden](screenshots/boss.png)

## ✨ Features

- 🃏 **42 draftable cards** across common/uncommon/rare — every card upgradeable
- 🏺 **14 relics**, 🧪 **6 potions**, gold economy, shop with card removal
- 🗺️ **Branching 15-depth map** with elites, rest, shop, treasure and **8 story events**
- 🎲 **Seeded RNG** with `?seed=` sharing + Ascension difficulty
- 🎨 Animated bubble/plankton canvas, gradient title art, damage numbers, screen
  shake, card hover/play juice, WebAudio SFX with mute
- 📊 Win/death summaries with score, run history in `localStorage`, deck viewer
- ♿ Keyboard play, ARIA labels, focus rings; zero dependencies, zero network calls

## 🧪 Tested

- `node --check game.js` ✅
- Headless Chromium play-test: title → map → combat → play cards → win fight →
  draft, plus shop/rest/event/boss/death/win paths, **zero console errors** ✅
- Balance bot: 6 seeded full runs — naive bot reached the boss in 2, won 1 ✅
- `node main.ts` run twice from different directories: byte-identical output ✅

## 📁 Files

| File | Purpose |
|---|---|
| `index.html` | Page shell |
| `game.js` | Entire game (cards, relics, map, combat, events) |
| `style.css` | Deep-sea styling & animations |
| `main.ts` | Node 22 entrypoint; writes the game to `$MAKEFUN_OUTPUT_DIR` or `./out` |
| `screenshots/` | Real headless-Chromium screenshots |

## License

MIT — see [LICENSE](LICENSE).

---

Built for [make.fun](https://make.fun/?ref=6gvkzysc) · Bounty: [best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)
