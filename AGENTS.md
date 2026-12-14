# AGENTS.md

Instructions for coding agents working in this repository.
`README.md` is the source of truth for game rules, MVP scope and roadmap. Read it first.

## Project

Digital Hide & Seek: a 2D top-down stealth game for 3-4 friends, played in mobile browsers (landscape) and joined by invite link.
Pre-development. Target: playable by February 6, 2027.

## Tech stack

Initial decisions, open to revision after discussion with the Product Owner.

- Monorepo: pnpm workspaces (do not use npm or yarn)
- Client: Vue 3, TypeScript, Phaser 3
- Server: Node.js LTS, TypeScript, Socket.IO
- Modular monolith, server-authoritative, deployed as a single service

## Repository layout (planned)

```
apps/
  client/     UI, rendering, controls
  server/     room, match, movement, combat, visibility
packages/
  shared/     types, events, config, map, collision
```

## Architecture rules

1. **The server owns game state.** Clients send inputs only, never positions, hits or results.
2. **Send each player only what they can see.** Never broadcast full state and hide it on the client. Apply this to every event, including shots, damage and reconnection snapshots.
3. **Validate every client message** at runtime. TypeScript types are not validation.
4. **Keep game rules pure.** Rule code must not import Socket.IO, Phaser or Vue, so it can be unit tested.
5. **Define each socket event once** in `packages/shared`.
6. **Keep tunable values** (HP, speed, cooldown, timers, vision) in shared config, not inline.
7. **Separate UI from rendering.** Vue handles menus, lobby and HUD. Phaser renders the match and reads input.
8. **Apps never import from each other.** Shared code goes through `packages/shared`.
9. **Room state lives in memory** and is lost on server restart. This is accepted for the MVP.

## Game Code Organization

- Prefer composition and clear ownership over monolithic scenes or deep inheritance. Do not introduce a full Entity-Component-System framework unless the project has a concrete need for it.
- Put each game entity or object with its own state and behaviour in a focused file, such as `PlayerEntity.ts` or `ObstacleEntity.ts`. Keep small, tightly coupled types and helpers beside their owner instead of splitting every function or data shape into a file.
- Keep Phaser scenes as composition roots: create objects, connect collisions and input, coordinate lifecycle, and pass state between modules. Move entity behaviour, input handling, effects, world/map construction, and HUD/UI into focused modules when they have distinct responsibilities.
- Keep reusable entities independent from Vue, Socket.IO, room membership, and server rules. They should receive state or input through explicit methods/data and expose presentation or physics handles only where needed.
- Keep client input adapters responsible for translating keyboard/touch into input intent. They must not send client-computed positions, hits, damage, or match results.
- Keep authoritative gameplay rules on the server or in pure shared rule modules. Client entities render server-provided state; local-only simulation and tunable values must be clearly identified as playtest code until server rules exist.
- When adding a feature, follow the existing game folder boundaries and add a focused test for new pure rules. Avoid unrelated refactors and abstractions without a real reuse or testing benefit.

## Mobile constraints

- Design for touch and landscape: left joystick moves and aims the view, right button shoots (seekers).
- Expect connections to drop (screen lock, app switching). Reconnection is part of the MVP.
- Verify input and layout changes on a real phone when possible, and say so if you could not.

## Coding conventions

- TypeScript `strict` mode. Avoid `any`; if unavoidable, explain why in a comment.
- Prefer small, plain functions over new abstractions.

## Workflow

- Follow the roadmap in `README.md`; build the smallest version that satisfies the current step.
- Ask before: adding a dependency, changing the architecture or a shared event contract, introducing an external service.
- If a rule is unclear, ask one question at a time. Do not invent gameplay rules.
- Do not refactor code unrelated to the task.

## Commands

```bash
pnpm install
pnpm dev
```

These work once the monorepo is set up (week of December 14-20). Add test, typecheck and lint commands here when they exist.

## Definition of done

- Type check, lint and tests pass (once set up).
- New or changed game rules have unit tests.
- Docs are updated if behaviour, events or commands changed.
- Report what changed and anything left unverified.

## Out of scope for MVP

Accounts, database, matchmaking, multiple maps, prop disguise, aim assist.
Also avoid unless asked: Redis, message queues, microservices, horizontal scaling.