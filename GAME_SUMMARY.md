# Ashen Vow — Summary

## Vision
An Elden Ring–style action RPG that runs fully offline on iPhone. One interconnected open world you can roam on horseback, with boss-gated borders, optional island realms, hidden crossings, and deep RPG builds. Biomes, foes, drops and runes grow with the story. Every quest, trader, note and item ties into one larger account, with secrets left for players to discover organically.

## Built so far (`v4.0` — Offline PWA)
- **Core:** stance combat, classes, vows, spirits, Sanctuary, NG+, 8 save slots (v1–v4 imports compatible), offline PWA (`ashen-vow-covenant-1`). Staggering, freezing, collapsing, or breaking an enemy's stance cancels all of that enemy's active windups, projectiles, and ground hazard telegraphs.
- **Boss arenas & graces:** entering an active arena boss seals the arena behind a golden fog wall until the boss falls or you do (roaming field hunts stay open). Flames/graces spawn clear of monsters and project a sanctuary ward that repels enemies and blocks incoming projectiles and hazards.
- **Seamless `3×3` continent & outer realms:** six main crown realms plus three optional corner island realms linked on a boss-gated `3×3` grid with walkable borders, return crossings that stay open, and hidden paths to discover. Realms stream in the background offline with at most two painted `1800×1800` canvases in memory.
- **Horseback travel:** smooth gallop acceleration with synthesized hoofbeats and splash/dust trails, no forced dismount riding past regular foes, mounted archery bonus, saddle flask drinking, wider mounted pickup reach, ride-by flame kindling and map stele charting, shallow off-road river fords, and Windhorse Spirit-Springs that vault you across terrain. Overworld shortcut waystones also keep you mounted.
- **Navigation & map:** parchment sketch fills in via fog, map steles, beacons, pins, and scraps. `Map → World` renders the `3×3` illustrated continent with lock icons on sealed borders, discovered hidden paths, and live golden riding trails.
- **Character builds (8 attributes & 10 affinities):** Vigor, Mind, Endurance, Strength, Dexterity, Intelligence, Faith and Arcane with secondary effects (cast speed, riposte power, saddle stability, item discovery, attunement slots), plus a 2-column level-up allocator with live before/after previews. Expanded weapon affinities include Keen, Quality and Sacred.
- **Two-track smithing & bell bearings:** Standard Smithing Stones (`+1..+12`, `+15` NG+) and Somber Stones (`+1..+10`) for unique armaments, plus 10 collectible Bell Bearings offered at the persistent Twin-Bell Shrine inside Sanctuary (and linked from traders).
- **Merchants & item lore:** two-pane merchant UI with Buy, Sell and Rumours tabs, live stat comparisons, bulk Buy/Sell actions, and an item lore dictionary covering weapons, shields, armour, charms, spells, spirits, crafting materials, stones, bearings, and key items.
- **Castles, caves, overworld pacing & muster grounds:** story castles compressed to 2 crisp floors (with chapter recordings gathered on floor 1), wider overworld enemy spacing, outer-edge muster grounds for focused rune/material farming, and specialized mine, catacomb, and grotto rewards with doorway preview badges.
- **Night vigil, world events & crimson duels:** stronger night rewards (runes and discovery), night-only harvestables for late spirit upgrades, dangerous roaming night foes, merchant-camp bell hunters, dynamic overworld events, and sudden scaled phantom duels.
- **Journal & lore archive:** numbered per-world note archive (5 entries per realm, reading in sequence with hints for unfound pages) alongside field recordings, loose leaves, carved verses, bestiary, relics and achievements.
- **UI & custom touch controls:** unified card chrome with pinned Back/Leave footers, tabbed Pause/Flame/Hero/Gear menus, first-time micro-hints, and a drag-and-drop touch control layout customizer (`Pause → Settings → Customize controls`) stored locally outside journey saves.
- **Fixes:** longer roll invincibility, smarter spirits, Gear and Forge crash, menu taps on iPhone, compact landscape layout sizing, and outer-realm trader/charm indexing.

## Added in `wayfarer-1`

Stance by foe size, major-fight focus, intro and origins, rune blessing, numbered realms, fast-travel map with fee, wildlife and gathering, item slot and crafting, horse-only heights, new hidden content, advisors, and a new set of arms, vows, charms and armour. Spoilers live only in `LORE_SPOILERS.md`.
