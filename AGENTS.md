# Agents Guide

## Project Overview

Axie Hangout is a top-down mini-game built with **Phaser 3** (WebGL) and **PixiJS** (Spine overlay). The player controls an Axie character rendered via Spine animations on a procedurally generated 2D map. Axie visuals are generated at runtime from 512-bit gene hex strings using `@axieinfinity/mixer`.

## Tech Stack

- **Phaser 3.85+** -- game framework (physics, input, camera, tilemaps)
- **PixiJS 7** -- Spine rendering overlay (pixi-spine with runtime-3.8)
- **@axieinfinity/mixer 1.4.8** -- converts Axie genes to Spine skeleton data
- **TypeScript 5.9+** -- strict mode enabled
- **Vite 6** -- dev server and build tool

## Architecture

The game uses a dual-renderer architecture:

- **Phaser** handles game logic, physics (Arcade), input, camera, and the tile-based world.
- **PixiJS** renders Spine-animated Axies as a transparent overlay canvas on top of Phaser's canvas. The overlay syncs position and camera with Phaser each frame (`pixi-sync.ts`).

### Key Flow

1. `BootScene` loads mixer data JSONs and calls `initAxieMixer()`
2. `HangoutScene` calls `buildAxieSpine(genes)` which:
   - Generates skeleton JSON + variant from genes via mixer
   - Loads all attachment images from Axie CDN
   - Constructs a `TextureAtlas` and parses `SkeletonData`
   - Returns a `Spine` display object
3. The Spine object is added to the PixiJS overlay container
4. `PlayerController` drives an invisible Phaser Arcade physics body; each frame, the Spine object's position is synced to the physics body
5. `AnimationStateMachine` manages Spine animation transitions (idle, run, attack)

## Directory Structure

```
src/
  main.ts                  # Phaser.Game bootstrap
  config.ts                # Constants (world size, speed, CDN URL, animation names, sample genes)
  types.d.ts               # Ambient type declarations for @axieinfinity/mixer
  scenes/
    BootScene.ts            # Mixer initialization with loading bar
    HangoutScene.ts         # Main gameplay scene (spawns Axie, sets up world)
  axie/
    mixer-init.ts           # Lazy-loads mixer data JSONs, calls initAxieMixer() once
    axie-builder.ts         # genes -> Spine object pipeline (the adapter/glue layer)
    pixi-sync.ts            # PixiOverlay class: transparent PixiJS canvas synced to Phaser
  player/
    player-controller.ts    # Input handling, physics body, sprite flipping
    animation-state.ts      # FSM: IDLE <-> RUN <-> ATTACK with mix transitions
  world/
    map-generator.ts        # Procedural map (grass, paths, trees, rocks, pond, flowers)
  audio/
    shout-sounds.ts         # Web Audio API synthesized sound effects (8 variants)
```

## Development

```bash
npm install
npm run dev        # Vite dev server on port 3000
npm run build      # tsc + vite build -> dist/
```

## Conventions

- Strict TypeScript (`strict: true`). Avoid `as any` -- use proper type narrowing or typed casts.
- Imports from `@pixi-spine/runtime-3.8` for Spine runtime types (`Spine`, `SkeletonJson`, `AtlasAttachmentLoader`). `TextureAtlas` comes from `pixi-spine` (re-exported from `@pixi-spine/base`).
- `@axieinfinity/mixer` has no published types; ambient declarations live in `src/types.d.ts`.
- No external asset files -- the map is procedurally generated with Phaser primitives, audio is synthesized via Web Audio API, and Axie images are loaded from CDN at runtime.
- Physics uses Phaser Arcade (zero gravity, top-down).
- Camera follows the player with lerp smoothing and world bounds clamping.

## Known Quirks

- `pixi.js` and `@pixi-spine` ship duplicate copies of `@pixi/core`, causing `Texture` type incompatibility. The `addTextureHash` call in `axie-builder.ts` uses a double cast to bridge this.
- `pixi-spine`'s `Spine` class (from `@pixi-spine/loader-uni`) is a generic universal loader; the code imports the concrete `Spine` from `@pixi-spine/runtime-3.8` for type-safe skeleton construction.
- The `@ts-ignore` on the runtime-3.8 import was removed -- it resolves correctly at both compile and runtime.

## Controls

- **Arrow keys**: Move
- **Space**: Melee attack
- **E**: Ranged attack
- **Enter**: Play a random shout sound effect
