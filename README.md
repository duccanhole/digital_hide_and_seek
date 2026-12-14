# Digital Hide & Seek

A 2D top-down stealth Hide & Seek game for 3–4 friends. Played in mobile browsers (landscape), joined via an invite link.

**Status:** pre-development. **Target:** playable by Lunar New Year (February 6, 2027).

## How to Play

1. One player creates a room and shares the invite link.
2. The host starts the match. One player is randomly chosen as the seeker.
3. Hiders get 10 seconds to run, then the match lasts 3 minutes.
4. A hider who loses all HP becomes a seeker.
5. If any hider survives until time runs out, the survivors win. If all hiders are taken down, the first seeker wins.

| | Seeker | Hider |
| --- | --- | --- |
| Vision | Cone, blocked by walls | Smaller circle, blocked by walls |
| Speed | Same | Same |
| Action | Shoot in the facing direction (1s cooldown) | Move and dodge |
| HP | None | 3, no regeneration |

Controls: left joystick to move and aim your view, right button to shoot (seekers).

## MVP Scope

**Included:** room creation, invite link, one map, shooting, HP, match timer, reconnection.

**Out of scope:** accounts, database, matchmaking, multiple maps, prop disguise, aim assist.

## Tech Stack

- Client: Vue 3, TypeScript, Phaser 3
- Server: Node.js, TypeScript, Socket.IO
- Monorepo: pnpm Workspaces

## Project Structure (planned)

```
apps/
  client/     # UI, rendering, controls
  server/     # room, match, movement, combat, visibility
packages/
  shared/     # types, events, config, map, collision
```

## Architecture Principles

- **Server-authoritative.** Clients send inputs only, never positions.
- **Send only what a player can see**, to limit cheating.
- **Modular monolith**, deployed as a single service.
- Room state is kept in memory and lost on server restart.

## Getting Started

Requires Node.js 20+ and pnpm 9+.

```bash
pnpm install
pnpm dev
```

The client runs at `http://localhost:5173` and the Socket.IO server at `http://localhost:3000`. Create a room in one browser and join it from another to verify room presence. The first client/server slice supports room creation, joining, invite links, player presence and automatic room cleanup when a player disconnects; movement and match play are not implemented yet.

Open `http://localhost:5173/playtest` for the client-only movement and aiming sandbox. It runs locally in Phaser without connecting to the server or applying match rules.

The playtest scene is organized under `apps/client/src/game`: reusable player and obstacle entities, a control input adapter, scene UI, and a test-only arena/config. The scene consumes input samples and can later be replaced by room snapshot/input transport without moving simulation rules into the player entity.

For testing on a phone over the same Wi-Fi, set `VITE_SERVER_URL` to the computer's LAN address and set `CLIENT_ORIGIN` on the server to the client origin before running `pnpm dev`.

## Roadmap

- [ ] Dec 14–20: monorepo, joystick, two devices see each other (workspace and room presence scaffolded)
- [ ] Dec 21–27: server-side movement, collision, HTTPS deploy
- [ ] Dec 28 – Jan 3: vision system
- [ ] Jan 4–10: one full match
- [ ] Jan 11–17: playtest with friends
- [ ] Jan 18–24: bug fixes, balancing
- [ ] Jan 25–31: sound and visuals
- [ ] Feb 1–5: buffer