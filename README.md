# Ashen Vow — The Long Vigil

**[Play Ashen Vow on GitHub Pages](https://al3x-p3trov.github.io/ashen-vow/)**

An Elden Ring–inspired open-world action RPG built for landscape phones and desktop browsers—100% offline with zero external assets. Canvas draws the world, Web Audio synthesizes every sound, and your journey stays entirely on your device.

*Current offline release:* `ashen-vow-wayfarer-3`

---

## New in Wayfarer

- Tougher, clearer big fights: stance bars sized to the foe, and major duels that hold the rest of the field back.
- A short introduction for new heroes, a choice of origin, and an optional rune blessing.
- A fast-travel map (each flame warp costs 100 runes), numbered realms, calm wildlife to hunt and herbs to gather.
- An item button for throwables, pots and brews (`G` on keyboard; hold to cycle).
- New things to find on foot and on horseback, people to judge, and new arms, vows, charms and armour. No details here, on purpose.

---

## Highlights

- **Seamless `3×3` continent:** Six main crown realms and three optional corner island realms linked by walkable, boss-gated borders—plus unmarked crossings waiting to be discovered. Return routes stay open once a realm has been visited.
- **Horseback exploration:** Gallop smoothly with synthesized hoofbeats and dust/splash trails, ride past regular foes without forced dismounts, shoot from the saddle, drink flasks while riding, kindle flames and chart map steles on the move, cross shallow river fords, and vault terrain with Spirit-Springs.
- **Fogged parchment maps:** Maps fill in as you ride, with map steles charting half a realm at a time, up to six custom beacons, cartographer scraps, and a **Kingdom Map** (`Map → World`) that plots live golden riding trails across realm borders.
- **Deep RPG builds:** Eight starting callings, **eight attributes** (`VIG`, `MND`, `END`, `STR`, `DEX`, `INT`, `FAI`, `ARC`) with secondary effects (cast speed, riposte damage, saddle stability, attunement slots, item discovery, and ailment buildup), a live before/after level-up allocator, **ten weapon affinities** (including Keen, Quality, and Sacred), Battle Vows & Weapon Arts, Spirit Echoes (`+1` to `+10`), a Wondrous Vial, and quick-slot tools & blade greases.
- **Two-track smithing & bell bearings:** Standard Smithing Stones (`+1..+12`, `+15` in NG+) and Somber Stones (`+1..+10`) for unique armaments, plus ten collectible **Bell Bearings** offered at the persistent Twin-Bell Shrine inside Sanctuary (linked from traders as well).
- **Merchants & item lore:** Two-pane shop UI with **Buy**, **Sell**, and **Rumours** tabs, live stat comparisons, bulk Buy/Sell controls, and an item lore dictionary spanning every weapon, shield, armour set, charm, spell, spirit, material, stone, bearing, and key item.
- **Focused dungeons & open-world pacing:** Two-floor story castles (with chapter recordings gathered in floor 1 archives), stronghold hunts, specialized crystal mines, root catacombs, and traveller grottos with doorway preview badges, wider overworld spacing, and outer-edge muster grounds for focused rune/material farming.
- **Day/Night Vigil & dynamic world:** Passing time to night boosts rune gains and item discovery, spawns rare night-only harvestables and dangerous roaming foes, and shifts parts of the world. Roaming world events and sudden scaled phantom duels keep the roads unpredictable.
- **Numbered note archive:** Five numbered pages per realm read in sequence inside the Journal's **World Archive**, with rough location hints for unfound pages, alongside 54 field recordings, loose leaves, carved verses, bestiary, relics, and achievements.
- **Customizable touch HUD:** Unified tabbed menus with pinned Back/Leave footers, concise first-time hints, and an interactive drag-and-drop control editor (`Pause → Settings → Customize controls`) with scale, opacity, and four layout presets saved locally outside journey slots.
- **Endgame & replayability:** Three difficulty options (`Story`, `Normal`, `Hard`), Sanctuary sparring courtyard, the Court of Echoes challenge arena, Rebirth respeccing, multiple endings, and New Game+ (`NG+`).

---

## Play & Controls

Walk up to an unlit hollow diamond and tap the flame prompt (or press `E`) to claim it as a checkpoint. Rest at any lit flame to refill flasks, level up, forge, craft, pass time between day and night, visit Sanctuary, or fast travel. Tap a lit gold flame on the map to warp to it (100 runes). In `Map → World`, tap any land to see its flames by name and warp to one, or choose `Ride there` for a golden trail.

Combat revolves around stamina, positioning, and stance:
- **Roll** when a melee warning flashes white for invincibility frames.
- **Hold Heavy** for a charged stance-breaking blow, then **tap Light** on a stance-broken foe for a critical riposte.
- **Time Guard** on impact to deflect without chip damage, or **tap Heavy** after blocking for a Guard Counter.
- Staggering, freezing, or breaking an enemy's stance cancels its active windups, projectiles, and ground hazard telegraphs.
- Boss arenas seal behind a golden fog wall while the fight is active; flames project a sanctuary ward that repels ordinary foes and blocks incoming attacks.

| Action | Key |
| --- | --- |
| Move | `WASD` or Arrow keys |
| Light / Heavy (hold to charge) | `J` / `K` |
| Roll | `Space` |
| Guard / timed deflect | Hold `L` |
| Cast / hold to cycle spell or quick tool | `Q` (or `C`) |
| Heal & Wondrous Vial | `F` |
| Battle Vow / class skill | `B` |
| Ride / walk | `R` |
| Use item / hold to cycle | `G` |
| Roads | `T` |
| Interact / rest / summon Echo | `E` |
| Gear / Map (press again to close) | `I` / `M` |
| Pause / back | `Esc` |

On touchscreens, open **Pause → Settings → Customize controls** to drag any control, adjust scale (`75–135%`) and opacity (`45–100%`), or cycle between **Default Arc**, **Compact Souls**, **Left-Handed Mirror**, and **Two-Thumb Minimal**.

---

## Before your flight (iPhone offline setup)

1. While online, open [Ashen Vow](https://al3x-p3trov.github.io/ashen-vow/) in Safari. Use **Share → Add to Home Screen** (enable **Open as Web App** if offered).
2. Launch from the Home Screen icon while still online, rotate to landscape, and wait for **Offline ready**. If upgrading an older install, wait for **Update ready · Reopen**, then close and reopen the app so `ashen-vow-wayfarer-3` activates.
3. Pause, return to Title, close the app, turn Airplane Mode on (Wi-Fi off), and reopen from the icon to confirm **Continue** works offline.
4. Keep website data intact—saves and cache live locally on your device with no cloud sync. Home Screen installs and Safari tabs keep separate saves.

---

## Character slots & backups

Keep up to **eight independent characters** on the same device. Each slot tracks its own class, world seed, inventory, checkpoints, and story progress. Existing saves from earlier versions migrate automatically and stay in **slot 1** (export format `v4` accepts `v1–v4` imports).

- **Create / Switch:** Open **Saves** on the title screen or in Pause to create a hero in an empty slot or switch characters (the active hero saves first).
- **Recover:** Each slot keeps one local recovery copy after **Clear slot** or **Import Save**—select the slot and choose **Restore previous**.
- **Export / Import one hero:** **Saves → Slot → Export Save** / **Import Save** (or **Share / Save to Files** on supported phones). Transfers never merge automatically and show a preview before replacing.
- **Back up all eight slots:** **Saves → All 8 slots → Export all** / **Import all** transfers the full roster and active slot selection in one dated JSON file. **Replace all 8** replaces the entire roster after confirmation.

---

## Hosting & Updating

Publish this repository root on GitHub Pages (`main` branch, root folder). Keep `index.html`, `sw.js`, `manifest.json`, both PNG icons, `interface.css`, and all JavaScript files together.

- **Local preview:** Run `python -m http.server 8000 --bind 127.0.0.1` from this folder and open `http://localhost:8000/`. (Opening `index.html` over `file://` skips service worker registration and should not be used to test iPhone offline installation.)
- **Updating:** Keep `release` in `game.js` and `version` in `sw.js` in sync, and keep every `<script>` entry in `index.html` listed in `sw.js`'s `assets` array. Deploy the changed files together, then reopen online once so the new worker installs.

---

## Story & Secrets Guide

> **⚠️ MAJOR SPOILER WARNING:** The complete lore bible, plot twists, puzzle solutions, hidden crossings, named encounters, and all endings are documented in [LORE_SPOILERS.md](LORE_SPOILERS.md). **Do not open that file if you want to discover the story and secrets blind.**
