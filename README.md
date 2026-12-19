# Ashen Vow — Crownbound

**[Play Ashen Vow on GitHub Pages](https://al3x-p3trov.github.io/ashen-vow/)**

Explore six realms in a single-player action RPG built for landscape phones and desktop browsers. Choose from eight classes, hunt randomized rivals and uncover hidden roads. The game runs offline after the first load. Canvas draws the world and Web Audio generates the sounds.

## Character slots

Keep up to **eight characters** on the same device. Each slot has its own class, world layout, inventory, checkpoints and story progress. Existing players will find their original hero in **slot 1**.

- **Create** — Open **Saves** on the title screen or in Pause. Select an empty slot and choose **Create hero**.
- **Switch** — Open **Saves**, select a character and tap **Play hero**. The game saves the current character before switching. **Continue** resumes your last active slot.
- **Back up** — Select a character and choose **Export Save**. Each file contains one hero. To bring a hero from a different device without replacing anyone, import into an empty slot.
- **Recover** — **Clear slot** requires confirmation. Select the same slot and choose **Restore previous** to recover its last cleared or replaced character. Each slot keeps one recovery copy.

Slots are local to the browser or installed web app. Switching on the same device works offline without file transfers. Clearing website data removes local slots and recovery copies.

## Hosting

Use this folder as the root of a GitHub Pages repository. Put index.html alongside sw.js, manifest.json, both PNG icons and all JavaScript files. In repository Settings → Pages, publish from the main branch and root folder. The relative paths also support hosting the complete folder under an existing Pages site.

Opening index.html directly can preview the game. Service workers need HTTPS or localhost. For local testing, run `python -m http.server 8000 --bind 127.0.0.1` from this folder and open http://localhost:8000/ on that computer.

## Before your flight

1. While online, open [Ashen Vow](https://al3x-p3trov.github.io/ashen-vow/) in Safari. Use Share → Add to Home Screen. Enable Open as Web App if offered.
2. Launch from the new icon while still online. Rotate to landscape and wait for **Offline ready**. Start your game here. Treat the Home Screen installation and Safari tab as separate saves.
3. Pause, return to the title, close the app, enable Airplane Mode and turn Wi-Fi off. Reopen from the icon and verify Continue works before leaving coverage.
4. Keep that installation and its website data. The save and game cache are local. Clearing data, removing the app or device storage eviction can lose progress or require an online reload. No cloud backup.

## Play

Each of the six realms has 25 rooms including hidden spaces, three flames and a northern arena. Complete both story roads and defeat the two wardens marked with red diamonds to unlock the northern arena. Follow the journal clues for the final gate. After a boss victory you can enter the next realm immediately or use the onward option at a flame later.

Walk up to a hollow diamond and tap the flame or press E once. Claiming it sets your checkpoint without refreshing foes. Tap again to rest, restore your flasks, level up, forge or travel. Tap a discovered gold flame on the map for local travel. Choose Fast travel for other realms. Warping also rests your character and resets common enemies. Your old rune pile stays in its original realm until collected or replaced on death.

Walk over cyan treasure to pick it up. A pike lies east of the starting flame in the Ashlands. Gear lets you switch weapons, shields and spells. Duplicates become ore. Spend ore and runes at the forge for up to eight upgrades per weapon. Clear the enemies from a gold star chamber and stand at its center for a permanent relic.

Roll when the melee warning turns white. A roll can cancel an attack and protects you throughout its 0.36 second animation. The following 0.10 seconds are vulnerable recovery. Hold Guard to block with stamina. Spells consume regenerating blue focus. Mind raises focus and spell power.

| Action | Key |
| --- | --- |
| Move | WASD or arrows |
| Light / heavy attack | J / K |
| Roll | Space |
| Guard | Hold L |
| Cast | Q |
| Heal | F |
| Class skill | B |
| Ride / walk | R |
| Roads | T |
| Touch flame / rest | E |
| Gear / map | I / M |
| Pause / back | Esc |

The original save is kept under its own storage key. On the first Continue, the new campaign imports your stats, carried runes and dropped runes. It starts at the entrance of the Ashlands or the Drowned Abbey if the original Regent was defeated. Previous positions and common enemy states reset to fit the new maps. This migration applies to the earliest version of the game.

## Crownbound

Choose a name, cloak, helmet, class and starting gift. Returning heroes can choose a class once from **Pause → Hero**. This adds equipment and stats to your existing save. Choose an empty slot to try a different hero.

Visit **Pause → Roads** or use the map or flame menu. Each realm has two three-depth story roads and six two-depth optional hunts. Follow numbered markers to defeat sentinels, clear rooms, find pages or light beacons in order. When all objectives are complete, head north. Return through Roads to leave early. Marked objectives persist. Fallen runes remain on the depth where you died.

Each of the first three hunts unlocks a paired stronghold. Earn charms from hunts and equip one through Hero. The six overworld skull challenges remain separate. Each journey generates its own roads and rivals. Your exported file carries that world with you.

## The Lost Roads

Golden seeds are placed by hand and can be collected once per journey. Choose Flasks at a resting flame to improve capacity and healing. Use More in the weapons tab to browse your collection. Enemy drops are randomized. Permanent items, notes, upgrades, discovered flames and completed encounters survive death.

Open the journal from Pause to reread notes and follow story clues. The last story gate needs more than two wardens. If you have no discovered flame in an earlier realm, use Road back while resting to return to its entrance. Optional challenges are marked with skulls. Leaving an optional arena resets that fight.

Six Crowns saves on this same device and origin upgrade automatically. Look for CROWNBOUND on the title screen. If you still see the previous title, let the update finish online and reopen the game. Keep website data intact.

## Transfer a journey

1. Open **Saves** on the title screen or in Pause. Select the hero and choose **Export Save** to download a dated JSON file. On supported phones, **Share / Save to Files** opens the system share sheet.
2. Move the file to the other device. For offline use, keep a downloaded copy in local storage.
3. Open the game on that device. On iPhone, launch it from the Home Screen icon. Choose **Saves → destination slot → Import Save**, select the file and check the realm, level, runes and crowns before confirming.
4. Choose **Continue** to resume. **Restore previous** can undo the most recent replacement in that slot.

Transfers are manual. Saves do not merge. Export again from the device you last played on before switching back. Keep a separate file as a backup because clearing site data also deletes the local recovery copy.

## Updating

Increment the cache version in sw.js with each release. Keep the localStorage key stable for compatible saves. Deploy the changed files together, then open online to allow the new worker to install and reopen before flying.
