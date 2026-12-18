# room-shooter

A two-phone shooting game that runs in the browser. One phone makes a room, the other joins with the four-letter code, both press ready, and the first to land three hits wins.

Open: https://osama206202.github.io/room-shooter/

## How it works

- Each phone shows its own camera as the background and draws a pistol over it.
- Phones talk to each other through a public MQTT broker over WebSocket (`broker.emqx.io`), one topic per room code. There is no server of ours and no account.
- Aiming uses the phone's own heading. Each phone sends its heading relative to where it started; the opponent is drawn at the bearing that implies, and a shot is checked on the receiving phone against that same bearing, so both phones agree on the geometry without either knowing the other's position.
- A phone browser cannot do shared room tracking (that is ARKit/ARCore in a native app), so the game is a bearing duel, not a map of the room.

## Licences

- Gunshot: "Random gunfire SFX" by iamoneabe, CC0 (public domain), OpenGameArt — https://opengameart.org/content/random-gunfire-sfx. Trimmed to 1.2 s and re-encoded as `shot.mp3`.
- Pistol model: "Pistol" by Quaternius, CC0 (public domain), from the CC0-Public-Domain-Models mirror — https://github.com/Papyszoo/CC0-Public-Domain-Models/tree/main/packs/quaternius-animatedguns/models/pistol. Loaded with three.js (MIT).
- Everything else (hands, room, interface, other sounds) is original to this project.

## Build

The page is one self-contained `index.html`. Source lives in the agent workspace; `build.sh` bundles `standalone/standalone.ts` with esbuild and inlines it into `standalone/template.html`.
